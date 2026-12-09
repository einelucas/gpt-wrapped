import './style.css';
import { slidesFor,drawFrame,exportVideo } from './video.js';
import { demo } from './demo.js';

const $=id=>document.getElementById(id);
const format=n=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(n);
let years={},isDemo=false,worker=null,slides=[],image=null,imageRevision=0,playing=false,time=0,previous=0,raf=0,controller=null,downloadURL=null;
const options=()=>({
  name:$('name').value,year:Number($('year').value),duration:Number($('duration').value),
  theme:document.querySelector('input[name=theme]:checked').value,resolution:Number($('resolution').value),
  customTitle:$('customTitle').value,customText:$('customText').value,demo:isDemo
});
function status(id,message,error=false){
  const e=$(id);e.hidden=!message;e.textContent=message;e.classList.toggle('error',error);
}
function clearDownload(){
  if(downloadURL){URL.revokeObjectURL(downloadURL);downloadURL=null;}
  $('download').hidden=true;$('download').removeAttribute('href');
}
function importBusy(busy){
  $('files').disabled=busy;$('demo').disabled=busy;$('cancel-import').hidden=!busy;$('import-progress').hidden=!busy;
}
function importFiles(files){
  if(worker||!files.length)return;
  importBusy(true);$('import-progress').value=0;status('import-status','Lendo o índice da exportação…');
  worker=new Worker(new URL('./import.worker.js',import.meta.url),{type:'module'});
  worker.onmessage=({data:m})=>{
    if(m.type==='progress'){
      $('import-progress').value=m.total?Math.min(100,m.processed/m.total*100):0;
      status('import-status',`Analisando ${format(m.count)} conversas · ${m.total?Math.floor(m.processed/m.total*100):0}%`);
    }else if(m.type==='done'){
      stopImport();status('import-status','');openStudio(m.years,false);
    }else if(m.type==='error'){
      stopImport();status('import-status',m.message,true);
    }
  };
  worker.onerror=()=>{stopImport();status('import-status','O navegador interrompeu a importação. Tente importar os JSON separadamente ou use um computador.',true);};
  worker.postMessage({files,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'});
}
function stopImport(){worker?.terminate();worker=null;importBusy(false);$('files').value='';}
$('files').addEventListener('change',e=>importFiles([...e.target.files]));
const drop=$('drop');
for(const type of ['dragenter','dragover'])drop.addEventListener(type,e=>{e.preventDefault();drop.classList.add('drag');});
for(const type of ['dragleave','drop'])drop.addEventListener(type,e=>{e.preventDefault();drop.classList.remove('drag');});
drop.addEventListener('drop',e=>importFiles([...e.dataTransfer.files]));
drop.tabIndex=0;drop.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();$('files').click();}});
$('cancel-import').onclick=()=>{stopImport();status('import-status','Importação cancelada.');};
$('demo').onclick=()=>{const y=new Date().getFullYear();openStudio({[y]:demo(y)},true);};
function openStudio(data,demoMode){
  years=data;isDemo=demoMode;
  const y=$('year');y.replaceChildren();
  Object.keys(data).map(Number).sort((a,b)=>b-a).forEach(year=>{const o=document.createElement('option');o.value=year;o.textContent=year;y.append(o);});
  $('welcome').hidden=true;$('studio').hidden=false;$('demo-banner').hidden=!demoMode;
  time=.85;refresh();window.scrollTo({top:0,behavior:'instant'});
}
function pause(){
  playing=false;cancelAnimationFrame(raf);$('play').textContent='▶︎';$('play').setAttribute('aria-label','Reproduzir vídeo');
}
function draw(){
  if(!slides.length)return;
  const o=options();drawFrame($('canvas'),slides,o,time,image);
  $('seek').value=time;$('time').textContent=`${String(Math.floor(time)).padStart(2,'0')} / ${o.duration} s`;
  const index=sceneIndex();$('scene-label').textContent=`Cena ${index+1} de ${slides.length}`;
  $('prev').disabled=index===0;$('next').disabled=index===slides.length-1;
}
function sceneIndex(){const i=slides.findIndex(s=>time<s.start+s.dur);return i<0?slides.length-1:i;}
function refresh(){
  const o=options(),s=years[o.year];if(!s)return;
  pause();clearDownload();status('export-status','');slides=slidesFor(s,o);
  $('seek').max=o.duration;time=Math.min(time,o.duration-.001);
  $('metrics').replaceChildren();
  for(const [v,l] of [[s.userMessages,'Mensagens enviadas'],[s.assistantMessages,'Respostas em texto'],[s.conversations,'Conversas'],[s.activeDays,'Dias ativos'],[s.streak,'Maior sequência (dias)'],[s.estimatedHours,'Horas estimadas']]){
    const card=document.createElement('div');card.className='metric';
    const strong=document.createElement('strong');strong.textContent=format(v);
    const span=document.createElement('span');span.textContent=l;card.append(strong,span);$('metrics').append(card);
  }
  draw();
}
function tick(now){
  if(!playing)return;
  if(previous)time+=Math.min((now-previous)/1000,.15);
  previous=now;
  if(time>=options().duration){time=options().duration-.001;draw();pause();return;}
  draw();raf=requestAnimationFrame(tick);
}
$('play').onclick=()=>{
  if(playing){pause();return;}
  if(time>=options().duration-.1)time=0;
  playing=true;previous=0;$('play').textContent='Ⅱ';$('play').setAttribute('aria-label','Pausar vídeo');raf=requestAnimationFrame(tick);
};
$('seek').oninput=()=>{pause();time=Number($('seek').value);draw();};
$('prev').onclick=()=>{pause();time=slides[Math.max(0,sceneIndex()-1)].start+.8;draw();};
$('next').onclick=()=>{pause();time=slides[Math.min(slides.length-1,sceneIndex()+1)].start+.8;draw();};
for(const id of ['name','year','duration','resolution','customTitle','customText'])$(id).addEventListener('input',refresh);
document.querySelectorAll('input[name=theme]').forEach(e=>e.addEventListener('change',refresh));
$('customImage').onchange=async()=>{
  const file=$('customImage').files[0];if(!file)return;
  const revision=++imageRevision;
  if(file.size>10*1024*1024){status('export-status','A imagem deve ter até 10 MB.',true);$('customImage').value='';return;}
  try{
    const bitmap=await createImageBitmap(file);
    if(revision!==imageRevision){bitmap.close();return;}
    image?.close();image=bitmap;$('remove-image').hidden=false;refresh();
  }catch{status('export-status','Não conseguimos abrir esta imagem.',true);}
};
$('remove-image').onclick=()=>{imageRevision++;image?.close();image=null;$('customImage').value='';$('remove-image').hidden=true;refresh();};
function setExportBusy(busy){
  $('export').disabled=busy;$('reset').disabled=busy;$('cancel-export').hidden=!busy;$('export-progress').hidden=!busy;
  document.querySelectorAll('.settings input,.settings select,.settings textarea,.settings button').forEach(e=>e.disabled=busy);
}
$('export').onclick=async()=>{
  if(controller)return;pause();clearDownload();setExportBusy(true);$('export-progress').value=0;
  controller=new AbortController();const o=options();status('export-status','Preparando a exportação…');
  let last=-1;
  try{
    const {blob,ext}=await exportVideo(slides,o,image,controller.signal,(p,message)=>{const n=Math.floor(p*100);if(n===last)return;last=n;$('export-progress').value=n;status('export-status',message+' · '+n+'%');});
    downloadURL=URL.createObjectURL(blob);const a=$('download');a.href=downloadURL;a.download=`GPT-Wrapped-${o.year}${o.demo?'-demo':''}.${ext}`;a.hidden=false;
    status('export-status',ext==='mp4'?'Vídeo pronto! Baixe o MP4.':'Vídeo pronto em WebM. O navegador não ofereceu MP4. Você pode converter com FFmpeg.');
  }catch(e){status('export-status',e.name==='AbortError'?'Exportação cancelada.':(e.message||'Erro ao exportar.'),e.name!=='AbortError');}
  finally{controller=null;setExportBusy(false);}
};
$('cancel-export').onclick=()=>controller?.abort();
$('reset').onclick=()=>{
  if(controller)return;pause();clearDownload();imageRevision++;image?.close();image=null;years={};slides=[];isDemo=false;
  for(const id of ['name','customTitle','customText','customImage'])$(id).value='';
  $('remove-image').hidden=true;$('studio').hidden=true;$('welcome').hidden=false;status('import-status','');status('export-status','');window.scrollTo({top:0,behavior:'instant'});
};
window.addEventListener('pagehide',()=>{controller?.abort();worker?.terminate();clearDownload();});
