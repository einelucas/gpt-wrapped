import { computed, nextTick, onBeforeUnmount, reactive, ref, shallowRef, watch } from 'vue';
import { slidesFor, drawFrame, exportVideo } from '../video.js';
import { demo } from '../demo.js';
import type { Stats, WrappedOptions, Status, VideoSlide } from '../types';
export const format=(n:number)=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(n);

export function useWrapped(){
  const years=shallowRef<Record<number,Stats>>({});
  const settings=reactive<WrappedOptions>({name:'',year:new Date().getFullYear(),duration:60,theme:'aurora',resolution:1080,customTitle:'',customText:'',demo:false});
  const importStatus=ref<Status>({text:'',error:false}), exportStatus=ref<Status>({text:'',error:false});
  const importing=ref(false), exporting=ref(false), importProgress=ref(0), exportProgress=ref(0);
  const downloadURL=ref(''), downloadName=ref('');
  const image=shallowRef<ImageBitmap|null>(null), imageBusy=ref(false), canvas=shallowRef<HTMLCanvasElement|null>(null);
  const time=ref(.85), playing=ref(false);
  let worker:Worker|null=null, controller:AbortController|null=null, imageRevision=0, raf=0, previous=0;
  const availableYears=computed(()=>Object.keys(years.value).map(Number).sort((a,b)=>b-a));
  const stats=computed(()=>years.value[settings.year]);
  const slides=computed<VideoSlide[]>(()=>stats.value?slidesFor(stats.value,settings):[]);
  const inStudio=computed(()=>availableYears.value.length>0);
  const sceneIndex=computed(()=>{const i=slides.value.findIndex(s=>time.value<s.start+s.dur);return i<0?Math.max(0,slides.value.length-1):i;});
  const setStatus=(target:typeof importStatus,text='',error=false)=>target.value={text,error};
  function clearDownload(){if(downloadURL.value)URL.revokeObjectURL(downloadURL.value);downloadURL.value='';downloadName.value='';}
  function stopImport(){worker?.terminate();worker=null;importing.value=false;}
  function openStudio(data:Record<number,Stats>,isDemo:boolean){
    years.value=data;settings.year=availableYears.value[0];settings.demo=isDemo;
    time.value=.85;setStatus(importStatus);window.scrollTo({top:0,behavior:'instant'});nextTick(draw);
  }
  function importFiles(files:File[]){
    if(worker||!files.length)return;
    importing.value=true;importProgress.value=0;setStatus(importStatus,'Lendo o índice da exportação…');
    worker=new Worker(new URL('../import.worker.js',import.meta.url),{type:'module'});
    worker.onmessage=({data:m})=>{
      if(m.type==='progress'){
        importProgress.value=m.total?Math.min(100,m.processed/m.total*100):0;
        setStatus(importStatus,`Analisando ${format(m.count)} conversas · ${Math.floor(importProgress.value)}%`);
      }else if(m.type==='done'){stopImport();openStudio(m.years,false);}
      else if(m.type==='error'){stopImport();setStatus(importStatus,m.message,true);}
    };
    worker.onerror=()=>{stopImport();setStatus(importStatus,'O navegador interrompeu a importação. Tente importar os JSON separadamente ou use um computador.',true);};
    worker.postMessage({files,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'});
  }
  function cancelImport(){stopImport();setStatus(importStatus,'Importação cancelada.');}
  function openDemo(){const y=new Date().getFullYear();openStudio({[y]:demo(y)},true);}
  function draw(){if(canvas.value&&slides.value.length)drawFrame(canvas.value,slides.value,settings,time.value,image.value);}
  function setCanvas(el:HTMLCanvasElement|null){canvas.value=el;if(el)nextTick(draw);}
  function pause(){playing.value=false;cancelAnimationFrame(raf);raf=0;}
  function tick(now:number){if(!playing.value)return;if(previous)time.value+=Math.min((now-previous)/1000,.15);previous=now;
    if(time.value>=settings.duration){time.value=settings.duration-.001;draw();pause();return;}draw();raf=requestAnimationFrame(tick);}
  function togglePlay(){if(playing.value){pause();return;}if(time.value>=settings.duration-.1)time.value=0;playing.value=true;previous=0;raf=requestAnimationFrame(tick);}
  function seek(t:number){pause();time.value=Math.min(settings.duration-.001,Math.max(0,t));draw();}
  function navigateScene(direction:number){const i=Math.min(slides.value.length-1,Math.max(0,sceneIndex.value+direction));if(slides.value[i])seek(slides.value[i].start+Math.min(1.45,slides.value[i].dur*.45));}
  function refresh(){pause();clearDownload();setStatus(exportStatus);time.value=Math.min(time.value,settings.duration-.001);nextTick(draw);}
  watch(settings,refresh,{deep:true});
  async function setImage(file:File|null){
    if(!file){removeImage();return;}
    const revision=++imageRevision;
    if(file.size>10*1024*1024){setStatus(exportStatus,'A imagem deve ter até 10 MB.',true);return;}
    imageBusy.value=true;
    try{const bitmap=await createImageBitmap(file);if(revision!==imageRevision){bitmap.close();return;}image.value?.close();image.value=bitmap;refresh();}
    catch{setStatus(exportStatus,'Não conseguimos abrir esta imagem.',true);}
    finally{if(revision===imageRevision)imageBusy.value=false;}
  }
  function removeImage(){imageRevision++;imageBusy.value=false;image.value?.close();image.value=null;refresh();}
  async function renderVideo(){
    if(controller||imageBusy.value)return;pause();clearDownload();exporting.value=true;exportProgress.value=0;
    const active=new AbortController();controller=active;
    const o={...settings},scenes=slides.value;setStatus(exportStatus,'Preparando a exportação…');let last=-1;
    try{
      const {blob,ext}=await exportVideo(scenes,o,image.value,active.signal,(p:number,message:string)=>{const n=Math.floor(p*100);if(n===last)return;last=n;exportProgress.value=n;setStatus(exportStatus,message+' · '+n+'%');});
      downloadURL.value=URL.createObjectURL(blob);downloadName.value=`GPT-Wrapped-${o.year}${o.demo?'-demo':''}.${ext}`;
      setStatus(exportStatus,ext==='mp4'?'Vídeo pronto! Baixe o MP4.':'Vídeo pronto em WebM. O navegador não ofereceu MP4. Você pode converter com FFmpeg.');
    }catch(e){const err=e as Error;setStatus(exportStatus,err.name==='AbortError'?'Exportação cancelada.':err.message||'Erro ao exportar.',err.name!=='AbortError');}
    finally{controller=null;exporting.value=false;}
  }
  function cancelExport(){controller?.abort();}
  function reset(){if(exporting.value)return;pause();clearDownload();removeImage();years.value={};settings.name='';settings.customTitle='';settings.customText='';settings.demo=false;setStatus(importStatus);setStatus(exportStatus);window.scrollTo({top:0,behavior:'instant'});}
  function cleanup(){pause();controller?.abort();stopImport();clearDownload();image.value?.close();}
  window.addEventListener('pagehide',cleanup);onBeforeUnmount(()=>{window.removeEventListener('pagehide',cleanup);cleanup();});
  return {settings,stats,availableYears,inStudio,slides,sceneIndex,time,playing,importing,importProgress,importStatus,exporting,exportProgress,exportStatus,downloadURL,downloadName,imageBusy,
    importFiles,cancelImport,openDemo,setCanvas,togglePlay,seek,navigateScene,setImage,removeImage,renderVideo,cancelExport,reset};
}
