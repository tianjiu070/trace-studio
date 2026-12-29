import {makeProject, archive, restore, fingerprint, start, approve, transition, mark} from './model.js';

const local = chrome.storage.local, memory = chrome.storage.session;
const alarm = 'trace-checkpoint';
const reject = message => { throw new Error(message); };
const ui = ['capture/popup.html','capture/studio.html'].map(path=>chrome.runtime.getURL(path));

// No content scripts or externally connectable services. Serialise all read/modify/write cycles
// across popup buttons, focus, revocations and MV3 service-worker wakeups.
let jobs = Promise.resolve();
function enqueue(action) {
  const next = jobs.then(action);
  jobs = next.catch(()=>{});
  return next;
}

async function status(s) {
  const text = !s ? '' : s.paused ? 'II' : s.focus ? 'REC' : 'WAIT';
  const title = !s ? 'Off' : s.paused ? 'Paused' : s.focus ? 'Recording approved page' : 'Waiting for an approved foreground page';
  await chrome.action.setBadgeBackgroundColor({color:text === 'REC' ? '#45675b' : '#747472'});
  await chrome.action.setBadgeText({text});
  await chrome.action.setTitle({title:'TRACE · '+title});
  if (!s || s.paused) await chrome.alarms.clear(alarm);
  else if (!await chrome.alarms.get(alarm)) await chrome.alarms.create(alarm,{periodInMinutes:0.5});
}

async function foreground() {
  const win = await chrome.windows.getLastFocused();
  if (!win?.focused || win.incognito || win.type !== 'normal' || win.state === 'minimized') return;
  const [tab] = await chrome.tabs.query({active:true,windowId:win.id});
  if (tab && !tab.incognito && await chrome.idle.queryState(60) === 'active') return tab;
}

async function settle(p,s,now,skip=false) {
  const tab = skip || s.paused ? null : await foreground().catch(()=>null);
  const page = tab && s.grants[tab.id];
  if (page && await fingerprint(tab,p.salt) !== p.pages[page-1]) delete s.grants[tab.id];
  transition(p,s,tab?.id,now);
}

// On some desktops the toolbar popup itself takes focus from the browser
// window. Only a verified, focused action popup may authorize or mark the
// active tab then. This never qualifies as browser foreground for dwell.
async function actionTarget(msg,sender) {
  if (sender?.url!==ui[0]) reject('Use the toolbar popup on the page.');
  const win=await chrome.windows.getLastFocused();
  if (!win || win.type!=='normal' || win.incognito || win.state==='minimized' ||
      await chrome.idle.queryState(60)!=='active') reject('Open TRACE in an active regular window.');
  if (!win.focused) {
    // Extension UI messages may lack MessageSender.documentId. Verify the
    // single live toolbar document by URL and type, reject browser tabs, and
    // require a matching documentId whenever the sender supplies it.
    if (sender.tab || !msg.popupFocused) reject('Focus the toolbar popup to approve this page.');
    const contexts=await chrome.runtime.getContexts({contextTypes:['POPUP'],documentUrls:[ui[0]]});
    const [c]=contexts;
    if (contexts.length!==1 || c.contextType!=='POPUP' || c.documentUrl!==ui[0] ||
        c.incognito || (sender.documentId && c.documentId!==sender.documentId))
      reject('Use the active toolbar popup.');
  }
  const [tab]=await chrome.tabs.query({active:true,windowId:win.id});
  if (!tab || tab.incognito || tab.id!==msg.id || !msg.proof ||
      await fingerprint(tab,msg.challenge)!==msg.proof)
    reject('This page changed or is unavailable. Open TRACE on the page again.');
  return {tab,focused:win.focused};
}

