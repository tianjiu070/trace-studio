// Test-only WebExtension platform. No mock code is loaded by the manifest.
function signal() {
  let handler;
  return {
    addListener(fn) { handler=fn; },
    emit(...args) { return handler?.(...args); }
  };
}

export async function platform(origin='chrome-extension://trace-test/') {
  const changed = signal();
  function area(name) {
    const data = {};
    return {
      async get(keys) {
        if (typeof keys==='string') keys=[keys];
        return structuredClone(Object.fromEntries((keys??Object.keys(data)).map(k=>[k,data[k]])));
      },
      async set(values) {
        const changes={};
        for (const [key,value] of Object.entries(values)) {
          if (JSON.stringify(value)!==JSON.stringify(data[key])) {
            changes[key]={oldValue:data[key],newValue:structuredClone(value)};
            data[key]=structuredClone(value);
          }
        }
        if (Object.keys(changes).length) changed.emit(changes,name);
      },
      async remove(k) { delete data[k]; changed.emit({[k]:{}},name); }
    };
  }
  const state={focus:true,idle:'active',tab:undefined,badge:'',alarm:null};
  const chrome={
    runtime:{id:'trace-test',onConnect:signal(),getContexts:async()=>[],onMessage:signal(),onStartup:signal(),onInstalled:signal(),getURL:path=>origin+path},
    storage:{local:area('local'),session:area('session'),onChanged:changed},
    tabs:{query:async()=>state.tab?[state.tab]:[],onUpdated:signal(),onRemoved:signal(),onActivated:signal(),onReplaced:signal()},
    windows:{getLastFocused:async()=>({id:1,type:'normal',focused:state.focus}),onFocusChanged:signal(),WINDOW_ID_NONE:-1},
    idle:{queryState:async()=>state.idle,onStateChanged:signal()},
    alarms:{onAlarm:signal(),get:async()=>state.alarm,create:async name=>{state.alarm={name};},clear:async()=>{state.alarm=null;}},
    action:{setBadgeText:async ({text})=>{state.badge=text;},setTitle:async()=>{},setBadgeBackgroundColor:async()=>{}}
  };
  globalThis.chrome=chrome;
  await import('../capture/worker.js?test='+crypto.randomUUID());
  const send = (msg,sender={id:chrome.runtime.id,url:origin+'capture/popup.html'})=>new Promise(resolve=>{
    if (chrome.runtime.onMessage.emit(msg,sender,resolve)!==true) resolve({ok:false,error:'Sender rejected'});
  });
  const read = async()=> (await send({op:'read'})).data;
  function activate(tab) {
    state.tab=tab;
    chrome.tabs.onActivated.emit({tabId:tab.id});
  }
  return {state,chrome,send,read,activate};
}

export const tab = (id,url='https://example.org/study/'+id)=>({id,active:true,status:'complete',url,windowId:1});
