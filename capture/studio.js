// Loaded *only* by the extension entry. Reuse the shipped studio's classic-script
// hooks and state; the published HTML, studio bundle and styles stay byte-identical.
import {mapTrace,deviceTrace} from './model.js';
import {request,saveFile,editKey} from './client.js';

// Cancel the hidden demo's startup frame before installing the live model.
cancelAnimationFrame(linkFrame);
resizeObserver?.disconnect();
const base = {render,overview,atlasGeometry,atlasMaterial,recallReference,sourceVisual,
  sourceLabel,buildTraceTopology,signatureArtwork,work,atlasAssistant};
const originals = new Map();
const versions = new Map();
let session, inMap = false, refreshing = false, again = false;
let active = new URLSearchParams(location.search).get('project');
const editorKeys = ['title','body','stage','from','curated','archived','position'];

// The document base points at the shared assets one level up. Keep every
// hash route inside this trusted extension page, including refresh and back.
collectionSetHash = hash=>{
  if (location.hash===hash) return;
  const url=new URL(location.href);
  url.hash=hash;
  history.pushState(null,'',url);
};

function hydrate(raw) {
  const p = mapTrace(raw);
  originals.set(p.id, structuredClone(p));
  const stored = localStorage.getItem(editKey(p.id));
  versions.set(p.id,stored);
  const edits = JSON.parse(stored) || {};
  p.items = p.items.filter(v=>!edits.removed?.includes(v.id));
  for (const v of p.items) Object.assign(v,edits.overrides?.[v.id]);
  p.items.push(...(edits.manual||[]));
  p.activity = edits.activity || [];
  return p;
}

// Persist differences only, so new dwell/visit counts can flow through edited records.
save = function () {
  const p = project(), original = originals.get(p.id);
  if (!original) return false;
  try {
    if (versions.get(p.id)!==localStorage.getItem(editKey(p.id))) {
      notify('Another studio changed this project. Refresh before editing.');
      return false;
    }
    const removed = [], overrides = {}, manual = p.items.filter(v=>!v.capture);
    for (const item of original.items) {
      const v = p.items.find(x=>x.id===item.id);
      if (!v) { removed.push(item.id); continue; }
      const changes = {};
      for (const key of editorKeys) if (JSON.stringify(v[key])!==JSON.stringify(item[key])) changes[key]=v[key]??null;
      if (Object.keys(changes).length) overrides[v.id] = changes;
    }
    const data = JSON.stringify({overrides,removed,manual,activity:p.activity});
    localStorage.setItem(editKey(p.id),data);
    versions.set(p.id,data);
    localSaved = true;
    return true;
  } catch {
    localSaved = false;
    notify('Storage full. This edit is only in memory.');
    return false;
  }
};

function setStatus() {
  const button = $('.tracking-toggle');
  if (!button) return;
  const here = session?.pid === db.project;
  state.recording = !!here && !session.paused;
  const label = !session ? 'Local · Off' : !here ? 'Other project' : session.paused ? 'Local · Paused' :
    session.focus ? 'Recording' : 'Local · Waiting';
  button.innerHTML = icon(state.recording?'pause':'play')+label;
  button.classList.toggle('is-on',state.recording);
  button.classList.toggle('is-off',!state.recording);
  button.title = 'Local capture controls and device export';
  button.removeAttribute('aria-pressed');
  button.setAttribute('aria-haspopup','dialog');
}

async function refresh(force=false) {
  if (refreshing) { again = true; return; }
  refreshing = true;
  try {
    const data = await request('read');
    session = data.session;
    if (!data.projects.length) {
      state.newProject=false;
      state.form=null;
      active=null;
      $('#summary').textContent='';
      $('#session-actions').replaceChildren();
      originals.clear();
      versions.clear();
      thoughtState.metadata.clear();
      traceGraphCache=null;
      db = {projects:[],templates:[]};
      undoDb=null;
      $('#review').close();
      $('#app').innerHTML='<div class="help-panel"><h2>No local project.</h2><p>Open the extension to create or import a project.</p></div>';
      $('#app').hidden=false;
      return;
    }
    const exists = data.projects.some(p=>p.id===active);
    if (!force && exists && (state.screen==='work' || state.newProject || !localSaved)) {
      setStatus();
      return;
    }
    if (!exists) {
      active=data.selected;
      state.form=null;
      state.item=null;
      state.screen='overview';
      state.merged=false;
      inMap=false;
      $('#review').close();
    }
    originals.clear();
    versions.clear();
    db={project:active,projects:data.projects.map(hydrate),templates:[],plain:false,reduced:false};
    undoDb=null;
    traceGraphCache=null;
    state.previewProjectId=active;
    if (force) collectionInitRoute();
    render();
    $('#app').hidden=false;
  } catch (e) { notify(e.message); }
  finally { refreshing=false; if (again) { again=false; refresh(); } }
}

