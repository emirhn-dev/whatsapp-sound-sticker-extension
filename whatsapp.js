// Executed only on the user-selected WhatsApp Web tab, after an explicit click.
// No session extraction, feature-flag patching, or automatic message retries.
export async function whatsappAction(task, input) {
  let stage='Bağlantı', attempted=false;
  const diagnostic={creation:null,consumption:null,audioVerified:false,upload:null,ack:null};
  try {
    if(location.origin!=='https://web.whatsapp.com')throw Error('WhatsApp Web sekmesi gerekli.');
    const resolve = name => {
      for(const loader of ['importNamespace','require']) {
        try {if(typeof window[loader]==='function'){const m=window[loader](name);if(m)return m;}}catch{}
      }
      return null;
    };
    const mod = async (name,optional=false) => {
      let m=resolve(name);if(m)return m;
      if(typeof window.requireLazy==='function'){
        await new Promise(resolveDone=>{
          const timer=setTimeout(resolveDone,3500);
          try{window.requireLazy([name],()=>{clearTimeout(timer);resolveDone();});}catch{clearTimeout(timer);resolveDone();}
        });m=resolve(name);
      }
      if(!m&&!optional)throw Error('WhatsApp modülü bulunamadı: '+name);
      return m;
    };
    const unwrap=m=>m?.default??m;
    const chats=await mod('WAWebChatCollection');
    const active=()=>chats.ChatCollection.getActive();
    const getId=c=>String(c?.id?._serialized??c?.id??'');
    const chat=active(), id=getId(chat);
    if(!chat||!id)throw Error('WhatsApp Web içinde bir sohbet aç.');
    const writable=c=>{if(c?.isReadOnly===true||c?.canSend===false)throw Error('Bu sohbete mesaj gönderilemiyor.');};
    writable(chat);
    if(task==='inspect')return {ok:true,id};
    if(task!=='send'||input?.id!==id)throw Error('Aktif sohbet değişti. Sticker gönderilmedi.');
    const verifyTarget=()=>{const c=active();if(getId(c)!==id)throw Error('Aktif sohbet değişti. Sticker gönderilmedi.');writable(c);};
    // The creation flag controls rollout of the native editor and is not used as
    // an extension-side hard stop. WhatsApp itself still decides whether to accept audio.
    stage='Uyumluluk';
    const opaque=unwrap(await mod('WAWebMediaOpaqueData'));
    const Prep=unwrap(await mod('WAWebMediaPrep'));
    const resultCode=(await mod('WAWebSendMsgResultAction')).SendMsgResult?.OK;
    const utils=await mod('WAWebSoundStickerUtils');
    const kind=(await mod('WAWebMmsMediaTypes')).MEDIA_TYPES?.AUDIO;
    if(typeof opaque?.createFromData!=='function'||typeof Prep!=='function'||resultCode===undefined||typeof utils?.isCompleteStickerAudio!=='function'||kind===undefined)throw Error('Sesli sticker API imzası değişmiş.');
    const gating=await mod('WAWebSoundStickerGating',true);
    for(const [key,name] of [['creation','isSoundStickerCreationEnabled'],['consumption','isSoundStickerConsumptionEnabled']]){try{const v=gating?.[name]?.();if(typeof v==='boolean')diagnostic[key]=v;}catch{}}
    const metrics=unwrap(await mod('WAWebCreateMediaUploadMetrics',true));
    const main=unwrap(await mod('WAWebUploadManagerMainThread',true));
    const useMain=typeof main?.encryptAndUpload==='function'&&typeof metrics==='function';
    const fallback=unwrap(await mod('WAWebUploadManager',true));
    if(!useMain&&typeof fallback?.encryptAndUpload!=='function')throw Error('Ses yükleme API’si bulunamadı.');
    const originFn=unwrap(await mod('WAWebMediaGetUploadOriginForChat',true));
    let origin=1;try{if(typeof originFn==='function')origin=originFn(chat);}catch{}
    const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
    const b64=v=>{if(typeof v==='string')return v;if(v==null)return undefined;const a=v instanceof ArrayBuffer?new Uint8Array(v):ArrayBuffer.isView(v)?new Uint8Array(v.buffer,v.byteOffset,v.byteLength):Uint8Array.from(v);let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s);};
    const mime='audio/ogg; codecs=opus';
    const audioBytes=bytes(input.ogg), pictureBytes=bytes(input.webp);
    const audio=new Blob([audioBytes],{type:mime});
    const picture=new Blob([pictureBytes],{type:'image/webp'});
    if(!audio.size||!picture.size||audio.size>500000||picture.size>500000||!Number.isFinite(input.seconds)||input.seconds<=0||input.seconds>10.1)throw Error('Medya boyutu veya süresi geçersiz.');
    stage='Medya doğrulama';
    const digest=b64(await crypto.subtle.digest('SHA-256',audioBytes));
    const tag=(data,offset)=>String.fromCharCode(...data.subarray(offset,offset+4));
    // Validate the generated container and its audio binding before uploading.
    if(tag(audioBytes,0)!=='OggS'||tag(audioBytes,28)!=='Opus'||tag(audioBytes,32)!=='Head')throw Error('OGG/Opus başlığı geçersiz.');
    const view=new DataView(pictureBytes.buffer,pictureBytes.byteOffset,pictureBytes.byteLength);
    if(tag(pictureBytes,0)!=='RIFF'||tag(pictureBytes,8)!=='WEBP'||view.getUint32(4,true)+8!==pictureBytes.length)throw Error('WebP kapsayıcısı geçersiz.');
    let metadata=null, canvas=false, animation=false;
    for(let pos=12;pos+8<=pictureBytes.length;){
      const len=view.getUint32(pos+4,true), start=pos+8, end=start+len;
      if(end>pictureBytes.length)throw Error('WebP parçası eksik.');
      const kind=tag(pictureBytes,pos);
      if(kind==='VP8X'&&len===10){const w=1+pictureBytes[start+4]+256*pictureBytes[start+5]+65536*pictureBytes[start+6],h=1+pictureBytes[start+7]+256*pictureBytes[start+8]+65536*pictureBytes[start+9];canvas=w===512&&h===512;animation=!!(pictureBytes[start]&2);}
      if(kind==='EXIF'&&len>=26){const t=new DataView(pictureBytes.buffer,pictureBytes.byteOffset+start,len);const little=t.getUint16(0)===0x4949;const ifd=t.getUint32(4,little);if(t.getUint16(2,little)!==42||ifd+2>len)throw Error('Sticker EXIF başlığı geçersiz.');const n=t.getUint16(ifd,little);for(let j=0;j<n;j++){const e=ifd+2+12*j;if(e+12>len)throw Error('Sticker EXIF verisi eksik.');if(t.getUint16(e,little)===0x5741){const size=t.getUint32(e+4,little),offset=t.getUint32(e+8,little);if(offset+size>len)throw Error('Sticker EXIF verisi eksik.');metadata=JSON.parse(new TextDecoder().decode(pictureBytes.subarray(start+offset,start+offset+size)));}}}
      pos=end+(len%2);
    }
    if(!canvas||animation!==!!input.animated||metadata?.['sound-sha256']!==digest)throw Error('Sticker boyutu, animasyon veya ses eşlemesi geçersiz.');
    stage='Ses yükleme';verifyTarget();
    const params=attempt=>({blob:audio,type:kind,signal:new AbortController().signal,uploadQpl:new Proxy({},{get:()=>()=>{}}),uploadOrigin:origin,fileOrigin:undefined,userUploadAttemptCount:attempt,forwardedFromWeb:false,isViewOnce:false,isHdPhoto:false});
    const normalizeUpload=uploaded=>{
      if(!uploaded)throw Error('WhatsApp yükleme yanıtı boş.');
      const sound={deprecatedMms3Url:uploaded.url||undefined,directPath:uploaded.directPath,mediaKey:b64(uploaded.mediaKey),mediaKeyTimestamp:uploaded.mediaKeyTimestamp,filehash:digest,encFilehash:b64(uploaded.encFilehash),size:audio.size,mimetype:mime,duration:Math.max(1,Math.min(10,Math.ceil(input.seconds)))};
      const validHash=v=>{try{return typeof v==='string'&&atob(v).length===32;}catch{return false;}};
      if(!validHash(sound.mediaKey)||!validHash(sound.encFilehash)||typeof sound.directPath!=='string'||!sound.directPath||utils.isCompleteStickerAudio(sound)!==true)throw Error('WhatsApp ses yükleme bilgisi eksik veya geçersiz.');
      return sound;
    };
    let sound;
    if(useMain){
      try{const p=params(0);sound=normalizeUpload(await main.encryptAndUpload(p,metrics(p)));diagnostic.upload='main';}
      catch(e){if(typeof fallback?.encryptAndUpload!=='function'||fallback===main)throw e;verifyTarget();sound=normalizeUpload(await fallback.encryptAndUpload(params(1)));diagnostic.upload='fallback';}
    }else{sound=normalizeUpload(await fallback.encryptAndUpload(params(0)));diagnostic.upload='fallback';}
    diagnostic.audioVerified=true;
    stage='Sticker hazırlama';verifyTarget();
    const mediaBlob=await opaque.createFromData(picture,'image/webp');
    const preparation=new Prep('sticker',Promise.resolve({type:'sticker',mediaBlob,mimetype:'image/webp',size:picture.size,fullWidth:512,fullHeight:512,isAnimated:!!input.animated,emojis:['🔊']}));
    stage='Mesaj gönderme';verifyTarget();attempted=true;
    const result=await preparation.sendToChat({chat,options:{stickerAudio:sound}});
    // Sending and verifying are distinct. The local sticker may already exist
    // even if this build returns a different response shape or no status code.
    const accepted=result?.messageSendResult===resultCode;
    const explicitFailure=result?.messageSendResult!=null&&!accepted;
    const msg=result?.msg??result?.message??(result?.id?result:null);
    const collection=(await mod('WAWebMsgCollection',true))?.MsgCollection;
    const ackEnum=(await mod('WAWebAck',true))?.ACK;
    const sentAck=Number.isInteger(ackEnum?.SENT)&&ackEnum.SENT>0?ackEnum.SENT:1;
    const model=()=>{try{return msg?.id&&(collection?.get?.(msg.id)||collection?.get?.(msg.id._serialized??String(msg.id)))||msg;}catch{return msg;}};
    const read=(m,key)=>{try{return m?.[key]??m?.attributes?.[key]??m?.get?.(key);}catch{return undefined;}};
    const ack=()=>{const value=read(model(),'ack');return typeof value==='number'&&Number.isFinite(value)?value:null;};
    const attached=()=>{const sound=read(model(),'stickerAudio');try{return !!sound&&utils.isCompleteStickerAudio(sound)===true&&b64(sound.filehash)===digest;}catch{return false;}};
    // A local message bubble / OK return is not a successful network send.
    const deadline=Date.now()+25000;
    while(msg&&Date.now()<deadline){const a=ack();if(a!==null&&(a<0||(a>=sentAck&&attached())))break;await new Promise(r=>setTimeout(r,300));}
    const a=ack();diagnostic.ack=a;
    const hasAudio=attached(), acknowledged=a!==null&&a>=sentAck;
    const hint=diagnostic.creation===false?' Web’de oluşturma özelliği kapalı görünüyor.':!hasAudio?' Mesajın ses eki doğrulanamadı.':'';
    if(a!==null&&a<0)return {ok:false,error:'WhatsApp mesajı reddetti (ACK '+a+').'+hint+' Sohbeti kontrol et.',diagnostic};
    if(explicitFailure&&!acknowledged)return {ok:false,uncertain:!!msg,error:'WhatsApp gönderimi kabul etmedi.'+hint+' Sohbeti kontrol et.',diagnostic};
    return {ok:true,accepted,attached:hasAudio,acknowledged,diagnostic};
  }catch(e){return {ok:false,uncertain:attempted,error:(stage+': '+String(e?.message||e).slice(0,180)+(attempted?' Tekrar denemeden önce sohbeti kontrol et.':'')).slice(0,250),diagnostic};}
}
