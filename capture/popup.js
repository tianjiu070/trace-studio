import {eligible, fingerprint, archive, MAX_BYTES} from './model.js';
import {request, editKey, saveFile} from './client.js';

const el = id => document.getElementById(id);
const show = (id, visible) => { el(id).hidden = !visible; };
let page, current, session, busy = false;
const challenge = crypto.randomUUID();
const toolbar = chrome.runtime.connect({name:'toolbar'});
window.addEventListener('error',()=>tell('Reopen the extension to refresh this page.',true));

function tell(text, error=false) {
  el('notice').textContent = text;
  el('notice').classList.toggle('error',error);
}

async function refresh() {
  const state = await request('read');
  session = state.session;
  current = state.projects.find(p=>p.id===state.selected);
  const [tab] = await chrome.tabs.query({active:true,currentWindow:true});
  const safe = eligible(tab);
  page = {id:tab?.id, challenge, proof:await fingerprint(tab,challenge)};
  const granted = safe && session?.grants[page.id];
  const live = granted && session?.focus?.id===page.id && !session.paused;
  el('status').textContent = !session ? 'Off' : session.paused ? 'Paused' : live ? '● Recording' : 'Waiting';
  el('status').classList.toggle('active',!!live);
  el('host').textContent = safe ? new URL(safe).hostname : 'Unavailable';
  el('scope').textContent = !safe ? 'Open the extension on a regular, non-sensitive web page.' :
    !current ? 'Create or import a project before recording.' :
    session?.paused ? 'Recording is paused. No time is counted.' :
    granted && !live ? 'Page '+granted+' approved. Return to the page to count active time.' :
    live ? 'Page '+granted+' is approved. Navigation or reload ends permission.' :
    'Allow only this tab until navigation, reload or End. Other pages need separate approval.';
  const select = el('projects');
  select.replaceChildren(...state.projects.map(p=>new Option(p.name,p.id,false,p===current)));
  select.disabled = !!session;
  show('projects',current);
  show('create',!current);
  show('new',current && !session);
  show('start',current && !session && safe);
  show('allow',session && !session.paused && !granted && safe);
  show('pause',session && !session.paused);
  show('resume',session?.paused);
  show('end',session);
  show('markers',granted && !session.paused);
  show('confirm',false);
  el('count').textContent = current ? current.events.length+' events' : 'No project';
  el('open').disabled = el('export').disabled = !current;
  el('import').disabled = !!session;
  show('clear',current && !session);
}

async function run(fn, message='') {
  if (busy) return;
  busy=true;
  try {
    tell('');
    await fn();
    await refresh();
    tell(message);
  } catch (error) {
    await refresh().catch(()=>{});
    tell(error.message,true);
  } finally { busy=false; }
}

el('new').onclick = ()=>{el('create').hidden=!el('create').hidden;el('name').focus();};
el('create').onsubmit = e=>{
  e.preventDefault();
  run(async()=>{await request('create',{name:el('name').value});el('name').value='';});
};
el('projects').onchange = e=>run(()=>request('select',{pid:e.target.value}));
for (const op of ['start','allow','pause','resume','end'])
  el(op).onclick = ()=>run(()=>request(op,{...page,pid:current.id,popupFocused:document.hasFocus()}));
for (const [op,title] of Object.entries({save:'Reference',point:'Turning point',deliver:'Outcome'})) {
  el(op).onclick = ()=>run(async()=>{
    await request(op,{...page,pid:current.id,popupFocused:document.hasFocus(),label:el('label').value.trim() || title+' '+(current.events.length+1)});
    el('label').value='';
  },title+' saved.');
}
el('open').onclick=()=>chrome.tabs.create({url:chrome.runtime.getURL('capture/studio.html')+'?project='+current.id});
el('demo').onclick=()=>chrome.tabs.create({url:chrome.runtime.getURL('capture/studio.html')+'?sample=1'+(current?'&project='+current.id:'')});
el('data').onclick=()=>{
  el('tools').hidden=!el('tools').hidden;
  el('data').setAttribute('aria-expanded',String(!el('tools').hidden));
};
el('export').onclick=()=>run(async()=>{
  await request('pulse');
  const p = (await request('read')).projects.find(v=>v.id===current.id);
  saveFile('trace-capture.json',archive(p));
});
el('import').onclick=()=>el('file').click();
el('file').onchange=()=>run(async()=>{
  const [file] = el('file').files;
  el('file').value='';
  if (!file) return;
  if (file.size>MAX_BYTES) throw new Error('File too large.');
  await request('import',{text:await file.text()});
},'Imported as a separate project.');
el('clear').onclick=()=>show('confirm',true);
el('cancel').onclick=()=>show('confirm',false);
el('remove').onclick=()=>run(async()=>{
  await request('clear',{pid:current.id});
  localStorage.removeItem(editKey(current.id));
},'Project cleared.');
run(async()=>{});
