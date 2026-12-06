// Runs in the isolated world only when the toolbar icon is clicked.
(() => {
  const key='__orvianSoundStickerPanel021';
  if(globalThis[key]?.host?.isConnected){globalThis[key].show();return;}
  document.getElementById('orvian-soundsticker-panel')?.remove();
  const host=document.createElement('div');host.id='orvian-soundsticker-panel';
  // No full-page overlay: WhatsApp outside the panel remains interactive.
  host.style.cssText='all:initial;position:fixed;top:12px;right:12px;width:min(328px,calc(100vw - 24px));height:min(600px,calc(100vh - 24px));z-index:2147483647;display:block;border-radius:14px;box-shadow:0 12px 44px #0008;border:1px solid #303a42;box-sizing:border-box;overflow:hidden;';
  const root=host.attachShadow({mode:'closed'});
  const frame=document.createElement('iframe');frame.title='Orvian SoundSticker';frame.src=chrome.runtime.getURL('studio.html');frame.allow='microphone';frame.style.cssText='display:block;width:100%;height:100%;border:0;background:#0e1114;';root.append(frame);document.documentElement.append(host);
  const state={host,frame};globalThis[key]=state;
  // Keep the iframe mounted so files, edits and active processing survive hiding.
  const show=()=>{host.hidden=false;host.style.display='block';};
  const hide=()=>{host.hidden=true;host.style.display='none';};
  state.show=show;
  chrome.runtime.onMessage.addListener((m,s,reply)=>{if(s.id!==chrome.runtime.id)return;if(m?.type==='orvian:hide'){hide();reply({ok:true});}else if(m?.type==='orvian:show'){show();reply({ok:true});}});
})();
