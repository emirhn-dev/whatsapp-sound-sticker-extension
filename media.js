const enc = new TextEncoder();
const ascii = s=>enc.encode(s);
const join = (...parts)=>{const a=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let o=0;for(const p of parts){a.set(p,o);o+=p.length;}return a;};
const le = (n,len)=>Uint8Array.from({length:len},(_,i)=>Math.floor(n/256**i)&255);
const four=(b,i)=>String.fromCharCode(...b.subarray(i,i+4));
const u32=(b,i)=>new DataView(b.buffer,b.byteOffset,b.byteLength).getUint32(i,true);
const chunk=(tag,data)=>join(ascii(tag),le(data.length,4),data,new Uint8Array(data.length%2));
function riffChunks(b){const out=[];for(let i=12;i+8<=b.length;){const n=u32(b,i+4);if(i+8+n>b.length)throw Error('WebP verisi eksik.');out.push([four(b,i),b.slice(i+8,i+8+n)]);i+=8+n+(n%2);}return out;}
function exif(hash,packName,author){const text=ascii(JSON.stringify({'sticker-pack-id':'orvian.soundsticker','sticker-pack-name':packName,'sticker-pack-publisher':author,emojis:['🔊'],'sound-sha256':hash}));const t=new Uint8Array(26);const d=new DataView(t.buffer);t.set([77,77]);d.setUint16(2,42);d.setUint32(4,8);d.setUint16(8,1);d.setUint16(10,0x5741);d.setUint16(12,7);d.setUint32(14,text.length);d.setUint32(18,26);return join(t,text);}
export function makeWebp(frames,hash,packName="Orvian SoundSticker",author="orviandev.com"){const animated=frames.length>1;const payload=[];let alpha=false;const images=frames.map(f=>{const items=riffChunks(f.bytes).filter(([k])=>['VP8 ','VP8L','ALPH'].includes(k));if(!items.some(([k])=>k==='VP8 '||k==='VP8L'))throw Error('WebP kare kodlanamadı.');alpha ||= items.some(([k,v])=>k==='ALPH'||(k==='VP8L'&&Boolean(v[4]&16)));return join(...items.map(([k,v])=>chunk(k,v)));});const flags=8|(animated?2:0)|(alpha?16:0);payload.push(chunk('VP8X',join(Uint8Array.of(flags,0,0,0),le(511,3),le(511,3))));if(animated){payload.push(chunk('ANIM',new Uint8Array(6)));frames.forEach((f,i)=>payload.push(chunk('ANMF',join(le((f.x||0)/2,3),le((f.y||0)/2,3),le((f.w||512)-1,3),le((f.h||512)-1,3),le(f.ms,3),Uint8Array.of(2),images[i]))));}else payload.push(images[0]);payload.push(chunk('EXIF',exif(hash,packName,author)));const body=join(ascii('WEBP'),...payload);return new Blob([ascii('RIFF'),le(body.length,4),body],{type:'image/webp'});}
const crcTable=Uint32Array.from({length:256},(_,i)=>{let r=i<<24;for(let j=0;j<8;j++)r=(r<<1)^((r>>>31)?0x04c11db7:0);return r>>>0;});
function oggPage(packet,serial,seq,granule,flags){const laces=[];let remain=packet.length;while(remain>=255){laces.push(255);remain-=255;}laces.push(remain);if(laces.length>255)throw Error('Opus paketi çok büyük.');const head=join(ascii('OggS'),Uint8Array.of(0,flags),le(granule,8),le(serial,4),le(seq,4),new Uint8Array(4),Uint8Array.of(laces.length),Uint8Array.from(laces));const page=join(head,packet);let crc=0;for(const b of page)crc=((crc<<8)^crcTable[((crc>>>24)^b)&255])>>>0;page.set(le(crc,4),22);return page;}
export async function encodeAudio(samples){if(!globalThis.AudioEncoder)throw Error('Tarayıcı Opus kodlamayı desteklemiyor. Güncel Chrome kullan.');const config={codec:'opus',sampleRate:48000,numberOfChannels:1,bitrate:48000};if(!(await AudioEncoder.isConfigSupported(config)).supported)throw Error('Opus kodlayıcı bulunamadı.');const packets=[];let err,skip=312;const encoder=new AudioEncoder({output:(packet,meta)=>{const b=new Uint8Array(packet.byteLength);packet.copyTo(b);packets.push(b);const desc=meta?.decoderConfig?.description;if(desc){const x=new Uint8Array(desc.buffer||desc,desc.byteOffset||0,desc.byteLength);if(x.length>=19&&four(x,0)==='Opus'&&four(x,4)==='Head')skip=x[10]|x[11]<<8;}},error:e=>{err=e;}});try{encoder.configure(config);const count=Math.ceil((samples.length+3840)/960);for(let i=0;i<count;i++){const data=new Float32Array(960);data.set(samples.subarray(i*960,(i+1)*960));const f=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:960,numberOfChannels:1,timestamp:i*20000,data});encoder.encode(f);f.close();}await encoder.flush();if(err)throw err;}finally{if(encoder.state!=='closed')encoder.close();}const end=samples.length+skip;const needed=Math.ceil(end/960);if(packets.length<needed)throw Error('Opus kodlaması eksik.');const serial=crypto.getRandomValues(new Uint32Array(1))[0];const head=join(ascii('OpusHead'),Uint8Array.of(1,1),le(skip,2),le(48000,4),le(0,2),Uint8Array.of(0));const vendor=ascii('Orvian SoundSticker');const tags=join(ascii('OpusTags'),le(vendor.length,4),vendor,le(0,4));const pages=[oggPage(head,serial,0,0,2),oggPage(tags,serial,1,0,0)];for(let i=0;i<needed;i++)pages.push(oggPage(packets[i],serial,i+2,i===needed-1?end:(i+1)*960,i===needed-1?4:0));return new Blob(pages,{type:'audio/ogg; codecs=opus'});}
function waitEvent(obj,name,timeout=12000){return new Promise((resolve,reject)=>{const finish=e=>{clearTimeout(timer);obj.removeEventListener(name,finish);obj.removeEventListener('error',fail);resolve(e);};const fail=()=>{clearTimeout(timer);obj.removeEventListener(name,finish);obj.removeEventListener('error',fail);reject(Error('Medya okunamadı: '+name));};const timer=setTimeout(fail,timeout);obj.addEventListener(name,finish,{once:true});obj.addEventListener('error',fail,{once:true});});}
async function openVideo(file){const url=URL.createObjectURL(file),v=document.createElement('video');v.preload='auto';v.muted=true;v.playsInline=true;try{const ready=waitEvent(v,'loadeddata');v.src=url;await ready;if(!Number.isFinite(v.duration))throw Error('Video süresi okunamadı.');return {v,close:()=>{v.removeAttribute('src');v.load();URL.revokeObjectURL(url);}};}catch(e){URL.revokeObjectURL(url);throw e;}}
async function seek(v,t){t=Math.max(0,Math.min(t,Math.max(0,v.duration-.001)));if(Math.abs(v.currentTime-t)<.002&&v.readyState>=2)return;const p=waitEvent(v,'seeked');v.currentTime=t;await p;}
async function audioSamples(file,start,duration,gain){const ctx=new AudioContext();let decoded;try{decoded=await ctx.decodeAudioData(await file.arrayBuffer());}catch{throw Error('Ses kanalı okunamadı. Ayrı bir MP3, WAV veya OGG dosyası seç.');}finally{await ctx.close();}if(start>=decoded.duration)throw Error('Ses başlangıcı dosya süresinin dışında.');const len=Math.min(Math.round(duration*48000),Math.floor((decoded.duration-start)*48000));if(len<960)throw Error('Ses bölümü çok kısa.');const off=new OfflineAudioContext(1,len,48000),src=off.createBufferSource();src.buffer=decoded;src.connect(off.destination);src.start(0,start);const buffer=await off.startRendering();const samples=buffer.getChannelData(0);for(let i=0;i<samples.length;i++){const fade=Math.min(1,i/240,(samples.length-1-i)/240);samples[i]=Math.max(-1,Math.min(1,samples[i]*gain*fade));}return samples;}
function mimeFor(f){return f.type||({'gif':'image/gif','webp':'image/webp','png':'image/png','jpg':'image/jpeg','jpeg':'image/jpeg','mp4':'video/mp4','mov':'video/quicktime','webm':'video/webm'}[f.name.split('.').pop().toLowerCase()]||'');}
async function openVisual(file){const mime=mimeFor(file);if(mime.startsWith('video/')){const {v,close}=await openVideo(file);return {animated:true,duration:v.duration,get:async t=>{await seek(v,t);return {image:v,w:v.videoWidth,h:v.videoHeight,close(){}};},close};}if(!mime.startsWith('image/'))throw Error('Desteklenmeyen görsel türü.');if(globalThis.ImageDecoder&&['image/gif','image/webp','image/png'].includes(mime)){let decoder;try{decoder=new ImageDecoder({data:await file.arrayBuffer(),type:mime});await decoder.tracks.ready;const track=decoder.tracks.selectedTrack;if(track?.animated&&track.frameCount>1){const count=Math.min(track.frameCount,600);let ends=[],elapsed=0;for(let i=0;i<count;i++){const {image}=await decoder.decode({frameIndex:i});elapsed+=Math.max(.01,(image.duration||100000)/1e6);ends.push(elapsed);image.close();if(elapsed>=60)break;}return {animated:true,duration:elapsed,get:async t=>{const idx=ends.findIndex(end=>end>t%elapsed);const {image}=await decoder.decode({frameIndex:Math.max(0,idx)});return {image,w:image.displayWidth,h:image.displayHeight,close:()=>image.close()};},close:()=>decoder.close()};}}catch(e){if(mime==='image/gif'){decoder?.close();throw Error('GIF animasyonu okunamadı.');}}decoder?.close();}else if(mime==='image/gif')throw Error('GIF için ImageDecoder desteği gerekli.');const bitmap=await createImageBitmap(file);return {animated:false,duration:Infinity,get:async()=>({image:bitmap,w:bitmap.width,h:bitmap.height,close(){}}),close:()=>bitmap.close()};}
export function drawCaption(ctx,caption,captionPosition){if(!caption)return;ctx.save();ctx.font='bold 34px system-ui';while(ctx.measureText(caption).width>470&&parseInt(ctx.font.split(' ')[1])>15)ctx.font=`bold ${parseInt(ctx.font.split(' ')[1])-1}px system-ui`;ctx.textAlign='center';ctx.textBaseline=captionPosition==='top'?'top':captionPosition==='center'?'middle':'bottom';const y=captionPosition==='top'?24:captionPosition==='center'?256:488;ctx.lineJoin='round';ctx.strokeStyle='#000';ctx.lineWidth=6;ctx.strokeText(caption,256,y,470);ctx.fillStyle='white';ctx.fillText(caption,256,y,470);ctx.restore();}
export function drawStickerFrame(ctx,f,fit,caption,zoom,captionPosition,panX=0,panY=0){ctx.clearRect(0,0,512,512);if(f.w>0&&f.h>0){const scale=(fit==='cover'?Math.max:Math.min)(512/f.w,512/f.h)*zoom;const w=f.w*scale,h=f.h*scale;ctx.drawImage(f.image,(512-w)/2+panX,(512-h)/2+panY,w,h);}drawCaption(ctx,caption,captionPosition);}
const canvasBlob=(canvas,q)=>new Promise((resolve,reject)=>canvas.toBlob(b=>b&&b.type==='image/webp'?resolve(b):reject(Error('WebP kodlama desteklenmiyor.')),'image/webp',q));
// 30 FPS output, with adaptive compression and full 512×512 canvas.
export const STICKER_FPS = 30;
const MAX_STICKER_BYTES = 500000;
export function frameSchedule(seconds, animated=true){
  const totalMs=Math.round(seconds*1000);
  const count=animated?Math.max(2,Math.round(seconds*STICKER_FPS)):1;
  return Array.from({length:count},(_,i)=>({
    t:i*seconds/count,
    ms:Math.round((i+1)*totalMs/count)-Math.round(i*totalMs/count)
  }));
}
function animatedFrameBytes(bytes){
  // ANMF header + frame header + embedded image chunks (with RIFF padding).
  return 24+riffChunks(bytes).filter(([tag])=>['VP8 ','VP8L','ALPH'].includes(tag))
    .reduce((sum,[,data])=>sum+8+data.length+(data.length%2),0);
}
// Only encode the rectangle that changed, using WebP ANMF no-blend frames.
// Frame offsets must be even. The first frame always covers the whole canvas.
function changedRect(current, previous, tolerance){
  if(!previous)return {x:0,y:0,w:512,h:512};
  let left=512,top=512,right=-1,bottom=-1;
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    const i=(y*512+x)*4;
    if(current[i+3]===previous[i+3]&&(!current[i+3]||(
      Math.abs(current[i]-previous[i])<=tolerance&&Math.abs(current[i+1]-previous[i+1])<=tolerance&&Math.abs(current[i+2]-previous[i+2])<=tolerance)))continue;
    if(x<left)left=x;if(x>right)right=x;if(y<top)top=y;if(y>bottom)bottom=y;
  }
  if(right<0)return {x:0,y:0,w:2,h:2};
  left-=left%2;top-=top%2;
  const w=right-left+1,h=bottom-top+1;
  return w*h>512*512*.90?{x:0,y:0,w:512,h:512}:{x:left,y:top,w,h};
}
function updateReference(previous,current,{x,y,w,h}){
  if(!previous)return new Uint8ClampedArray(current);
  for(let row=y;row<y+h;row++){
    const a=(row*512+x)*4;previous.set(current.subarray(a,a+w*4),a);
  }
  return previous;
}
function makeCanvas(size){const c=document.createElement('canvas');c.width=c.height=size;return c;}
// Lower the encoded detail rather than the 512×512 output dimensions, FPS or duration.
const animatedProfiles=[
  [512,.75,0],[512,.35,4],[384,.20,6],[256,.15,8],
  [192,.10,10],[128,.06,12],[96,.03,12],[64,0,16],[32,0,20]
];
const staticProfiles=[[512,.9,0],[512,.55,0],[512,.2,0],[512,0,0],[256,.15,0],[128,0,0]];
export async function encodeVisualSticker({source,vs,seconds,fit,caption,zoom,captionPosition,panX,panY,hash,packName,author,progress=()=>{}}){
  const original=makeCanvas(512),ctx=original.getContext('2d',{willReadFrequently:true});
  const output=makeCanvas(512),out=output.getContext('2d',{willReadFrequently:true});
  const scaled=makeCanvas(512),scaledCtx=scaled.getContext('2d');
  const cropped=makeCanvas(512),cropCtx=cropped.getContext('2d');
  const schedule=frameSchedule(seconds,source.animated), profiles=source.animated?animatedProfiles:staticProfiles;
  // Reserve the exact container/metadata overhead, not just the frame payload.
  const overhead=12+18+(source.animated?14:0)+chunk('EXIF',exif(hash,packName,author)).length;
  const budget=MAX_STICKER_BYTES-overhead;
  if(budget<1000)throw Error('Paket veya yazar bilgisi çok uzun.');
  // Pilot frames avoid spending several full passes on obviously oversized clips.
  async function render(t,detail){
    const f=await source.get(vs+t);
    try{drawStickerFrame(ctx,f,fit,'',zoom,captionPosition,panX,panY);}finally{f.close();}
    out.clearRect(0,0,512,512);
    if(detail===512)out.drawImage(original,0,0);
    else{
      if(scaled.width!==detail)scaled.width=scaled.height=detail;
      scaledCtx.clearRect(0,0,detail,detail);scaledCtx.imageSmoothingEnabled=true;scaledCtx.imageSmoothingQuality='high';
      scaledCtx.drawImage(original,0,0,detail,detail);
      out.imageSmoothingEnabled=true;out.imageSmoothingQuality='high';out.drawImage(scaled,0,0,512,512);
    }
    drawCaption(out,caption,captionPosition);
  }
  async function encodeRect(rect,q){
    let canvas=output;
    if(rect.w!==512||rect.h!==512){
      if(cropped.width!==rect.w)cropped.width=rect.w;
      if(cropped.height!==rect.h)cropped.height=rect.h;
      cropCtx.clearRect(0,0,rect.w,rect.h);cropCtx.drawImage(output,rect.x,rect.y,rect.w,rect.h,0,0,rect.w,rect.h);canvas=cropped;
    }
    return new Uint8Array(await (await canvasBlob(canvas,q)).arrayBuffer());
  }
  // A representative sequence is used to select a starting quality. A failed
  // full pass is retried at the next profile without shortening the clip.
  let first=0;
  if(source.animated&&schedule.length>=30){
    const picks=[0,Math.floor(schedule.length*.25),Math.floor(schedule.length*.5),Math.floor(schedule.length*.75),schedule.length-2];
    for(let p=0;p<profiles.length-1;p++){
      const [detail,q,tol]=profiles[p];let estimate=0,ref=null,count=0;
      for(const idx of picks){
        ref=null;
        for(const i of [idx,idx+1].filter(i=>i<schedule.length)){
          await render(schedule[i].t,detail);
          const pixels=out.getImageData(0,0,512,512).data,rect=changedRect(pixels,ref,tol);
          const bytes=await encodeRect(rect,q);
          if(ref){estimate+=animatedFrameBytes(bytes);count++;}
          ref=updateReference(ref,pixels,rect);
        }
      }
      progress(.12+.1*(p+1)/profiles.length);
      first=p;
      if(count&&estimate/count*schedule.length<budget*.92)break;
      first=p+1;
    }
  }
  let reported=.23;
  for(let attempt=first;attempt<profiles.length;attempt++){
    const [detail,q,tolerance]=profiles[attempt],frames=[];let frameBytes=0,reference=null;
    for(let i=0;i<schedule.length;i++){
      const {t,ms}=schedule[i];await render(t,detail);
      let rect={x:0,y:0,w:512,h:512},pixels;
      if(source.animated){pixels=out.getImageData(0,0,512,512).data;rect=changedRect(pixels,reference,tolerance);}
      const bytes=await encodeRect(rect,q);
      if(source.animated){
        frameBytes+=animatedFrameBytes(bytes);
        if(frameBytes>budget)break;
        reference=updateReference(reference,pixels,rect);
      }
      frames.push({bytes,ms,...rect});
      // Progress remains monotonic across retries; never report success before
      // checking the complete output against its actual byte limit.
      reported=Math.max(reported,.23+.72*(attempt-first+(i+1)/schedule.length)/(profiles.length-first));
      progress(reported);
    }
    if(frames.length!==schedule.length)continue;
    const webp=makeWebp(frames,hash,packName,author);
    if(webp.size<=MAX_STICKER_BYTES){progress(1);return {webp,frames:frames.length,detail,fps:source.animated?STICKER_FPS:0};}
  }
  throw Error(source.animated?'Sticker 500 KB sınırına sığmadı. Daha kısa bir bölüm seç.':'Sticker 500 KB sınırına indirilemedi. Daha küçük bir görsel seç.');
}
export async function createSticker({visual,audio,vs=0,as=0,duration=5,gain=1,fit='contain',caption='',zoom=1,captionPosition='bottom',panX=0,panY=0,packName='Orvian SoundSticker',author='orviandev.com',progress=()=>{}}){
  if(!visual||!audio)throw Error('Görsel ve ses gerekli.');
  if(![vs,as,duration,gain].every(Number.isFinite)||vs<0||as<0||duration<.2||duration>10||gain<0||gain>1.5)throw Error('Düzenleme değerlerini kontrol et.');
  if(visual.size>150*1024*1024||audio.size>150*1024*1024)throw Error('Dosya sınırı 150 MB.');
  progress(.03);
  const samples=await audioSamples(audio,as,duration,gain);
  const ogg=await encodeAudio(samples);
  const hash=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',await ogg.arrayBuffer()))));
  const source=await openVisual(visual);
  try{
    if(vs>=source.duration)throw Error('Görsel başlangıcı dosya süresinin dışında.');
    const seconds=Math.min(duration,samples.length/48000);
    const encoded=await encodeVisualSticker({source,vs,seconds,fit,caption,zoom,captionPosition,panX,panY,hash,packName,author,progress});
    return {...encoded,ogg,seconds,animated:source.animated};
  }finally{source.close();}
}
