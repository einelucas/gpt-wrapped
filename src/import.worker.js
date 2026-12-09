import { BlobReader, ZipReader, configure } from '@zip.js/zip.js';
import { HistoryAnalyzer, ConversationParser, isConversationFile } from './analyze.js';
configure({useWebWorkers:false, chunkSize:512*1024});
self.onmessage=async ({data:{files,timezone}})=>{
  const analyzer=new HistoryAnalyzer(timezone);
  let count=0, processed=0, total=0;
  const progress=()=>self.postMessage({type:'progress',count,processed,total});
  const makeWriter=()=>{
    const decoder=new TextDecoder('utf-8',{fatal:true});
    const parser=new ConversationParser(c=>{analyzer.add(c);count++;if(count%25===0)progress();});
    return new WritableStream({
      write(chunk){processed+=chunk.byteLength;parser.push(decoder.decode(chunk,{stream:true}));},
      close(){parser.push(decoder.decode());parser.finish();progress();}
    });
  };
  try{
    const sources=[];
    const readers=[];
    try {
      for(const file of files){
        if(/\.zip$/i.test(file.name)){
          const reader=new ZipReader(new BlobReader(file));readers.push(reader);
          for(const e of await reader.getEntries()) if(!e.directory&&isConversationFile(e.filename)){
            sources.push({size:e.uncompressedSize,run:()=>e.getData(makeWriter(),{checkSignature:true})});
          }
        }else if(/\.json$/i.test(file.name)){
          sources.push({size:file.size,run:()=>file.stream().pipeTo(makeWriter())});
        }else throw new Error('Selecione um ZIP exportado pelo ChatGPT ou arquivos JSON de conversas.');
      }
      if(!sources.length)throw new Error('Não encontramos conversations.json ou conversations-000.json no ZIP.');
      total=sources.reduce((n,s)=>n+s.size,0);progress();
      for(const source of sources)await source.run();
      const years=analyzer.result();
      if(!Object.keys(years).length)throw new Error('Nenhuma mensagem válida encontrada. Verifique se o arquivo é uma exportação do ChatGPT.');
      self.postMessage({type:'done',years,count});
    }finally{await Promise.allSettled(readers.map(r=>r.close()));}
  }catch(e){self.postMessage({type:'error',message:e.message||'Não foi possível importar o histórico.'});}
};