async function perform(msg,sender) {
  let {session:s=null} = await memory.get('session');
  const {op} = msg;
  if (op === 'pulse' && (!s || s.paused)) return;
  if (op === 'revoke' && !s?.grants[msg.id]) return;
  if (op === 'pulse' && msg.id != null && !s.grants[msg.id] && !s.focus) return;
  let {projects=[],selected=null} = await local.get(['projects','selected']);
  let p = projects.find(v=>v.id===(s?.pid||selected));
  if (!p && s) s = null;
  const now = Date.now();
  let changed = false, update = false;
  if (op === 'read') return {projects:projects.map(v=>({id:v.id,...archive(v)})),selected,session:s};
  if (['create','import','select','clear'].includes(op)) {
    if (s) reject('End this session before changing projects.');
    if (op === 'create' || op === 'import') {
      if (projects.length >= 16) reject('Export and clear an older project first.');
      p = op === 'create' ? makeProject(msg.name) : restore(msg.text);
      projects.push(p);
    } else {
      p = projects.find(v=>v.id===msg.pid);
      if (!p) reject('Select a project first.');
      if (op === 'clear') {
        projects = projects.filter(v=>v!==p);
        p = projects[0];
      }
    }
    selected = p?.id || null;
    changed = true;
  } else if (op === 'start' || op === 'allow') {
    if (!p || p.id !== msg.pid || (op === 'start' ? !!s : !s || s.paused)) reject('Check the selected project and session.');
    const {tab,focused}=await actionTarget(msg,sender);
    if (!s) s = start(p);
    approve(p,s,tab.id,await fingerprint(tab,p.salt));
    transition(p,s,tab.id,now);
    if (!focused) {
      s.pending={...s.focus};
      transition(p,s,null,now);
    }
    changed = update = true;
  } else if (op === 'pulse' || op === 'revoke') {
    if (!s) return;
    if (op === 'revoke') delete s.grants[msg.id];
    if (!s.paused) await settle(p,s,now,msg.blur);
    changed = update = true;
  } else {
    if (!s || s.pid !== msg.pid) reject('Session changed. Reopen TRACE.');
    if (op === 'end' || op === 'pause') {
      transition(p,s,null,now);
      if (op === 'end') s = null;
      else s.paused = true;
    } else if (op === 'resume' && s.paused) {
      s.paused = false;
      await settle(p,s,now);
    } else if (['save','point','deliver'].includes(op)) {
      await settle(p,s,now);
      const {tab}=await actionTarget(msg,sender);
      const page=s.grants[tab.id];
      if (!page || await fingerprint(tab,p.salt)!==p.pages[page-1])
        reject('Authorize the current page before marking it.');
      mark(p,s,msg.id,op,msg.label,now,page);
    } else reject('Unknown action.');
    changed = update = true;
  }

  // On write failure, fail closed. The previous durable data remains exportable.
  try {
    if (changed) await local.set({projects,selected});
    if (update) {
      await memory.set({session:s});
      await status(s);
    }
  } catch {
    await stop();
    reject('Storage unavailable. Capture stopped. Export your saved data.');
  }
  return {selected};
}

async function stop() {
  await memory.remove('session');
  await status(null);
}

chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if (sender.id !== chrome.runtime.id || !ui.includes(sender.url?.split(/[?#]/)[0]) || sender.tab?.incognito) return false;
  enqueue(async()=>{
    try { reply({ok:true, data:await perform(msg,sender)}); }
    catch (error) {
      if (/full/.test(error.message)) await stop();
      reply({ok:false, error:error.message});
    }
  });
  return true;
});

function signal(msg) {
  enqueue(async()=>{
    try { await perform(msg); }
    catch { await stop(); }
  });
}

chrome.runtime.onConnect.addListener(port=>{
  if (port.name==='toolbar' && port.sender?.url===ui[0])
    port.onDisconnect.addListener(()=>signal({op:'pulse'}));
});
chrome.tabs.onActivated.addListener(({tabId})=>signal({op:'pulse',id:tabId}));
chrome.tabs.onRemoved.addListener(id=>signal({op:'revoke',id}));
chrome.tabs.onReplaced.addListener((_,id)=>signal({op:'revoke',id}));
chrome.tabs.onUpdated.addListener((id,change)=>{
  if (change.status==='loading' || Object.hasOwn(change,'url') || change.discarded)
    signal({op:'revoke',id});
});
chrome.windows.onFocusChanged.addListener(id=>signal({op:'pulse',blur:id===chrome.windows.WINDOW_ID_NONE}));
chrome.idle.onStateChanged.addListener(value=>signal({op:'pulse',blur:value!=='active'}));
chrome.alarms.onAlarm.addListener(a=>{if(a.name===alarm)signal({op:'pulse'});});
chrome.runtime.onStartup.addListener(()=>enqueue(stop));
chrome.runtime.onInstalled.addListener(()=>enqueue(stop));
