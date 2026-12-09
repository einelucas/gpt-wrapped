/** Parse one top-level JSON array incrementally; holds at most one conversation. */
export class ConversationParser {
  constructor(onItem, maxChars = 128 * 1024 * 1024) {
    this.onItem = onItem; this.maxChars = maxChars; this.parts = [];
    this.depth = 0; this.inString = false; this.escape = false;
    this.started = false; this.ended = false; this.count = 0; this.length = 0;
    this.expect = 'first';
  }
  push(chunk) {
    let start = this.depth ? 0 : -1;
    for (let i = 0; i < chunk.length; i++) {
      const ch = chunk[i];
      if (this.depth) {
        if (this.inString) {
          if (this.escape) this.escape = false;
          else if (ch === '\\') this.escape = true;
          else if (ch === '"') this.inString = false;
        } else if (ch === '"') this.inString = true;
        else if (ch === '{' || ch === '[') this.depth++;
        else if (ch === '}' || ch === ']') {
          this.depth--;
          if (!this.depth) {
            this.append(chunk.slice(start, i + 1));
            this.onItem(JSON.parse(this.parts.join('')));
            this.parts = []; this.length = 0; this.count++; start = -1; this.expect = 'comma';
          }
        }
      } else {
        if (/\s/.test(ch)) continue;
        if (this.ended) throw new Error('Conteúdo inesperado após o JSON.');
        if (!this.started) {
          if (ch !== '[') throw new Error('O arquivo deve conter uma lista de conversas do ChatGPT.');
          this.started = true; continue;
        }
        if (ch === ']' && this.expect !== 'item') { this.ended = true; continue; }
        if (ch === ',' && this.expect === 'comma') { this.expect = 'item'; continue; }
        if (ch !== '{' || this.expect === 'comma') throw new Error('Estrutura de conversas inválida.');
        start = i; this.depth = 1;
      }
    }
    if (start >= 0) this.append(chunk.slice(start));
  }
  append(part) {
    this.length += part.length;
    if (this.length > this.maxChars) throw new Error('Uma conversa excede o limite de memória individual (128 Mi caracteres).');
    this.parts.push(part);
  }
  finish() {
    if (!this.started || !this.ended || this.depth) throw new Error('JSON incompleto ou corrompido.');
    return this.count;
  }
}

export const words = text => (text.match(/\p{L}+(?:[-’']\p{L}+)*/gu) || []).length;
const dateKey = p => `${p.year}-${p.month}-${p.day}`;
const increment = (map, k) => map.set(k, (map.get(k) || 0) + 1);
function yearBucket() {
  return { userMessages:0, assistantMessages:0, userWords:0, assistantWords:0,
    days:new Map(), hours:new Map(), models:new Map(), sessions:new Map() };
}

export class HistoryAnalyzer {
  constructor(timezone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
    this.formatter = new Intl.DateTimeFormat('en-CA', {timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
    this.timezone = timezone; this.years = new Map(); this.seen = new Set(); this.conversationCount = 0;
  }
  add(conversation) {
    if (!conversation || typeof conversation.mapping !== 'object' || !conversation.mapping) return;
    const cid = conversation.id || conversation.conversation_id || `anonymous-${++this.conversationCount}`;
    for (const [nodeId, node] of Object.entries(conversation.mapping)) {
      const m = node?.message;
      if (!m || m.metadata?.is_visually_hidden_from_conversation) continue;
      const role = m.author?.role;
      if (!['user','assistant'].includes(role) || !['text','multimodal_text'].includes(m.content?.content_type)) continue;
      const time = m.create_time;
      if (typeof time !== 'number' || !Number.isFinite(time)) continue;
      const date = new Date(time*1000);
      if (!Number.isFinite(+date)) continue;
      const text = (Array.isArray(m.content.parts) ? m.content.parts : []).filter(p => typeof p === 'string').join(' ').trim();
      if (role === 'assistant' && !text) continue;
      const id = m.id || `${cid}:${nodeId}`;
      if (this.seen.has(id)) continue;
      this.seen.add(id);
      const p = Object.fromEntries(this.formatter.formatToParts(date).map(x => [x.type,x.value]));
      const year = Number(p.year);
      if (!this.years.has(year)) this.years.set(year,yearBucket());
      const b = this.years.get(year);
      if (!b.sessions.has(cid)) b.sessions.set(cid,[]);
      b.sessions.get(cid).push(time);
      if (role === 'user') {
        b.userMessages++; b.userWords += words(text);
        increment(b.days,dateKey(p)); increment(b.hours,Number(p.hour));
      } else {
        b.assistantMessages++; b.assistantWords += words(text);
        const model = m.metadata?.model_slug;
        if (typeof model === 'string' && model.length <= 90) increment(b.models,model);
      }
    }
  }
  result() {
    const out = {};
    for (const [year,b] of this.years) {
      const days = [...b.days.keys()].sort();
      let streak = 0, run = 0, previous = 0, start = null, end = null, currentStart = null;
      for (const day of days) {
        const n = Date.parse(day+'T00:00:00Z')/86400000;
        if (run && n===previous+1) run++; else {run=1; currentStart=day;}
        if (run>streak) {streak=run;start=currentStart;end=day;}
        previous=n;
      }
      let seconds=0;
      for (const timestamps of b.sessions.values()) {
        timestamps.sort((a,b)=>a-b);
        for(let i=1;i<timestamps.length;i++) {
          const delta=timestamps[i]-timestamps[i-1]; if(delta>=0 && delta<=900) seconds+=delta;
        }
      }
      const rank = m => [...m.entries()].sort((a,b)=>b[1]-a[1]||String(a[0]).localeCompare(String(b[0])));
      const peak = rank(b.hours)[0] || [null,0];
      out[year]={year,timezone:this.timezone,userMessages:b.userMessages,assistantMessages:b.assistantMessages,
        conversations:b.sessions.size,userWords:b.userWords,assistantWords:b.assistantWords,activeDays:days.length,
        streak,streakStart:start,streakEnd:end,first:days[0]||null,last:days.at(-1)||null,
        peakHour:peak[0],peakCount:peak[1],estimatedHours:Math.round(seconds/3600*10)/10,
        models:rank(b.models).slice(0,5),days:[...b.days.entries()].sort((a,b)=>a[0].localeCompare(b[0]))};
    }
    return out;
  }
}
export function isConversationFile(name) {
  return /(?:^|\/)conversations(?:[-_]\d+)?\.json$/i.test(name.replaceAll('\\','/'));
}