// Replaying an archive should give the same geometry, even in a new local project.
seed = function () {
  const p=project();
  const facts=p.items.map(v=>[v.id,v.kind,v.stage,v.from||'',v.weight||1]).concat((p.transitions||[]).map(e=>[e.from,e.to,e.count]));
  return [...JSON.stringify(facts)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,17)%997;
};

// Apply measured weights to the real pins, strands, and folded mark. Auxiliary
// filaments keep the original aesthetic and never enter the device evidence graph.
buildTraceTopology = function (items, position, salt) {
  const graph=base.buildTraceTopology(items,position,salt);
  const weights=new Map(items.map(v=>[v.id,v.weight||1]));
  for (const n of graph.vertices) if (n.record) n.radius=0.7*(weights.get(n.record)||1);
  for (const e of graph.edges) {
    const a=graph.vertices[e.a], b=graph.vertices[e.b];
    const factor=1+((weights.get(a.owner)||1)+(weights.get(b.owner)||1)-2)*.07;
    e.width*=factor;
    e.opacity=Math.min(.8,e.opacity*factor);
  }
  return graph;
};

signatureArtwork = function () {
  // Same projection and Béziers as the original signature. Make measured anchor radii visible.
  const t=document.createElement('template');
  t.innerHTML=base.signatureArtwork();
  const records=[0,1,2,3].flatMap(i=>stageItems(i));
  t.content.querySelectorAll('circle[r="1.55"]').forEach((node,i)=>{
    node.setAttribute('r',String(1.55+((records[i]?.weight||1)-1)*.4));
  });
  return t.innerHTML;
};

sourceLabel = v=>v.capture ? 'Page '+v.page : base.sourceLabel(v);
recallReference = v=>{
  if (v.capture) return {record:v,relation:'original'};
  const result=base.recallReference(v);
  return result.relation==='example' ? {record:v,relation:'original'} : result;
};
sourceVisual = (v,ctx)=>v.capture && v.kind==='web'
  ? '<div class="source-note-preview"><span>APPROVED PAGE '+v.page+'</span><p>'+esc(v.body)+'</p></div>'
  : base.sourceVisual(v,ctx);

atlasMaterial = function (v) {
  if (!v?.capture) return base.atlasMaterial(v);
  const original=originals.get(db.project).items.find(x=>x.id===v.id);
  const detail = base.atlasMaterial(v.kind==='web'?{...v,kind:'note'}:v);
  return '<div class="capture-reason">LOCAL RECORD · '+esc(original.body)+'<br>Weight '+v.weight+' / 6 · Stage editable. Delete hides this record from the canvas. Clear the project to erase the event log.</div>'+detail;
};
atlasAssistant = ()=>base.atlasAssistant().replace('AI WORKSPACE / LOCAL PREVIEW','LOCAL RULES');
work = ()=>base.work().replace('AI notes','Local rules');

