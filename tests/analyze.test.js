import test from 'node:test';
import assert from 'node:assert/strict';
import { ConversationParser,HistoryAnalyzer,isConversationFile } from '../src/analyze.js';
import { slidesFor } from '../src/video.js';
import { demo } from '../src/demo.js';

const message=(id,role,when,text,metadata={})=>({message:{id,author:{role},create_time:Date.parse(when)/1000,content:{content_type:'text',parts:[text]},metadata}});
test('incremental JSON handles escaped quotes, unicode and arbitrary boundaries',()=>{
  const values=[{mapping:{a:{message:{text:'hello \" [} π \\ world'}}}},{id:'b',mapping:{}}];
  const out=[],p=new ConversationParser(x=>out.push(x));
  for(const c of JSON.stringify(values))p.push(c);
  assert.equal(p.finish(),2);assert.deepEqual(out,values);
});
test('invalid and incomplete JSON fail instead of reporting partial stats',()=>{
  for(const input of ['{}','[{"x":1}', '[{"x":2},]', '[{} {}]', '[{}] extra']){
    assert.throws(()=>{const p=new ConversationParser(()=>{});p.push(input);p.finish();});
  }
});
test('supports split and nested export names, not other data files',()=>{
  for(const name of ['conversations.json','conversations-000.json','folder/conversations-020.json','folder\\conversations_1.json'])assert.equal(isConversationFile(name),true);
  for(const name of ['chat.html','shared_conversations.json','user.json','conversations-foo.json'])assert.equal(isConversationFile(name),false);
});
test('timezone, duplicate IDs, year boundaries, hidden content, streak and session estimation',()=>{
  const a=new HistoryAnalyzer('America/Campo_Grande');
  const c={id:'one',mapping:{
    a:message('a','user','2026-01-01T02:00:00Z','previous year'),
    b:message('b','user','2026-01-01T14:00:00Z','Olá mundo'),
    c:message('c','assistant','2026-01-01T14:05:00Z','Oi você',{model_slug:'gpt'}),
    d:message('d','user','2026-01-02T14:00:00Z','mais uma pergunta'),
    e:message('e','assistant','2026-01-02T14:01:00Z','hidden',{is_visually_hidden_from_conversation:true}),
    f:message('f','assistant','2026-01-02T14:30:00Z',''),
  }};
  a.add(c);a.add(c);
  const result=a.result(),s=result[2026];
  assert.equal(result[2025].userMessages,1);assert.equal(s.userMessages,2);assert.equal(s.userWords,5);assert.equal(s.assistantMessages,1);assert.equal(s.assistantWords,2);assert.equal(s.conversations,1);
  assert.equal(s.activeDays,2);assert.equal(s.streak,2);assert.equal(s.peakHour,10);assert.equal(s.estimatedHours,.1);
});
test('slides end at chosen duration and include optional highlight',()=>{
  const o={name:'Alex',duration:60,customTitle:'Projeto',customText:'Minha conquista'};
  const slides=slidesFor(demo(2026),o);
  assert.equal(slides.length,9);assert.ok(Math.abs(slides.at(-1).start+slides.at(-1).dur-60)<1e-8);
  assert.equal(slides.find(s=>s.kind==='custom').value,'Projeto');
  assert.equal(slidesFor(demo(2026),{...o,customText:''}).length,8);
});
