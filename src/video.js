import { Muxer, ArrayBufferTarget } from 'mp4-muxer';

const fmt = n => new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(n);
const day = d => d ? d.slice(8)+'/'+d.slice(5,7) : '—';
const themes = {
  aurora: ['#111026','#A394FF','#DDFB65','#7762FF','#D0C6FF'],
  ocean: ['#071D2D','#8ADFDB','#BAFFEA','#126A87','#A7DBFF'],
  sunset: ['#260F23','#FFC18B','#FF9FC9','#CB4C77','#FFDFB3'],
};
export function slidesFor(stats, options) {
  const s=stats,n=options.name.trim().slice(0,42);
  const slides=[
    {tag:'RETROSPECTIVA',value:String(s.year),title:n?`O ano de ${n} com IA`:'Seu ano com IA',detail:'Uma retrospectiva das suas conversas com o ChatGPT.',weight:4,kind:'intro'},
    {tag:'CURIOSIDADE SEM LIMITES',value:s.userMessages,title:'mensagens enviadas',detail:`E ${fmt(s.assistantMessages)} respostas em texto. Quantas ideias nasceram daqui!`,weight:5},
    {tag:'CADA IDEIA, UMA CONVERSA',value:s.conversations,title:'conversas com atividade',detail:`De ${day(s.first)} a ${day(s.last)} de ${s.year}.`,weight:5},
    {tag:'UM TEMPO BEM APROVEITADO',value:s.estimatedHours,title:'horas de interação (estimativa)',detail:'Soma de intervalos de até 15 minutos entre mensagens na mesma conversa.',weight:6},
    {tag:'CONSTÂNCIA',value:s.activeDays,title:'dias de atividade',detail:`Sua maior sequência: ${fmt(s.streak)} dias seguidos${s.streakStart?' · '+day(s.streakStart)+' a '+day(s.streakEnd):''}.`,weight:6},
    {tag:'SEU HORÁRIO FAVORITO',value:s.peakHour===null?'—':String(s.peakHour).padStart(2,'0')+'h',title:'horário de pico',detail:`${fmt(s.peakCount)} mensagens enviadas nessa faixa de horário (${s.timezone}).`,weight:5},
    {tag:'PALAVRAS, MUITAS PALAVRAS',value:s.assistantWords,title:'palavras nas respostas',detail:`Você escreveu ${fmt(s.userWords)} palavras nas suas mensagens.`,weight:6},
  ];
  if(options.customText.trim()) slides.push({tag:'DESTAQUE DO ANO',value:options.customTitle.trim()||'Meu destaque',title:options.customText.trim(),detail:'Um momento especial do seu ano.',weight:6,kind:'custom'});
  slides.push({tag:'QUE VENHA O PRÓXIMO CAPÍTULO',value:String(s.year+1),title:n?`Até a próxima, ${n}.`:'Até a próxima.',detail:'Novas ideias. Novas perguntas. Novas possibilidades.',weight:7,kind:'end'});
  const total=slides.reduce((a,b)=>a+b.weight,0);
  let time=0;
  return slides.map(sl=>{const dur=Number(options.duration)*sl.weight/total;const r={...sl,start:time,dur};time+=dur;return r;});
}