atlasGeometry = function (items,global,manual) {
  const g=base.atlasGeometry(items,global,manual);
  if (!global) return g;
  const byId = new Map(g.nodes.map(n=>[n.v.id,n]));
  g.edges=g.edges.filter(e=>e.explicit);
  for (const {from,to} of project().transitions) {
    const a=byId.get(from), b=byId.get(to);
    if (a && b) g.edges.push({a,b,explicit:false});
  }
  return g;
};
overview = function () {
  if (!inMap) return base.overview();
  return '<section class="capture-map"><header><button class="subtle-button" data-live-map>← Four layers</button><strong>Trace Map</strong><small>Solid · linked records &nbsp; Dotted · approved sequence or comparison candidate</small></header>'+atlasCanvas(project().items,true)+'</section>';
};
render = function () {
  if (!db.projects.length) return;
  base.render();
  const rail=$('.project-wheel');
  if (rail && db.projects.length!==5) {
    const center=db.projects.findIndex(p=>p.id===db.project);
    for (const [i,button] of [...rail.querySelectorAll('[data-project]')].entries()) {
      button.style.setProperty('--offset-y',(i-center)*48+'px');
    }
  }
  const count=$('.scene-count');
  if (count) count.innerHTML=count.innerHTML.replace('1 turning points','1 turning point').replace(' 1 traces',' 1 trace');
  setStatus();
  $('.scene-tools')?.insertAdjacentHTML('afterbegin','<button class="subtle-button" data-live-map>Trace Map</button>');
  for (const pin of document.querySelectorAll('[data-pin]')) {
    const v=project().items.find(x=>x.id===pin.dataset.pin);
    if (v?.weight) $('.node-shape',pin).style.scale=String(1+(v.weight-1)*.12);
  }
  const key=$('#trace-key');
  if (key) {
    $('.key-web',key).nextElementSibling.querySelector('small').textContent='Approved pages use local aliases.';
    $('p',key).textContent='Larger marks reflect returns, active time or manual markers. Dark paths link records. Fine filaments are decorative. See Trace Map for browsing order.';
  }
  if (active!==db.project) {
    active=db.project;
    const url=new URL(location.href);
    url.searchParams.set('project',active);
    history.replaceState(null,'',url);
  }
};

function review() {
  const p=project(), here=session?.pid===p.id;
  $('#summary').textContent=p.name+' · '+p.items.length+' records · '+p.transitions.reduce((n,e)=>n+(e.type==='sequence'?e.count:0),0)+' approved page changes.';
  const actions=$('#session-actions');
  actions.replaceChildren();
  if (here) for (const op of [session.paused?'resume':'pause','end']) {
    const button=document.createElement('button');
    button.className='secondary';
    button.textContent=op==='resume'?'Resume':op==='pause'?'Pause':'End';
    button.onclick=async()=>{
      try { await request(op,{pid:p.id}); $('#review').close(); await refresh(); }
      catch (e) { notify(e.message); }
    };
    actions.append(button);
  }
  $('#review').showModal();
}

window.addEventListener('click',e=>{
  if (e.target.closest('[data-action="record"]')) {
    e.stopImmediatePropagation();
    review();
  } else if (e.target.closest('[data-live-map]')) {
    e.stopImmediatePropagation();
    inMap=!inMap;
    state.merged=false;
    Object.assign(atlasState,{zoom:1,panX:0,panY:0,arrange:false});
    render();
  } else if (e.target.closest('[data-atlas-node],[data-project],[data-stage],.tabs button')) {
    inMap=false;
    if (e.target.closest('[data-project]')) {
      undoDb=null;
      state.item=null;
      state.newProject=false;
    }
  }
},true);

window.addEventListener('submit',async e=>{
  const form=e.target;
  if (form.id==='project-form') {
    e.preventDefault(); e.stopImmediatePropagation();
    try {
      active=(await request('create',{name:new FormData(form).get('name')})).selected;
      state.newProject=false;
      state.merged=inMap=false;
      collectionSetHash('#/overview');
      await refresh(true);
      const url=new URL(location.href);
      url.searchParams.set('project',active);
      history.replaceState(null,'',url);
    } catch(error) { notify(error.message); }
  } else if (form.id==='atlas-edit-form') {
    const v=project().items.find(x=>x.id===form.dataset.id);
    if (!v?.capture) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const f=new FormData(form), title=String(f.get('title')).trim();
    const from=project().items.find(x=>x.id===f.get('from'));
    if (!title || (from && !atlasCanLink(v,from))) return;
    mutate(()=>{
      Object.assign(v,{title,body:String(f.get('body')),stage:Number(f.get('stage')),from:from?.id});
      state.stage=v.stage;
      atlasLog('Reviewed a local record',[v.id]);
    },'Review saved.');
  }
},true);
$('#device').onclick=()=>saveFile('trace-device.json',deviceTrace(project(),strataPosition));
$('#update').onclick=()=>{ $('#review').close(); refresh(true); };
chrome.storage.onChanged.addListener(changes=>{
  if (changes.projects || changes.session) refresh();
});
window.addEventListener('storage',e=>{if(e.key===editKey(active))refresh();});
state.recording=false;
state.item=null;
await refresh(true);
