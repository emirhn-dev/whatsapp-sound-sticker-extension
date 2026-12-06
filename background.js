import {whatsappAction} from './whatsapp.js';
const isWhatsApp=url=>typeof url==='string'&&url.startsWith('https://web.whatsapp.com/');
const studioUrl=chrome.runtime.getURL('studio.html');
chrome.action.onClicked.addListener(async tab=>{
  if(!Number.isInteger(tab.id)||!isWhatsApp(tab.url)){
    if(Number.isInteger(tab.id)){await chrome.action.setBadgeText({tabId:tab.id,text:'WA'});await chrome.action.setTitle({tabId:tab.id,title:'Önce WhatsApp Web sekmesini aç'});}return;
  }
  try{await chrome.action.setBadgeText({tabId:tab.id,text:''});await chrome.action.setTitle({tabId:tab.id,title:'Orvian SoundSticker'});await chrome.scripting.executeScript({target:{tabId:tab.id},files:['panel.js']});}
  catch(e){console.warn('Orvian panel:',e.message);}
});
// The caller must be our own editor embedded in the WhatsApp tab. Never use
// the currently active browser tab for sending; bind to the sender's tab.
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
  if(!['orvian:connect','orvian:action','orvian:hide'].includes(message?.type))return;
  if(sender.id!==chrome.runtime.id||sender.url!==studioUrl||!Number.isInteger(sender.tab?.id)||sender.frameId===0||!isWhatsApp(sender.tab?.url)){reply({ok:false,error:'Geçersiz WhatsApp paneli.'});return;}
  const tabId=sender.tab.id;
  (async()=>{
    try{
      const tab=await chrome.tabs.get(tabId);if(!isWhatsApp(tab.url))throw Error('WhatsApp sekmesi artık açık değil.');
      if(message.type==='orvian:connect')return {ok:true};
      if(message.type==='orvian:hide')return await chrome.tabs.sendMessage(tabId,{type:'orvian:hide'},{frameId:0});
      if(!['inspect','send'].includes(message.task))throw Error('Geçersiz işlem.');
      const p=message.payload;
      if(message.task==='send'&&(!p||typeof p.id!=='string'||typeof p.webp!=='string'||typeof p.ogg!=='string'||p.webp.length>670000||p.ogg.length>670000))throw Error('Geçersiz medya isteği.');
      const [r]=await chrome.scripting.executeScript({target:{tabId,frameIds:[0]},world:'MAIN',func:whatsappAction,args:[message.task,p??null]});
      return r?.result||{ok:false,error:'WhatsApp yanıt vermedi. Sohbeti kontrol et.',uncertain:message.task==='send'};
    }catch(e){return {ok:false,error:String(e.message||e).slice(0,200),uncertain:message.type==='orvian:action'&&message.task==='send'};}
  })().then(reply);return true;
});