const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=x=>1-Math.pow(1-clamp(x),3);
function textWrap(ctx,text,x,y,width,lineHeight,maxLines=4){
  const words=String(text).split(/\s+/);let line='',lines=[];
  for(const word of words){
    const parts=[];let fragment='';
    for(const ch of word){if(fragment&&ctx.measureText(fragment+ch).width>width){parts.push(fragment);fragment=ch;}else fragment+=ch;}
    if(fragment)parts.push(fragment);
    for(const p of parts){
      if(line&&ctx.measureText(line+' '+p).width>width){lines.push(line);line=p;}else line+=(line?' ':'')+p;
    }
  }
  if(line)lines.push(line);
  if(lines.length>maxLines){lines=lines.slice(0,maxLines);let last=lines.at(-1);while(last&&ctx.measureText(last+'…').width>width)last=last.slice(0,-1);lines[lines.length-1]=last+'…';}
  lines.forEach((l,i)=>ctx.fillText(l,x,y+i*lineHeight));return lines.length*lineHeight;
}
function bars(ctx,slides,idx,t){
  const w=936/slides.length;
  for(let j=0;j<slides.length;j++){
    ctx.fillStyle='#ffffff30';ctx.fillRect(72+j*w,110,w-8,6);
    ctx.fillStyle=j===idx?'#ffffff':'#ffffff80';
    const p=j<idx?1:j===idx?clamp((t-slides[j].start)/slides[j].dur):0;
    ctx.fillRect(72+j*w,110,(w-8)*p,6);
  }
}
/** @param {HTMLCanvasElement} canvas @param {import("./types").VideoSlide[]} slides @param {import("./types").WrappedOptions} options @param {number} t @param {ImageBitmap|null} image */
export function drawFrame(canvas, slides, options, t, image=null){
  const ctx=canvas.getContext('2d',{alpha:false});
  const [bg,fg,accent,glow,pale]=themes[options.theme]||themes.aurora;
  ctx.save();ctx.scale(canvas.width/1080,canvas.height/1920);
  let idx=slides.findIndex(s=>t<s.start+s.dur);if(idx<0)idx=slides.length-1;
  const s=slides[idx];const local=t-s.start;
  ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1920);
  // Each scene has a distinct animated, original geometric motif.
  const cx=540+Math.sin(t*.45+idx)*240,cy=920+Math.cos(t*.32+idx)*420;
  const gradient=ctx.createRadialGradient(cx,cy,25,cx,cy,760);
  gradient.addColorStop(0,glow+'8A');gradient.addColorStop(1,bg+'00');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,1080,1920);
  ctx.save();ctx.translate(540,960);ctx.rotate(t*.045+idx*.65);
  for(let k=0;k<9;k++){
    ctx.globalAlpha=.10+(k%3)*.025;ctx.strokeStyle=k%2?accent:fg;ctx.lineWidth=3+k*.65;
    ctx.beginPath();const r=300+k*92+Math.sin(t*.9+k)*32;
    if(idx%3===0)ctx.ellipse(0,0,r,r*.65,0,0,Math.PI*2);
    else if(idx%3===1)ctx.roundRect(-r,-r*.62,r*2,r*1.24,90);
    else {for(let p=0;p<=6;p++){const angle=p*Math.PI/3;const x=Math.cos(angle)*r,y=Math.sin(angle)*r;p?ctx.lineTo(x,y):ctx.moveTo(x,y);}}
    ctx.stroke();
  }
  ctx.restore();
  bars(ctx,slides,idx,t);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffffff';
  ctx.font='700 29px system-ui,sans-serif';ctx.fillText('GPT  /  WRAPPED',540,190);
  ctx.fillStyle=pale;ctx.font='500 24px system-ui,sans-serif';ctx.fillText(options.demo?'DEMONSTRAÇÃO · DADOS FICTÍCIOS':'RETROSPECTIVA NÃO OFICIAL',540,235);
  const fade=ease(local/.55)* (idx===slides.length-1?1:ease((s.dur-local)/.35));
  ctx.save();ctx.globalAlpha=fade;ctx.translate(0,40*(1-ease(local/.7)));
  const custom=s.kind==='custom';
  ctx.fillStyle=fg;ctx.font='700 31px system-ui,sans-serif';ctx.letterSpacing='2px';textWrap(ctx,s.tag,540,custom?420:580,930,45,2);ctx.letterSpacing='0px';
  const fraction=Number.isInteger(s.value)?1:10;
  const value=typeof s.value==='number'?fmt(Math.round(s.value*ease((local-.2)/1.15)*fraction)/fraction):s.value;
  ctx.fillStyle=accent;
  if(custom){ctx.font='800 94px system-ui,sans-serif';textWrap(ctx,value,540,555,930,105,2);}
  else {
    let size=190;
    do{ctx.font=`900 ${size}px system-ui,sans-serif`;if(ctx.measureText(value).width<=940)break;size-=6;}while(size>46);
    ctx.fillText(value,540,790);
  }
  ctx.fillStyle='#ffffff';ctx.font='700 63px system-ui,sans-serif';
  const titleY=custom?750:980;
  const titleHeight=textWrap(ctx,s.title,540,titleY,900,76,3);
  if(custom&&image){
    const ratio=Math.min(410/image.width,410/image.height);
    ctx.drawImage(image,540-image.width*ratio/2,1020,image.width*ratio,image.height*ratio);
  }else{
    ctx.fillStyle=pale;ctx.font='400 39px system-ui,sans-serif';
    textWrap(ctx,s.detail,540,titleY+titleHeight+76,880,55,5);
  }
  ctx.restore();
  ctx.fillStyle='#ffffff70';ctx.font='500 25px system-ui,sans-serif';ctx.fillText(`${String(idx+1).padStart(2,'0')} / ${String(slides.length).padStart(2,'0')}      •      ${options.year}`,540,1780);
  ctx.restore();
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ensureNotAborted=signal=>{if(signal.aborted)throw new DOMException('Exportação cancelada.','AbortError');};
export async function exportVideo(slides,options,image,signal,onProgress){
  const canvas=document.createElement('canvas');
  const width=Number(options.resolution), height=Math.round(width*16/9);canvas.width=width;canvas.height=height;
  const fps=30,duration=Number(options.duration),frames=Math.round(duration*fps);
  const context={width,height,framerate:fps,bitrate:width===1080?6000000:3500000};
  let config;
  if(typeof VideoEncoder!=='undefined'&&typeof VideoFrame!=='undefined'){
    for(const codec of ['avc1.420033','avc1.640033','avc1.42002a']){
      try{const result=await VideoEncoder.isConfigSupported({codec,...context,avc:{format:'avc'}});if(result.supported){config=result.config;break;}}catch{}
    }
  }
  if(config){
    let encoder;
    try{
      const muxer=new Muxer({target:new ArrayBufferTarget(),video:{codec:'avc',width,height,frameRate:fps},fastStart:'in-memory'});
      let failure;
      encoder=new VideoEncoder({output:(chunk,meta)=>{try{muxer.addVideoChunk(chunk,meta);}catch(e){failure=e;}},error:e=>{failure=e;}});
      encoder.configure(config);
      for(let i=0;i<frames;i++){
        ensureNotAborted(signal);if(failure)throw failure;
        while(encoder.encodeQueueSize>6){ensureNotAborted(signal);if(failure)throw failure;await sleep(10);}
        drawFrame(canvas,slides,options,i/fps,image);
        const frame=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});
        try{encoder.encode(frame,{keyFrame:i%(fps*2)===0});}finally{frame.close();}
        if(i%15===0){onProgress(i/frames,'Gerando MP4');await sleep(0);}
      }
      await encoder.flush();ensureNotAborted(signal);if(failure)throw failure;muxer.finalize();
      return {blob:new Blob([muxer.target.buffer],{type:'video/mp4'}),ext:'mp4'};
    }catch(e){if(e.name==='AbortError')throw e;console.warn('MP4 por WebCodecs indisponível; tentando gravador do navegador.');}
    finally{if(encoder&&encoder.state!=='closed')encoder.close();}
  }
  ensureNotAborted(signal);
  if(typeof MediaRecorder==='undefined'||!canvas.captureStream)throw new Error('Este navegador não suporta exportação de vídeo. Use Chrome ou Edge atualizados.');
  const mime=['video/mp4;codecs=avc1.420033','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
  if(!mime)throw new Error('Nenhum formato de vídeo compatível neste navegador.');
  // Real-time recording fallback. Keep the page visible during capture.
  drawFrame(canvas,slides,options,0,image);
  const stream=canvas.captureStream(fps);let recorder;const chunks=[];
  try{
    recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:context.bitrate});
    const stopped=new Promise((resolve,reject)=>{recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.onstop=resolve;recorder.onerror=e=>reject(e.error||new Error('Erro na gravação.'));});
    // Mark handled even when a failure happens before awaiting stop.
    stopped.catch(()=>{});
    recorder.start(1000);const start=performance.now();
    while(true){
      ensureNotAborted(signal);
      if(document.hidden)throw new Error('Mantenha a aba visível durante a exportação e tente novamente.');
      if(recorder.state==='inactive')throw new Error('Gravação interrompida pelo navegador.');
      const t=(performance.now()-start)/1000;
      if(t>=duration)break;
      drawFrame(canvas,slides,options,t,image);onProgress(t/duration,mime.includes('mp4')?'Gravando MP4':'Gravando WebM');
      await sleep(1000/fps);
    }
    recorder.stop();await stopped;
    const ext=mime.includes('mp4')?'mp4':'webm';
    return {blob:new Blob(chunks,{type:ext==='mp4'?'video/mp4':'video/webm'}),ext};
  }finally{if(recorder&&recorder.state!=='inactive')recorder.stop();stream.getTracks().forEach(t=>t.stop());}
}
