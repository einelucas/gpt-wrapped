import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
const fmt=n=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(n);
const day=d=>d?d.slice(8)+'/'+d.slice(5,7):'—';
const palettes={
 aurora:['#A99CFF','#D4F55E','#5FE3D3','#4426F5','#7464FF'],
 ocean:['#8ADFDB','#BAFFEA','#A7DBFF','#1252A5','#167DB1'],
 sunset:['#FFC18B','#FF9FC9','#FFDFB3','#98286B','#CB4C77']
};
export function slidesFor(s,o){
 const n=o.name.trim().slice(0,42);
 const slides=[
 {tag:'',value:String(s.year),title:'Seu GPT Wrapped\n'+s.year+' chegou.',detail:n?'A retrospectiva de '+n+'.':'Sua retrospectiva pessoal.',weight:4,kind:'intro',bg:'radar',tone:0},
 {tag:'Você não parou de perguntar',value:s.userMessages,title:'mensagens enviadas',detail:'E recebeu '+fmt(s.assistantMessages)+' respostas textuais.\nQuantas ideias saíram daqui!',weight:5,bg:'wave',tone:0,numberTone:1},
 {tag:'Uma conversa nunca foi suficiente',value:s.conversations,title:'conversas',detail:'Com atividade em '+s.year+',\nde '+day(s.first)+' a '+day(s.last)+'.',weight:5,bg:'arc',tone:2},
 {tag:'Quanto tempo a gente passou junto?',value:s.estimatedHours,title:'horas de interação',detail:'Estimativa a partir dos intervalos entre mensagens.\nNão representa tempo de tela.',weight:6,bg:'radar',tone:1},
 {tag:'Você não largou',value:s.streak,title:'dias seguidos',detail:'De '+day(s.streakStart)+' a '+day(s.streakEnd)+'.\n'+fmt(s.activeDays)+' dias ativos no ano.',weight:6,bg:'glow',tone:0},
 {tag:'Seu horário de pico',value:s.peakHour===null?'—':String(s.peakHour).padStart(2,'0')+'h',title:'',detail:fmt(s.peakCount)+' mensagens nessa faixa de horário.\nHorário local: '+s.timezone+'.',weight:5,bg:'wave',tone:2},
 {tag:'O GPT te respondeu',value:s.assistantWords,title:'palavras',detail:'Você escreveu '+fmt(s.userWords)+' palavras.',weight:6,bg:'arc',tone:0}
 ];
 if(o.customText.trim())slides.push({tag:'Seu destaque do ano',value:o.customTitle.trim()||'Meu destaque',title:o.customText.trim(),detail:'Um momento especial do seu ano.',weight:6,kind:'custom',bg:'glow',tone:1});
 slides.push({tag:n?'Até o ano que vem, '+n:'Até o ano que vem',value:String(s.year+1),title:'',detail:'Mais ideias, novas perguntas,\nnovas possibilidades.',weight:7,kind:'end',bg:'radar',tone:0,numberTone:1});
 const total=slides.reduce((a,b)=>a+b.weight,0);let start=0;
 return slides.map(sl=>{const dur=o.duration*sl.weight/total;const r={...sl,start,dur};start+=dur;return r});
}
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-clamp(x))**3;
let logo=null;
export async function prepareVideoAssets(){
 if(typeof document==='undefined')return;
 if(!logo){const img=new Image();img.src=import.meta.env.BASE_URL+'openai-blossom-white.svg';await img.decode();logo=img;}
 await Promise.all([500,700,800].map(w=>document.fonts.load(w+' 48px "Wrapped DM Sans"')));
}
let bgCanvas, grain;
function background(ctx,kind,t,p){
 const W=360,H=640;
 ctx.fillStyle='#1B1A1E';ctx.fillRect(0,0,W,H);
 function stroke(path,color,width,blur,alpha=1){
 ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=alpha;ctx.filter='blur('+blur+'px)';ctx.beginPath();path();ctx.stroke();ctx.restore();
 }
 if(kind==='radar'){
 for(const side of [-1,1])for(let i=0;i<5;i++){
 const q=i+(t*.22%1),y=side<0?(-30+q*49):(H+30-q*49),hw=225-q*40;
 if(hw<0)continue;
 const path=()=>{ctx.moveTo(180-hw,y);ctx.quadraticCurveTo(180,y+side*(-40+q*6),180+hw,y)};
 const a=clamp((4.7-q)/1.2);
 stroke(path,p[3],30,16,a);stroke(path,p[4],18,8,a);stroke(path,p[1],8,4,a*.95);
 }
 }else if(kind==='glow'){
 for(const [x,y,r,c] of [[180,665,280,p[3]],[80,-25,180,p[4]]]){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(.45,c+'77');g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 }
 }else{
 for(const [x0,y0,x1,y1] of [[-70,115,275,-65],[85,700,430,485]]){
 const path=()=>{for(let i=0;i<=40;i++){const u=i/40;const bend=kind==='wave'?Math.sin(u*8+t*1.1)*24+Math.sin(u*15-t*.6)*8:Math.sin(u*Math.PI)*-45;const x=x0+(x1-x0)*u,y=y0+(y1-y0)*u+bend;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}};
 const colors=['#2C9A3C','#FF5450',p[3],p[2],'#C4FFFF'];const widths=[100,73,50,30,9],blurs=[20,15,10,7,4];
 colors.forEach((c,i)=>stroke(path,c,widths[i],blurs[i],.85));
 }
 }
}
function lines(ctx,text,size,weight,max=900){
 ctx.font=weight+' '+size+'px "Wrapped DM Sans",sans-serif';
 return String(text).split('\n').flatMap(part=>{let row='',out=[];for(const word of part.split(/\s+/)){if(row&&ctx.measureText(row+' '+word).width>max){out.push(row);row=word}else row+=(row?' ':'')+word;}out.push(row);return out});
}
function label(ctx,text,y,size,weight,color,alpha=1,max=900){
 const rows=lines(ctx,text,size,weight,max);ctx.save();ctx.globalAlpha*=alpha;ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
 for(let i=0;i<rows.length;i++){let sz=size;while(ctx.measureText(rows[i]).width>max&&sz>20){sz-=2;ctx.font=weight+' '+sz+'px "Wrapped DM Sans",sans-serif'}ctx.fillText(rows[i],540,y+i*size*1.2);ctx.font=weight+' '+size+'px "Wrapped DM Sans",sans-serif'}
 ctx.restore();return rows.length*size*1.2;
}
/** @param {HTMLCanvasElement} canvas @param {import("./types").VideoSlide[]} slides @param {import("./types").WrappedOptions} options @param {number} t @param {ImageBitmap|null} image */
export function drawFrame(canvas,slides,options,t,image=null){
 const ctx=canvas.getContext('2d',{alpha:false}),p=palettes[options.theme]||palettes.aurora;
 let idx=slides.findIndex(s=>t<s.start+s.dur);if(idx<0)idx=slides.length-1;const s=slides[idx],local=t-s.start;
 if(!bgCanvas){bgCanvas=document.createElement('canvas');bgCanvas.width=360;bgCanvas.height=640;}
 const bc=bgCanvas.getContext('2d');background(bc,s.bg,t,p);
 ctx.save();ctx.scale(canvas.width/1080,canvas.height/1920);ctx.drawImage(bgCanvas,0,0,1080,1920);
 if(!grain){grain=document.createElement('canvas');grain.width=grain.height=128;const g=grain.getContext('2d'),im=g.createImageData(128,128);let seed=47;for(let i=0;i<im.data.length;i+=4){seed=(seed*16807)%2147483647;const v=seed%256;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}g.putImageData(im,0,0)}
 ctx.save();ctx.globalAlpha=.065;ctx.globalCompositeOperation='overlay';ctx.fillStyle=ctx.createPattern(grain,'repeat');ctx.fillRect(0,0,1080,1920);ctx.restore();
 const c=p[s.tone??0],nc=p[s.numberTone??s.tone??0];const step=936/slides.length;
 for(let i=0;i<slides.length;i++){ctx.fillStyle=i===idx?nc:i<idx?'#ffffff99':'#ffffff26';ctx.fillRect(72+i*step,200,Math.max(1,step-10),8)}
 ctx.fillStyle='#ffffff38';ctx.fillRect(72,1716,936,7);ctx.fillStyle='#fff';ctx.fillRect(72,1716,936*clamp(local/s.dur),7);
 const fade=idx===slides.length-1?1:ease((s.dur-local)/.35);
 if(logo){const y=s.kind==='intro'?697:200;ctx.drawImage(logo,424,y,232,232)}
 if(s.kind==='intro'){
 label(ctx,s.title,943,92,800,c,ease(local/.7)*fade);label(ctx,s.detail,1155,40,500,c,ease((local-.45)/.65)*fade);
 }else{
 const custom=s.kind==='custom',end=s.kind==='end',number=typeof s.value==='number',progress=ease((local-.35)/Math.min(1.0,s.dur*.30));
 let v=number?fmt(Math.round(s.value*progress*(Number.isInteger(s.value)?1:10))/(Number.isInteger(s.value)?1:10)):String(s.value);
 if(end)v=String(local<s.dur*.38?options.year:options.year+1);
 const y=custom?670:685;
 label(ctx,s.tag,y,46,700,c,ease(local/.45)*fade);
 let size=custom?150:300;ctx.font='800 '+size+'px "Wrapped DM Sans",sans-serif';while(ctx.measureText(v).width>900&&size>38){size-=4;ctx.font='800 '+size+'px "Wrapped DM Sans",sans-serif'}
 label(ctx,v,custom?790:885,size,800,end&&local<s.dur*.38?c:nc,ease((local-.15)/.5)*fade);
 if(custom&&image){const r=Math.min(780/image.width,420/image.height);ctx.save();ctx.globalAlpha=ease((local-.4)/.6)*fade;ctx.drawImage(image,540-image.width*r/2,880,image.width*r,image.height*r);ctx.restore();label(ctx,s.title,1350,42,700,c,ease((local-.5)/.6)*fade)}
 else{if(s.title)label(ctx,s.title,1070,66,800,c,ease((local-.4)/.5)*fade);label(ctx,custom?s.title:s.detail,s.title?1190:1100,37,500,c,ease((local-.65)/.65)*fade)}
 }
 if(options.demo)label(ctx,'DEMONSTRAÇÃO · DADOS FICTÍCIOS',1800,23,500,'#ffffff99');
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
