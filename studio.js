const $ = (s, root = document) => root.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons = {
 plus:'M12 5v14M5 12h14',chevron:'m9 5 7 7-7 7',back:'m12 19-7-7 7-7M5 12h14',layers:'m12 3 10 6-10 6L2 9l10-6ZM2 15l10 6 10-6M2 12l10 6 10-6',
 flow:'M4 4h6v6H4zM14 14h6v6h-6zM7 10v7h7M10 7h7v7',story:'M4 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-2H4V4ZM13 7a3 3 0 0 1 3-3h5v15h-5a4 4 0 0 0-3 2',
 image:'M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM3 16l5-5 5 5 3-3 5 5M8 7h.01',
 web:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3a17 17 0 0 0 0 18 17 17 0 0 0 0-18Z',note:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6ZM14 2v6h6M8 13h8M8 17h5',
 decision:'m12 3 3 6 6 3-6 3-3 6-3-6-6-3 6-3 3-6Z',spark:'m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3ZM20 2v4M18 4h4',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',external:'M14 3h7v7m0-7L10 14M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5',
 reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',pause:'M8 5v14M16 5v14',play:'m8 4 12 8-12 8V4Z',check:'m5 12 4 4L19 6',close:'m6 6 12 12M6 18 18 6',
 settings:'M4 7h16M4 17h16M8 4v6M16 14v6',help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.1 9a3 3 0 0 1 5.8 1c0 2-3 2-3 4M12 17h.01',
 drag:'M12 3v18M3 12h18M8 7l4-4 4 4M8 17l4 4 4-4M7 8l-4 4 4 4M17 8l4 4-4 4',menu:'M4 6h16M4 12h16M4 18h16',folder:'M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z'
};
const icon = n => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[n] || icons.note}"/></svg>`;
const stages = [
 {name:'Discover',verb:'Gather & notice',color:'#8280b1',goal:'Find the question worth exploring.'},
 {name:'Define',verb:'Frame & decide',color:'#6e9993',goal:'Turn references into a clear direction.'},
 {name:'Develop',verb:'Make & refine',color:'#b99170',goal:'Try, compare, and keep what matters.'},
 {name:'Deliver',verb:'Resolve & share',color:'#818baf',goal:'Connect the outcome to its origins.'}
];
const seedItems = [
 {id:'a1',stage:0,kind:'note',title:'What should calm feel like?',body:'Create an identity for a small independent creative practice.\n\nThe identity should feel thoughtful, open, and quietly distinctive. Explore how a simple visual system can hold many different ideas.\n\nDeliverables: a flexible mark, a small type system, and a digital application.',time:'09:12'},
 {id:'a2',stage:0,kind:'web',title:'Connected research, in one place',url:'https://www.kosmik.app/tutorials',body:'Reference: Kosmik’s workflow brings browsing, captured material, and source backlinks into a canvas.\n\nWhat I am taking forward: keep the original source attached when a reference becomes part of a new idea.',time:'09:28'},
 {id:'a3',stage:0,kind:'image',title:'Branching, without the noise',src:'flow-study.png',body:'A material study from the TRACE project. Looking at how a fine line branches, overlaps, and gradually finds a direction.',time:'09:42'},
 {id:'a4',stage:0,kind:'decision',title:'Borrow the behavior, not the shape',body:'Use branching and reconnection as a rule for the system. Keep the literal biological form out of the identity.',time:'10:08'},
 {id:'b1',stage:1,kind:'note',title:'Three rules for the identity',body:'01. Give every element a reason to exist.\n02. Leave room around the important things.\n03. Let connections carry the expression.',time:'10:30'},
 {id:'b2',stage:1,kind:'web',title:'A system that gets out of the way',url:'https://linear.app/docs/projects',body:'Reference: Linear’s projects keep related work, resources, and project details together.\n\nWhat I am taking forward: a stable workspace around content that changes.',time:'10:44'},
 {id:'b3',stage:1,kind:'decision',title:'Keep one quiet visual gesture',body:'Let a single branching line carry the identity. Use a consistent type family and keep texture secondary.',from:'a4',time:'11:06'},
 {id:'c1',stage:2,kind:'image',title:'Soft paths · study 03',src:'flow-study.png',body:'Testing whether the branching gesture stays readable at a smaller scale. The fine-grain texture is a reference, not the final mark.',time:'13:20'},
 {id:'c2',stage:2,kind:'note',title:'Version 03 · refinements',body:'Open the spacing at the centre.\nSimplify the small branches.\nCompare the result at 24, 48, and 96 px.\n\nThe gesture should remain visible without the texture.',time:'14:05'},
 {id:'c3',stage:2,kind:'decision',title:'Keep the curve. Remove the texture.',body:'The silhouette holds the idea on its own. Remove the surface texture and preserve the curve that connects back to the first material study.',from:'a3',time:'14:36'},
 {id:'d1',stage:3,kind:'note',title:'Final handoff',body:'Include the mark, spacing rules, a type scale, and two application examples.\n\nAttach the reference list and the decisions that shaped the work. Keep the unused studies in the project archive.',time:'16:10'},
 {id:'d2',stage:3,kind:'decision',title:'One consistent visual language',body:'The final system carries forward the branching gesture, the open spacing, and the decision to keep every surface quiet.',from:'c3',time:'16:42'}
];
const defaults = {projects:[
 {id:'serein',name:'Serein',type:'Brand identity',items:seedItems},
 {id:'fieldwork',name:'Fieldwork',type:'Editorial exploration',items:seedItems.filter((_,i)=>i%2===0).map((v,i)=>({...v,id:'f'+i,title:['An editorial point of view','Visual rhythm study','Structure before styling','One idea per spread','A generous reading pace','Publication notes'][i],from:undefined}))},
 {id:'luma-objects',name:'Luma Objects',type:'Product design',items:[
  {id:'l1',stage:0,kind:'note',title:'A lamp that follows the day',body:'Explore a small reading light that changes its character with the room. Keep the object quiet in the morning and warmer after dusk.',time:'09:06'},
  {id:'l2',stage:0,kind:'web',title:'Light as a material',url:'https://www.moma.org/collection/',body:'Research note: look at how light, surface, and shadow communicate the use of an object before its controls are visible.',time:'09:24'},
  {id:'l3',stage:1,kind:'decision',title:'Let the shade do the work',body:'Keep the control simple. A turning ceramic shade should direct the light and make the interaction visible.',from:'l1',time:'10:18'},
  {id:'l4',stage:2,kind:'image',title:'Porcelain surface study',src:'flow-study.png',body:'A soft material reference for the shade. Test the edge in daylight and under warm indoor light.',time:'13:10'},
  {id:'l5',stage:3,kind:'note',title:'Prototype handoff',body:'Deliver the shade profile, the turning range, and a finish sample. Keep the material study attached to the final decision.',from:'l3',time:'16:12'}
 ]},
 {id:'open-signal',name:'Open Signal',type:'Digital experience',items:[
  {id:'o1',stage:0,kind:'note',title:'Make a complex service feel legible',body:'The first task is not to simplify every choice. It is to help people understand what happens next.',time:'08:52'},
  {id:'o2',stage:0,kind:'web',title:'A clear path through dense information',url:'https://design-system.service.gov.uk/',body:'Reference: hierarchy and plain language can reduce uncertainty without hiding important detail.',time:'09:17'},
  {id:'o3',stage:1,kind:'decision',title:'Show progress before asking for detail',body:'Move the status and next step into the page itself. Keep secondary explanation available on demand.',from:'o1',time:'10:26'},
  {id:'o4',stage:2,kind:'image',title:'Progressive disclosure study',src:'flow-study.png',body:'Compare a single long form with staged questions. Observe where context needs to travel between steps.',time:'13:34'},
  {id:'o5',stage:3,kind:'note',title:'Release checklist',body:'Check the empty, in-progress, and completed states. Confirm the next action stays clear at laptop and tablet widths.',from:'o3',time:'16:25'}
 ]},
 {id:'afterimage',name:'Afterimage',type:'Campaign identity',items:[
  {id:'a5-1',stage:0,kind:'note',title:'A poster that feels like an echo',body:'Build a visual language around something seen once and remembered differently. Let the image hold both clarity and residue.',time:'09:11'},
  {id:'a5-2',stage:0,kind:'image',title:'Soft motion reference',src:'flow-study.png',body:'A study in how a repeated shape can leave a quiet afterimage without becoming a literal blur.',time:'09:38'},
  {id:'a5-3',stage:1,kind:'decision',title:'Repeat the gesture, vary the interval',body:'The signature is a small, repeated arc. Change its spacing to show time passing.',from:'a5-1',time:'10:41'},
  {id:'a5-4',stage:2,kind:'web',title:'A rhythm made from still images',url:'https://www.are.na/',body:'Reference note: collect adjacent fragments and let the sequence create a larger reading.',time:'14:08'},
  {id:'a5-5',stage:3,kind:'decision',title:'One gesture carries the whole set',body:'Keep the arc consistent across poster, social crop, and motion title. The spacing changes; the authorship mark stays.',from:'a5-3',time:'16:48'}
 ]}
],project:'fieldwork',plain:false,reduced:false,templates:[]};
let db;try{db=JSON.parse(localStorage.getItem('trace-studio-v1'))||structuredClone(defaults);if(!Array.isArray(db.projects)||!db.projects.length)throw Error();}catch{db=structuredClone(defaults);}
let state={screen:'overview',stage:0,item:'a1',merged:false,form:null,assistant:true,newProject:false,mobile:false,audience:'Personal',recording:true,previewProjectId:null};
let undoDb=null,noticeTimer,linkFrame,linksUntil=0,localSaved=true,focusToken=0;
const rotations={};
const project=()=>db.projects.find(p=>p.id===db.project)||db.projects[0];
const currentItem=()=>project().items.find(v=>v.id===state.item)||project().items.find(v=>v.stage===state.stage);
function save(){try{localStorage.setItem('trace-studio-v1',JSON.stringify(db));localSaved=true;return true;}catch{localSaved=false;notify('Browser storage is full. This change remains in this session.');return false;}}
function notify(text,undo=false){const n=$('#notice');n.innerHTML=esc(text)+(undo?'<button data-action="undo">Undo</button>':'');n.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.classList.remove('show'),4500);}
function mutate(fn,message){undoDb=structuredClone(db);fn();const stored=save();render();if(stored&&message)notify(message,true);}
const time=()=>new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
const uid=()=>crypto.randomUUID();
const stageItems=s=>project().items.filter(v=>v.stage===s);
const btn=(action,label,ic,cls='secondary',extra='')=>`<button class="${cls}" data-action="${action}" ${extra}>${ic?icon(ic):''}${label}</button>`;
function seed(){return [...project().id+project().items.map(v=>v.id+v.stage+v.kind).join('')].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,17)%997;}
function organicPath(r,phase,cx=170,cy=131,stretch=1){let d='';for(let j=0;j<=100;j++){const t=j*Math.PI/50,rr=r*(1+.105*Math.sin(t*3+phase)+.065*Math.cos(t*5-phase)+.035*Math.sin(t*7+phase));d+=(j?'L':'M')+(cx+Math.cos(t)*rr*stretch).toFixed(2)+' '+(cy+Math.sin(t)*rr*.79).toFixed(2);}return d+'Z';}
function network(s,signature=false){const n=stageItems(s).length,phase=seed()/90+s*.6;if(signature?!project().items.length:!n)return `<svg class="network" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 240"><circle cx="170" cy="131" r="3" fill="none" stroke="#c1c3d2"/></svg>`;let paths='';for(let k=0;k<(signature?Math.min(24,project().items.length+6):Math.min(12,n+4));k++){const r=signature?26+k*5.6:25+k*7.6;paths+=`<path d="${organicPath(r,phase,signature?165:170,signature?160:131,signature?1:1.26)}" fill="none" stroke="${signature?'#646589':stages[s].color}" stroke-width="${k%4===0?1.2:.65}" opacity="${signature?.54:.38}"/>`;}
 if(!signature){paths+=`<path d="M51 166C91 176 118 103 161 124S236 176 283 95M109 94C150 72 184 182 260 163" fill="none" stroke="${stages[s].color}" stroke-width="1.2" opacity=".48"/>`;}else{project().items.forEach((v,i)=>{const t=i*2.399,r=40+(i%8)*12;paths+=`<circle cx="${165+Math.cos(t)*r}" cy="${160+Math.sin(t)*r*.79}" r="${v.kind==='decision'?3.5:1.8}" fill="${stages[v.stage].color}"/>`;});}
return `<svg ${signature?'xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Personal process imprint"':'class="network" aria-hidden="true"'} viewBox="0 0 ${signature?'330 330':'340 240'}">${signature?'<rect width="330" height="330" fill="white"/>':''}${paths}</svg>`;}
function projectWheel(){
 const activeIndex=Math.max(0,db.projects.findIndex(v=>v.id===project().id)),previewId=state.previewProjectId||project().id;
 const previewIndex=Math.max(0,db.projects.findIndex(v=>v.id===previewId));
 return `<aside class="project-rail" aria-label="Project list">
  <div class="wheel-heading"><span class="wheel-title">PROJECT</span><button class="project-add-icon" data-action="new-project" aria-label="New project" title="New project">${icon('plus')}</button></div>
  <div class="project-wheel ${state.projectWheelOpen?'is-open':''}" id="project-wheel" tabindex="0" role="group" aria-label="Project list. Hover or scroll to preview; click to lock a project.">
   ${db.projects.map((p,i)=>{const distance=Math.abs(i-previewIndex),offset=(i-2)*48;return `<button class="project-wheel-item ${i===activeIndex?'is-current':''} ${i===previewIndex?'is-preview':''}" data-project="${esc(p.id)}" data-project-index="${i}" aria-current="${i===activeIndex?'true':'false'}" aria-label="${i===activeIndex?'Locked project':'Preview'} ${i+1}, ${esc(p.name)}. Click to open." style="--offset-y:${offset}px;--offset-x:${Math.sign(i-activeIndex)*2}px;--item-scale:${Math.max(.84,1-distance*.045)};--item-opacity:${Math.max(.28,.88-distance*.15)};--item-blur:${Math.min(1.1,distance*.18).toFixed(1)}px"><span class="wheel-index">0${i+1}</span><span class="wheel-name">${esc(p.name)}</span><span class="wheel-state">${i===activeIndex?'<i aria-hidden="true"></i> LOCKED':''}</span></button>`;}).join('')}
  </div>
  ${state.newProject?'<form id="project-form" class="wheel-project-form"><input name="name" aria-label="Project name" placeholder="Project name" maxlength="60" required autofocus><div class="wheel-form-actions"><button type="button" class="form-cancel" data-action="cancel-new-project">Cancel</button><button class="primary">Create</button></div></form>':''}
  ${db.templates.length?`<details class="wheel-templates"><summary>Saved workflows <span>${db.templates.length}</span></summary>${db.templates.map(t=>`<button class="template-item" data-template="${esc(t.id)}">${icon('flow')}<span>${esc(t.name)}</span></button>`).join('')}</details>`:''}
 </aside>`;
}

function sourceLabel(v){if(v.kind==='web'){try{return new URL(v.url).hostname;}catch{return'Saved website';}}return v.kind==='image'?'Project image':'Project note';}
function documentView(v){if(!v)return `<div class="doc"><div class="tag">${stages[state.stage].name}</div><h2>A little room to begin.</h2><p>Add a thought, a website, or an image. Everything stays in this project.</p>${btn('add-note','Write the first note','plus','primary')}</div>`;return `<div class="browser-bar">${icon(v.kind)}<span>${esc(sourceLabel(v))}</span>${v.url?`<a style="margin-left:auto" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open original website">${icon('external')}</a>`:''}</div><article class="doc"><div class="tag">${v.kind==='decision'?'Turning point':v.kind==='web'?'Saved reference · Source summary':v.kind==='image'?'Visual reference':'Working note'} · ${v.time}</div><h2>${esc(v.title)}</h2>${v.kind==='image'?`<img src="${esc(v.src)}" alt="${esc(v.title)}"><p class="caption">${esc(v.body)}</p>`:v.kind==='web'?`<p>${esc(v.body).replace(/\n/g,'<br>')}</p><div class="reading-card"><h3>What this brings to the project</h3><p>Your reference and its source stay connected as the idea moves through the four stages.</p></div><a class="secondary" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">${icon('external')}Visit original source</a>`:`<textarea class="note-editor" id="note-body" aria-label="Note content">${esc(v.body)}</textarea><div class="note-footer"><small>Saved in ${stages[v.stage].name}</small>${btn('save-note','Save note','check','primary')}</div>`}</article>`;}
function addForm(){const kind=state.form;return `<form id="material-form" class="add-form"><h2>${kind==='decision'?'Capture a turning point':kind==='web'?'Save a website':kind==='image'?'Keep a visual reference':'A thought worth keeping'}</h2><small>Saved to ${esc(project().name)} / ${stages[state.stage].name}</small><label><span class="field-label">${kind==='decision'?'What changed?':'Title'}</span><input name="title" type="text" maxlength="150" required placeholder="${kind==='decision'?'We chose this direction because…':'Give this trace a name'}"></label>${kind==='web'?'<label><span class="field-label">Website URL</span><input type="url" name="url" required placeholder="https://…"></label>':''}${kind==='image'?'<label><span class="field-label">Image · PNG, JPG, WebP or GIF · up to 2 MB</span><input type="file" name="image" accept="image/png,image/jpeg,image/webp,image/gif" required></label>':''}<label><span class="field-label">${kind==='decision'?'Why does it matter?':'Your note'}</span><textarea class="form-field" name="body" placeholder="What are you taking forward?"></textarea></label>${kind==='decision'&&currentItem()?`<small>Connected to “${esc(currentItem().title)}”</small>`:''}<div class="form-actions"><button class="primary" type="submit">${icon('plus')}Save to ${stages[state.stage].name}</button>${btn('cancel-add','Cancel',null)}</div></form>`;}
function settings(){return `<div class="help-panel"><h2>Make a little room for yourself.</h2><div class="setting-row"><div><h3>Paper surfaces</h3><p>Switch between soft translucent layers and opaque paper.</p></div><button class="switch ${db.plain?'on':''}" data-action="plain" role="switch" aria-checked="${db.plain}" aria-label="Paper surfaces"></button></div><div class="setting-row"><div><h3>Reduce motion</h3><p>Use direct transitions when moving between canvases.</p></div><button class="switch ${db.reduced?'on':''}" data-action="reduce" role="switch" aria-checked="${db.reduced}" aria-label="Reduce motion"></button></div><div class="setting-row"><div><h3>Local workspace</h3><p>Projects, notes, and imported images stay in this browser. This preview does not monitor other apps.</p></div>${btn('export-project','Export project','download','secondary')}</div></div>`;}
function help(){return `<div class="help-panel"><h2>From a small thought to a complete trace.</h2><p>This is an interactive study of TRACE. The two starting projects contain sample records. You can add your own material and keep working locally.</p>${[['01','Explore','Drag the empty space around the four canvases. Click a canvas to enter a design stage.'],['02','Work','Websites, images, notes, and decisions live in that stage’s Materials list. The middle of the workspace opens the selected material.'],['03','Connect','Mark a decision or change a trace’s stage in the assistant panel. Return to the layers to see the process change.'],['04','Compose','Compose a signature, inspect the workflow, or revisit the project as a short story. Exports create real files.']].map(v=>`<section class="chapter"><span class="chapter-number">${v[0]}</span><div><h3>${v[1]}</h3><p>${v[2]}</p></div></section>`).join('')}${btn('overview','Back to the canvases','layers','primary')}</div>`;}
let projectWheelLocked=false;
function previewProject(idOrStep){if(!db.projects.length)return;let index=db.projects.findIndex(v=>v.id===(state.previewProjectId||db.project));if(typeof idOrStep==='number')index=(index+idOrStep+db.projects.length)%db.projects.length;else index=db.projects.findIndex(v=>v.id===idOrStep);state.previewProjectId=db.projects[Math.max(0,index)].id;updateProjectPreview();}
function updateProjectPreview(){const rail=$('.project-rail');if(!rail)return;const index=db.projects.findIndex(v=>v.id===(state.previewProjectId||db.project)),locked=db.projects.findIndex(v=>v.id===db.project);rail.querySelectorAll('.project-wheel-item').forEach((el,i)=>{const distance=Math.abs(i-index);el.classList.toggle('is-preview',i===index);el.style.setProperty('--item-opacity',String(Math.max(.28,.88-distance*.15)));el.style.setProperty('--item-scale',String(Math.max(.84,1-distance*.045)));el.style.setProperty('--item-blur',`${Math.min(1.1,distance*.18).toFixed(1)}px`);});const label=rail.querySelector('.wheel-focus');if(label)label.innerHTML=index===locked?'<span class="focus-lock">●</span> Locked · hover to preview':`<span class="focus-preview">PREVIEW</span> ${esc(db.projects[index]?.name||'')}`;}
function cycleProject(step){previewProject(step);}
function bindProjectWheel(){const rail=$('.project-rail'),wheel=$('#project-wheel');if(!rail||!wheel)return;let release;rail.addEventListener('pointerover',e=>{const item=e.target.closest('.project-wheel-item');if(item)previewProject(item.dataset.project);});rail.addEventListener('focusin',e=>{const item=e.target.closest('.project-wheel-item');if(item)previewProject(item.dataset.project);});rail.addEventListener('pointerleave',()=>{state.previewProjectId=project().id;updateProjectPreview();});rail.addEventListener('focusout',()=>setTimeout(()=>{if(!rail.contains(document.activeElement)){state.previewProjectId=project().id;updateProjectPreview();}},0));wheel.addEventListener('wheel',e=>{if(db.projects.length<2||projectWheelLocked)return;e.preventDefault();projectWheelLocked=true;previewProject(e.deltaY>0||e.deltaX>0?1:-1);clearTimeout(release);release=setTimeout(()=>{projectWheelLocked=false;},180);},{passive:false});wheel.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowRight'){e.preventDefault();previewProject(1);}if(e.key==='ArrowUp'||e.key==='ArrowLeft'){e.preventDefault();previewProject(-1);}});}
function signatureHeader() {
  const logo = '<svg class="brand-mark" viewBox="0 0 160 100" aria-hidden="true"><path fill-rule="evenodd" d="M17 47C7 40 2 45 2 51c0 8 8 12 16 7 6-4 11-2 14 5 3 8 2 18 9 26 9 11 27 13 39 4 7-5 10-14 19-17 7-2 14 4 22 9 11 7 25 5 32-4 8-10 5-24-6-29-8-4-17 1-25 2-11 1-18-6-20-17C99 20 91 7 76 5 62 2 50 9 45 22c-4 11-5 20-13 24-5 3-10 3-15 1Z M60 25C66 17 80 15 87 21c6 5 4 13-4 16-7 3-15 8-22 4-7-3-7-10-1-16Z M51 53c8-7 20-9 29-5 8 3 12 10 8 17-4 7-17 9-25 14-10 6-20 0-21-10-1-6 3-12 9-16Z"/></svg><span>TRACE</span>';
  const tracking = btn('record',state.recording?'Track on':'Track off',state.recording?'pause':'play','tracking-toggle '+(state.recording?'is-on':'is-off'),'aria-pressed="'+state.recording+'" title="Tracks this local design session. This demo does not capture other apps."');
  return '<header class="topbar" aria-hidden="true"></header><div class="project-header"><div class="brand-lockup"><div class="brand-wordmark">'+logo+'</div>'+tracking+'</div></div>';
}

function render(){const p=project();document.documentElement.classList.toggle('reduce',db.reduced);$('#app').innerHTML=`<div class="app flow-edition variant-restored edition-signature edition-collections screen-${state.screen} ${db.plain?'plain':''}">${projectWheel()}<main class="main">${signatureHeader()}<nav class="tabs" aria-label="Project views">${['overview','workflow','story'].map((s,i)=>btn(s,['Overview','Workflow','Story'][i],['layers','flow','story'][i],'tab '+(state.screen===s||s==='overview'&&state.screen==='work'||s==='workflow'&&state.screen==='workflow-stage'?'selected':''))).join('')}</nav><div class="content">${state.screen==='overview'?overview():state.screen==='workflow-stage'?thoughtChainStage():state.screen==='work'?work():state.screen==='workflow'?workflow():state.screen==='story'?story():state.screen==='settings'?settings():help()}</div></main></div>`;bindScene();bindProjectWheel();bindAtlas();bindThoughtChains();if(state.newProject)requestAnimationFrame(()=>$('#project-form input')?.focus());}
function enterStage(i,id){if(['workflow','workflow-stage'].includes(state.screen)){enterWorkflowStage(i,id);return;}const existing=$(`.plane[data-stage="${i}"]`),token=++focusToken,projectId=project().id;const change=()=>{if(token!==focusToken||projectId!==project().id)return;state.stage=i;state.item=id||stageItems(i)[0]?.id;state.form=null;state.screen='work';state.mobile=false;render();};if(existing&&!db.reduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches){existing.classList.add('is-target');$('.scene').classList.add('is-entering');animateLinks(450);setTimeout(change,420);}else change();}
function backToLayers(){const token=++focusToken,projectId=project().id;const change=()=>{if(token!==focusToken||projectId!==project().id)return;state.screen='overview';state.merged=false;state.form=null;render();$('.world')?.classList.add('arriving');};if($('.work-canvas')&&!db.reduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches){$('.work-canvas').classList.add('is-leaving');setTimeout(change,160);}else change();}
function openItem(id){const v=project().items.find(v=>v.id===id);if(v)enterStage(v.stage,id);}
function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=name;a.style.display='none';document.body.append(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(url);},2000);notify('Export ready.');}
function createProject(name,template){const p={id:uid(),name:name.trim(),type:template?'From a saved workflow':'New exploration',items:template?template.steps.map((v,i)=>({id:uid(),stage:i,kind:'note',title:v.title,body:v.body,time:time()})):[]};db.projects.push(p);db.project=p.id;state.previewProjectId=p.id;state={...state,screen:'overview',merged:false,newProject:false,mobile:false};save();collectionSetHash('#/overview');render();notify('Project created. Start with any canvas.');}
document.addEventListener('click',e=>{const el=e.target.closest('button,[data-project],[data-item],[data-stage],[data-audience],[data-template]');if(!el)return;if(el.dataset.project){db.project=el.dataset.project;state.previewProjectId=el.dataset.project;state.screen='overview';state.merged=false;state.form=null;state.mobile=false;state.projectWheelOpen=false;save();collectionSetHash('#/overview');render();return;}if(el.dataset.item){openItem(el.dataset.item);return;}if(el.dataset.stage!==undefined){enterStage(+el.dataset.stage);return;}if(el.dataset.audience){state.audience=el.dataset.audience;render();return;}if(el.dataset.template){const t=db.templates.find(v=>v.id===el.dataset.template);if(t)createProject(t.name+' · new',t);return;}const a=el.dataset.action;if(!a)return;
 if(['overview','workflow','story','settings','help'].includes(a)){focusToken++;state.screen=a;state.mobile=false;state.form=null;render();return;}
 if(a==='merge'||a==='unmerge'){state.merged=a==='merge';const scene=$('.scene');if(scene){scene.classList.toggle('merged',state.merged);setTimeout(render,db.reduced?0:850);}else render();return;}
 if(a==='back-layers'){backToLayers();return;}if(a==='enter-stage'){enterStage(+el.dataset.stageTarget);return;}
 if(a==='trace-key'){const key=$('#trace-key');if(key){key.hidden=!key.hidden;el.setAttribute('aria-expanded',String(!key.hidden));}return;}
 if(a==='reset-view'){rotations[project().id]={rx:60,rz:-35};setRotation();animateLinks();return;}
 if(a==='toggle-projects'){state.projectWheelOpen=!state.projectWheelOpen;render();return;}if(a==='cancel-new-project'){state.newProject=false;state.projectWheelOpen=false;render();return;}if(a==='wheel-prev'){cycleProject(-1);return;}if(a==='wheel-next'){cycleProject(1);return;}if(a==='new-project'){state.newProject=!state.newProject;state.projectWheelOpen=true;render();return;}if(a==='mobile'){state.mobile=!state.mobile;render();return;}
 if(a==='assistant'){if(!['work','workflow-stage'].includes(state.screen)){state.assistant=true;enterStage(state.stage);}else{state.assistant=!state.assistant;render();}return;}
 if(a==='record'){state.recording=!state.recording;render();notify(state.recording?'Session tracking is on. Manual additions stay in this project.':'Session tracking is off. You can still add material manually.');return;}
 if(a.startsWith('add-')){if(!['work','workflow-stage'].includes(state.screen)){state.stage=0;state.screen='work';}state.form=a.slice(4);render();requestAnimationFrame(()=>$('#material-form input')?.focus());return;}
 if(a==='cancel-add'){state.form=null;render();return;}
 if(a==='save-note'){const v=currentItem(),body=$('#note-body')?.value;if(v&&body!==undefined)mutate(()=>{v.body=body;},'Note saved.');return;}
 if(a==='follow-source'){const id=currentItem()?.from;if(id)openItem(id);return;}
 if(a==='compare'){const v=currentItem();if(!v)return;const other=project().items.find(x=>x.id!==v.id&&['image','web'].includes(x.kind));const comparison={id:uid(),stage:state.stage,kind:'note',title:'Compare · '+v.title,body:`Reference A: ${v.title}\nReference B: ${other?.title||'Add a second reference'}\n\nWhat do they have in common?\n\nWhat changes the direction?\n\nWhat will you keep, and why?`,from:v.id,time:time()};mutate(()=>project().items.push(comparison));state.item=comparison.id;state.form=null;render();notify('Comparison added to this canvas.');return;}
 if(a==='save-template'){const p=project();if(db.templates.some(t=>t.project===p.id)){notify('This workflow is already in your project wheel.');return;}mutate(()=>db.templates.push({id:uid(),project:p.id,name:p.name+' process',steps:stages.map((s,i)=>({title:s.name+' · '+s.verb,body:stageItems(i).filter(x=>x.kind==='decision').map(x=>x.title+'\n'+x.body).join('\n\n')||s.goal}))}),'Workflow saved. Select it from the wheel to start a new project.');return;}
 if(a==='export-svg'){download(project().name+'-imprint.svg',signatureArtwork(),'image/svg+xml');return;}
 if(a==='export-story'){download(project().name+'-story.md',`# ${project().name}\n\n${state.audience} process story\n\n`+project().items.filter(v=>v.kind==='decision').map(v=>`## ${v.title}\n${stages[v.stage].name} · ${v.time}\n\n${v.body}\n`).join('\n'),'text/markdown');return;}
 if(a==='export-project'){download(project().name+'-trace.json',JSON.stringify(project(),null,2),'application/json');return;}
 if(a==='plain'||a==='reduce'){db[a==='plain'?'plain':'reduced']=!db[a==='plain'?'plain':'reduced'];save();render();return;}
 if(a==='undo'&&undoDb){db=undoDb;undoDb=null;const restored=currentItem();if(restored&&state.screen==='work')state.stage=restored.stage;save();render();notify('Change undone.');}
});
document.addEventListener('change',e=>{if(e.target.id==='move-stage'){const v=currentItem();if(!v)return;const s=+e.target.value;mutate(()=>{v.stage=s;state.stage=s;},`Moved to ${stages[s].name}.`);}});
document.addEventListener('submit',async e=>{if(e.target.id==='project-form'){e.preventDefault();const name=new FormData(e.target).get('name');if(String(name).trim())createProject(String(name));return;}if(e.target.id!=='material-form')return;e.preventDefault();const form=e.target,data=new FormData(form),kind=state.form,title=String(data.get('title')).trim();if(!title)return;const v={id:uid(),stage:state.stage,kind,title,body:String(data.get('body')||''),time:time()};if(kind==='web'){try{const u=new URL(data.get('url'));if(!['http:','https:'].includes(u.protocol))throw Error();v.url=u.href;}catch{notify('Enter a valid http or https address.');return;}}if(kind==='image'){const f=data.get('image');if(!f?.size||f.size>2*1024*1024||!['image/png','image/jpeg','image/webp','image/gif'].includes(f.type)){notify('Choose a PNG, JPG, WebP, or GIF under 2 MB.');return;}const submit=form.querySelector('[type=submit]');submit.disabled=true;try{v.src=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f);});}catch{submit.disabled=false;notify('The image could not be read. Please try another file.');return;}}if(kind==='decision'&&currentItem())v.from=currentItem().id;mutate(()=>{project().items.push(v);atlasLog('Added '+atlasKinds[v.kind].toLowerCase()+' to '+stages[v.stage].name,[v.id]);state.item=v.id;state.form=null;},`Saved to ${stages[v.stage].name}.`);});
let resizeObserver;
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(state.newProject){state.newProject=false;state.projectWheelOpen=false;render();}else if(state.form){state.form=null;render();}else if(state.screen==='work')backToLayers();else if(state.mobile){state.mobile=false;render();}}});
// Geometry only: saved records are interactive; small junctions shape the drawing.
function buildTraceTopology(items, position, salt = 1) {
  let state=salt+7139;
  const random=()=>{state+=0x6D2B79F5;let n=state;n=Math.imul(n^n>>>15,n|1);n^=n+Math.imul(n^n>>>7,n|61);return((n^n>>>14)>>>0)/4294967296;};
  const normal=()=>Math.sqrt(-2*Math.log(Math.max(.00001,random())))*Math.cos(random()*Math.PI*2);
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const vertices=[],edges=[],keys=new Set(),byRecord=new Map(),layers=[];
  const vector=(a,b)=>[(b.u-a.u)*4,(b.v-a.v)*3,(b.stage-a.stage)*130];
  const distance=(a,b)=>Math.hypot(...vector(a,b));
  const add=node=>{node.index=vertices.length;node.degree=0;vertices.push(node);return node;};
  const pairKey=(a,b)=>a<b?a+':'+b:b+':'+a;
  const connect=(a,b,kind='branch')=>{
    if(a===b||keys.has(pairKey(a,b)))return;
    keys.add(pairKey(a,b));vertices[a].degree++;vertices[b].degree++;
    const weight=random();
    edges.push({a,b,kind,width:kind==='source'?.72:.22+weight*weight*.58,opacity:kind==='source'?.44:.2+random()*.29,stage:Math.min(vertices[a].stage,vertices[b].stage)});
  };
  for(let stage=0;stage<4;stage++) {
    const records=items.filter(v=>v.stage===stage);
    if(!records.length)continue;
    const anchors=records.map((record,i)=>{
      const [u,v]=position(stage,i),node=add({u,v,stage,record:record.id,owner:record.id,radius:0});
      byRecord.set(record.id,node.index);return node;
    });
    const ownerAt=point=>anchors.reduce((a,b)=>distance(point,a)<distance(point,b)?a:b).record;
    // Unequal, rotated growth patches with open space between them.
    const patches=Array.from({length:2+Math.floor(random()*2)},(_,i)=>{
      const anchor=anchors[i%anchors.length];
      return {u:clamp(anchor.u+normal()*10,20,80),v:clamp(anchor.v+normal()*8,31,78),rx:4+random()*14,ry:2+random()*10,angle:random()*Math.PI,weight:i===0?.55:i===1?.3:.15};
    });
    const sample=(loose=false)=>{
      let draw=random()*patches.reduce((n,p)=>n+p.weight,0),patch=patches[0];
      for(const p of patches){draw-=p.weight;if(draw<=0){patch=p;break;}}
      const x=normal()*patch.rx*(loose?1.75:1),y=normal()*patch.ry*(loose?1.65:1);
      return {u:patch.u+Math.cos(patch.angle)*x-Math.sin(patch.angle)*y,v:patch.v+Math.sin(patch.angle)*x+Math.cos(patch.angle)*y,stage};
    };
    const cluster=[...anchors],count=Math.min(112,38+records.length*11+Math.floor(random()*29));
    for(let attempt=0;cluster.length<anchors.length+count&&attempt<count*35;attempt++) {
      const point=sample(random()<.2),spacing=.65+Math.pow(random(),2)*2.8;
      if(point.u<9||point.u>92||point.v<23||point.v>90)continue;
      if(cluster.some(p=>distance(p,point)<spacing*3))continue;
      cluster.push(add({...point,owner:ownerAt(point),radius:.22+Math.pow(random(),2.4)*.92}));
    }
    // Grow locally, without regular spacing or a common central hub.
    const joined=new Set([cluster[0].index]);
    while(joined.size<cluster.length) {
      let best=Infinity,parent=null,child=null;
      for(const a of cluster)if(joined.has(a.index)&&a.degree<3)for(const b of cluster)if(!joined.has(b.index)) {
        const cost=distance(a,b)*(1+.16*Math.sin((a.u+b.v)*.11+stage*1.9))*(a.degree===2?1.13:1);
        if(cost<best){best=cost;parent=a;child=b;}
      }
      if(!child)break;
      connect(parent.index,child.index);joined.add(child.index);
    }
    // Irregular local returns create small pores, leaving the larger gaps open.
    for(const a of cluster) {
      if(a.degree>=3||random()>.43)continue;
      const options=cluster.filter(b=>b!==a&&b.degree<3&&!keys.has(pairKey(a.index,b.index))).sort((x,y)=>distance(a,x)-distance(a,y)).slice(0,4);
      const b=options.find(b=>distance(a,b)<39&&distance(a,b)>5&&
        !edges.some(e=>{const other=e.a===a.index?vertices[e.b]:e.b===a.index?vertices[e.a]:null;if(!other)return false;const v=vector(a,other),w=vector(a,b);return v.reduce((s,n,i)=>s+n*w[i],0)/(Math.hypot(...v)*Math.hypot(...w))>.88;}));
      if(b)connect(a.index,b.index,'return');
    }
    layers.push({stage,cluster});
    // Loose specks are decorative, not additional saved records.
    const looseCount=24+Math.floor(random()*31);
    for(let i=0;i<looseCount;i++) {
      const point=sample(true);
      if(point.u<7||point.u>94||point.v<22||point.v>93)continue;
      add({...point,owner:ownerAt(point),spore:true,radius:.16+random()*.37,opacity:.12+random()*.28});
    }
  }
  // Individual wandering bridges, never a repeated central bundle.
  for(let i=0;i<layers.length-1;i++) {
    const lower=layers[i],upper=layers[i+1],pool=lower.cluster.filter(n=>!n.record&&n.degree<3);
    const a=pool[Math.floor(random()*pool.length)]||lower.cluster[0];
    const candidates=upper.cluster.filter(n=>!n.record&&n.degree<3).sort((x,y)=>distance(a,x)-distance(a,y));
    const b=candidates[Math.min(candidates.length-1,Math.floor(random()*Math.min(10,candidates.length)))]||upper.cluster[0];
    const steps=4+Math.floor(random()*4),swayU=(random()-.5)*26,swayV=(random()-.5)*23;
    let last=a;
    for(let k=1;k<steps;k++) {
      const t=(k+(random()-.5)*.5)/steps;
      const node=add({u:a.u+(b.u-a.u)*t+Math.sin(t*Math.PI)*swayU,v:a.v+(b.v-a.v)*t+Math.sin(t*Math.PI)*swayV,stage:a.stage+(b.stage-a.stage)*t,owner:t<.5?a.owner:b.owner,radius:.26+random()*.5});
      connect(last.index,node.index,'bridge');last=node;
      if(random()<.55) {
        const tip=add({u:clamp(node.u+(random()-.5)*17,8,93),v:clamp(node.v+(random()-.5)*19,22,91),stage:clamp(node.stage+(random()-.5)*.22,0,3),owner:node.owner,radius:.18+random()*.33});
        connect(node.index,tip.index,'twig');
      }
    }
    connect(last.index,b.index,'bridge');
  }
  for(const item of items)if(item.from&&byRecord.has(item.id)&&byRecord.has(item.from)) {
    const a=byRecord.get(item.from),b=byRecord.get(item.id),edge=edges.find(e=>pairKey(e.a,e.b)===pairKey(a,b));
    if(edge){edge.kind='source';edge.width=.72;edge.opacity=.44;}else connect(a,b,'source');
  }
  // Continue curvature through junctions instead of kinking at each dot.
  const adjacency=vertices.map(()=>[]);
  for(const e of edges){adjacency[e.a].push(e.b);adjacency[e.b].push(e.a);}
  const handle=(index,otherIndex,length)=>{
    const node=vertices[index],other=vertices[otherIndex],v=vector(node,other),len=Math.hypot(...v)||1;
    let direction=v.map(n=>n/len),opposite=null,alignment=-.1;
    for(const k of adjacency[index])if(k!==otherIndex) {
      const w=vector(node,vertices[k]),l=Math.hypot(...w)||1,dot=w.reduce((s,n,i)=>s+n/l*direction[i],0);
      if(dot<alignment){alignment=dot;opposite=w.map(n=>n/l);}
    }
    if(opposite){direction=direction.map((n,i)=>n-opposite[i]);const d=Math.hypot(...direction);direction=direction.map(n=>n/d);}
    else{const turn=(random()-.5)*.66,x=direction[0],y=direction[1];direction[0]=x*Math.cos(turn)-y*Math.sin(turn);direction[1]=x*Math.sin(turn)+y*Math.cos(turn);}
    const amount=Math.min(length*.36,27);
    return {u:node.u+direction[0]*amount/4,v:node.v+direction[1]*amount/3,stage:clamp(node.stage+direction[2]*amount/130,0,3)};
  };
  for(const edge of edges) {
    const a=vertices[edge.a],b=vertices[edge.b],length=distance(a,b);
    edge.c1=handle(edge.a,edge.b,length);edge.c2=handle(edge.b,edge.a,length);
    if(edge.kind==='source'&&length>60) {
      const drift=(random()>.5?1:-1)*(9+random()*11);
      edge.c1={u:a.u+(b.u-a.u)*.26+drift,v:a.v+(b.v-a.v)*.26-drift*.6,stage:a.stage+(b.stage-a.stage)*.26};
      edge.c2={u:a.u+(b.u-a.u)*.77+drift*.6,v:a.v+(b.v-a.v)*.77+drift*.5,stage:a.stage+(b.stage-a.stage)*.77};
    }
    edge.birth=.16+edge.stage*.88+random()*.85;
  }
  return {vertices,edges};
}


// The project-opening scene. Records and all working views remain in studio.js.
const strataColors = ['#5d5d5a', '#686866', '#747472', '#565655'];
const strataPosition = (s, i) => {
  const places = [
    [[21,70],[45,29],[26,42],[76,32],[47,74],[27,37]],
    [[22,73],[75,34],[42,64],[76,69],[43,35],[33,73]],
    [[25,39],[74,31],[68,64],[38,39],[75,70],[45,75]],
    [[68,40],[32,48],[70,34],[38,72],[42,33],[77,73]]
  ];
  if (i < 6) return places[s][i];
  return [22 + ((i * 37) % 59), 30 + ((i * 19) % 48)];
};
const traceKind = kind => ({decision:'Turning point', note:'Working note', image:'Visual reference', web:'Source website',video:'Video reference',file:'Saved document'}[kind] || 'Saved trace');

function surfaceThreads(s) {
  return [[0,0],[100,0],[100,100],[0,100]].map(([x,y],i)=>`<span class="projection-anchor" data-corner="${i}" style="left:${x}%;top:${y}%" aria-hidden="true"></span>`).join('');
}

function pins(s) {
  return stageItems(s).map((v, i) => {
    const [x, y] = strataPosition(s, i);
    const references = project().items.filter(x => x.from === v.id).length;
    return `<button class="trace-node node-${esc(v.kind)} ${references>1?'node-reused':''}" data-pin="${esc(v.id)}" data-item="${esc(v.id)}" style="left:${x}%;top:${y}%" aria-label="${esc(traceKind(v.kind)+': '+v.title)}"><span class="node-shape"></span></button>`;
  }).join('');
}

function signatureArtwork() {
  const graph = buildTraceTopology(project().items, strataPosition, seed());
  if(!graph.vertices.length) return '<svg class="signature-artwork" viewBox="0 0 330 330" role="img" aria-label="An empty trace, ready to take shape"></svg>';
  const projectPoint = node => {
    const x=(node.u-50)*4, y=(node.v-50)*3, z=(1.5-node.stage)*130;
    const rz=-35*Math.PI/180, rx=48*Math.PI/180;
    const x1=x*Math.cos(rz)-y*Math.sin(rz), y1=x*Math.sin(rz)+y*Math.cos(rz);
    const y2=y1*Math.cos(rx)-z*Math.sin(rx), z2=y1*Math.sin(rx)+z*Math.cos(rx);
    const perspective=1500/(1500-z2);
    return {x:x1*perspective,y:y2*perspective};
  };
  const projected=[...graph.vertices,...graph.edges.flatMap(edge=>[edge.c1,edge.c2])].map(projectPoint);
  const minX=Math.min(...projected.map(p=>p.x)), maxX=Math.max(...projected.map(p=>p.x));
  const minY=Math.min(...projected.map(p=>p.y)), maxY=Math.max(...projected.map(p=>p.y));
  const centerX=(minX+maxX)/2, centerY=(minY+maxY)/2;
  const scale=Math.min(270/Math.max(1,maxX-minX),250/Math.max(1,maxY-minY));
  const scaleX=Math.min(290/Math.max(1,maxX-minX),scale*1.28);
  const point=node=>{const p=projectPoint(node);return{x:165+(p.x-centerX)*scaleX,y:165+(p.y-centerY)*scale};};
  const paths = graph.edges.map(edge => {
    const a=point(graph.vertices[edge.a]), b=point(graph.vertices[edge.b]);
    const c1=point(edge.c1), c2=point(edge.c2);
    const color=strataColors[Math.max(0,Math.min(3,Math.round(edge.stage)))];
    const width=edge.kind==='source'?1.25:edge.kind==='return'?.3:(.32+edge.width*.78);
    const opacity=edge.kind==='return'?Math.min(.08,edge.opacity*.18):Math.min(.72,edge.opacity*(edge.kind==='source'?1.55:1.2));
    const delay=Math.min(.8,.08+edge.stage*.12+edge.birth*.14).toFixed(2);
    return '<path pathLength="1" class="signature-filament" style="--growth-delay:'+delay+'s" d="M'+a.x.toFixed(2)+' '+a.y.toFixed(2)+' C'+c1.x.toFixed(2)+' '+c1.y.toFixed(2)+','+c2.x.toFixed(2)+' '+c2.y.toFixed(2)+','+b.x.toFixed(2)+' '+b.y.toFixed(2)+'" fill="none" stroke="'+color+'" stroke-width="'+width.toFixed(2)+'" stroke-opacity="'+opacity.toFixed(2)+'" stroke-linecap="round" vector-effect="non-scaling-stroke"/>';
  }).join('');
  const nodes = graph.vertices.map((node,i) => {
    if(node.spore && i%2) return '';
    const p=point(node);
    const r=node.spore?Math.max(.28,node.radius*.92):node.record?1.55:node.degree>2&&i%3===0?Math.min(1.45,node.radius*.7):0;
    if(!r) return '';
    const color=strataColors[Math.max(0,Math.min(3,Math.round(node.stage)))];
    const opacity=node.spore?(node.opacity||.2)*.85:node.record?.68:.42;
    return '<circle cx="'+p.x.toFixed(2)+'" cy="'+p.y.toFixed(2)+'" r="'+r.toFixed(2)+'" fill="'+color+'" fill-opacity="'+opacity.toFixed(2)+'"/>';
  }).join('');
  return '<svg class="signature-artwork" viewBox="0 0 330 330" role="img" aria-label="Four layers gathered into one free-growing filament mark"><g>'+paths+nodes+'</g></svg>';
}
function signatureCard(p) {
  return '<div class="signature-card" role="img" aria-label="Four folded layers merged into an organic trace"><span class="signature-sheet sheet-far" aria-hidden="true"></span><span class="signature-sheet sheet-mid" aria-hidden="true"></span><span class="signature-sheet sheet-near" aria-hidden="true"></span><div class="signature-face">'+signatureArtwork()+'</div><span class="signature-caption">'+esc(p.name.toUpperCase())+' / '+String(seed()).padStart(3,'0')+' · '+p.items.length+' traces</span></div>';
}

function overview() {
  const p = project();
  const replayAttrs = 'aria-label="Replay growth"' + (state.merged || !p.items.length ? ' disabled title="Available when this project has saved traces"' : '');
  return `<div class="overview spatial-overview"><div class="canvas-area">
    <div class="scene-top"><div class="segmented">${btn('unmerge','Four layers','layers',state.merged?'':'selected')}${btn('merge','Signature','decision',state.merged?'selected':'')}</div><div class="scene-tools">${btn('replay-growth','Replay growth','play','subtle-button',replayAttrs)}${btn('trace-key','Key','help','subtle-button','aria-expanded="false" aria-controls="trace-key"')}${btn('reset-view','', 'reset','subtle-button','aria-label="Reset view" title="Reset view"')}</div></div>
    <div class="scene growing ${state.merged?'merged':''}" aria-label="Four translucent design canvases. Drag empty space to rotate. Select a canvas or a saved trace.">
      <div class="ambient-light" aria-hidden="true"></div><div class="ground-shadow" aria-hidden="true"></div>
      <div class="world">${stages.map((s,i)=>`<div class="plane" data-stage="${i}" style="--stage:${strataColors[i]};--z:${(1.5-i)*130}px;--order:${i};--pull:${i%2?1:-1}"><button class="plane-surface" data-stage="${i}" tabindex="-1" aria-hidden="true">${surfaceThreads(i)}</button>${pins(i)}</div><span class="stable-label-anchor" data-label-anchor="${i}" style="transform:translateZ(${(1.5-i)*130}px)" aria-hidden="true"></span>`).join('')}</div>
      <svg class="threads" aria-hidden="true"></svg>
      <div class="plane-labels">${stages.map((s,i)=>`<button class="plane-label" data-stage="${i}" aria-label="Open ${s.name} canvas"><span class="label-number">0${i+1}</span><span class="label-name">${s.name}</span><span class="label-detail">${stageItems(i).length} traces</span>${icon('chevron')}</button>`).join('')}</div>
        <div class="node-context" hidden></div>
        <aside class="overview-preview" aria-label="Source preview" hidden>${overviewPreviewMarkup()}</aside>
      <div id="trace-key" class="trace-key" hidden><div class="key-heading">Reading your process</div><div><i class="key-dot key-decision"></i><span>Turning point<small>A direction you chose to keep.</small></span></div><div><i class="key-dot key-note"></i><span>Working note<small>A thought kept along the way.</small></span></div><div><i class="key-dot key-image"></i><span>Visual reference<small>An image saved in this canvas.</small></span></div><div><i class="key-dot key-web"></i><span>Source website<small>Its original link stays attached.</small></span></div><p>Solid marks open saved material. Fine points describe the shape of your trace; darker paths follow saved source relationships.</p></div>
      ${signatureCard(p)}
    </div>
    <div class="scene-bottom"><span class="scene-gesture">${icon('drag')}${state.merged?'Your process, composed':'Drag to turn · Hover to unfold · Click to enter'}</span>${state.merged?`<div class="signature-actions">${btn('export-svg','Export imprint','download','subtle-button')}${btn('story','Open story','story','subtle-button')}</div>`:`<span class="scene-count">${p.items.filter(v=>v.kind==='decision').length} turning points <i></i> ${p.items.length} traces</span>`}</div>
  </div></div>`;
}

function setRotation() {
  const scene = $('.scene');
  if (!scene) return;
  const r = rotations[project().id] || {rx:60, rz:-35};
  scene.style.setProperty('--rx', r.rx+'deg');
  scene.style.setProperty('--rz', r.rz+'deg');
  const scale = Math.min((scene.clientWidth-70)/690, (scene.clientHeight-90)/600, 1.25);
  scene.style.setProperty('--scale', Math.max(.32, scale));
}

let activeTraceId = null;
function showTraceContext(id) {
  const context = $('.node-context');
  if (!context) return;
  const v = project().items.find(x => x.id === id);
  activeTraceId = v ? id : null;
  context.hidden = !v;
  if (!v) { hideOverviewPreview(); return; }
  const source = project().items.find(x => x.id === v.from);
  const reused = project().items.filter(x => x.from === id).length;
  context.innerHTML = `<span class="context-type">${icon(v.kind)}${traceKind(v.kind)} <span>${v.time}</span></span><strong>${esc(v.title)}</strong><p>${source?'Revisits “'+esc(source.title)+'”':reused?'Carried into '+reused+' later '+(reused===1?'decision':'decisions')+'.':v.kind==='decision'?'A direction you chose to keep.':'Saved in '+stages[v.stage].name+'.'}</p><small>Click to return to this moment ↗</small>`;
  const sourceURL=recallSourceURL(v);if(sourceURL)context.insertAdjacentHTML('beforeend',`<span class="context-url">${icon('web')}${esc(sourceURL.replace(/^https?:\/\//,''))}</span>`);
  updateOverviewPreview(v);
  positionTraceContext();
}

function positionTraceContext() {
  if (!activeTraceId) return;
  const node = Array.from(document.querySelectorAll('[data-pin]')).find(n => n.dataset.pin === activeTraceId);
  const context = $('.node-context'), scene = $('.scene');
  if (!node || !context || !scene) return;
  const box = scene.getBoundingClientRect(), pos = node.getBoundingClientRect();
  let x = pos.left + pos.width/2 - box.left + 30;
  const preview=scene.querySelector('.overview-preview'),limit=preview?preview.getBoundingClientRect().left-box.left-18:box.width-18;
  if (x + 200 > limit) x = pos.left - box.left - 215;
  const y = Math.max(22, Math.min(box.height-context.offsetHeight-20, pos.top-box.top-35));
  context.style.left = Math.max(16,x)+'px'; context.style.top = y+'px';
}

function positionPlaneLabels(scene,box) {
  scene.querySelectorAll('.plane').forEach(plane=>{
    const anchor=scene.querySelector(`[data-label-anchor="${plane.dataset.stage}"]`),label=scene.querySelector(`.plane-label[data-stage="${plane.dataset.stage}"]`);
    if(!anchor||!label)return;
    const r=anchor.getBoundingClientRect();
    label.style.left=(r.left-box.left)+'px';label.style.top=(r.top-box.top-13)+'px';
    label.classList.add('positioned');label.classList.toggle('is-active',plane.classList.contains('is-hovered'));
  });
}

function replayGrowth() {
  const scene=$('.scene');if(!scene||state.merged)return;
  if(db.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches){notify('Reduced motion is on. Your full trace is shown.');return;}
  scene.classList.remove('growing');
  requestAnimationFrame(()=>requestAnimationFrame(()=>{if(scene.isConnected)scene.classList.add('growing');}));
}

document.addEventListener('click',e=>{if(e.target.closest('[data-action="replay-growth"]'))replayGrowth();});

function animateLinks(ms=1000) {
  linksUntil=performance.now()+ms;
  if(linkFrame) cancelAnimationFrame(linkFrame);
  const tick=()=>{drawLinks();if(performance.now()<linksUntil)linkFrame=requestAnimationFrame(tick);};
  linkFrame=requestAnimationFrame(tick);
}

function bindScene() {
  resizeObserver?.disconnect(); activeTraceId=null;
  const scene=$('.scene'); if(!scene) return;
  hideOverviewPreview();
  setRotation(); animateLinks(1300);
  resizeObserver=new ResizeObserver(()=>{setRotation();animateLinks(850);}); resizeObserver.observe(scene);
  let drag=null, hoverTimer;
  const setHover = plane => {
    scene.querySelectorAll('.plane').forEach(p=>p.classList.toggle('is-hovered',p===plane));
    scene.classList.toggle('has-hover',!!plane); animateLinks(850);
  };
  scene.querySelectorAll('.plane').forEach(plane=>{
    plane.addEventListener('pointerenter',()=>{clearTimeout(hoverTimer);if(!drag&&!state.merged)setHover(plane);});
    plane.addEventListener('pointerleave',()=>{hoverTimer=setTimeout(()=>setHover(null),110);});
    plane.addEventListener('focusin',()=>setHover(plane));
    plane.addEventListener('focusout',e=>{if(!plane.contains(e.relatedTarget)){setHover(null);showTraceContext(null);}});
  });
  scene.querySelectorAll('.trace-node').forEach(node=>{
    node.addEventListener('pointerenter',()=>{showTraceContext(node.dataset.pin);animateLinks(850);});
    node.addEventListener('pointerleave',()=>{showTraceContext(null);animateLinks(850);});
    node.addEventListener('focus',()=>{showTraceContext(node.dataset.pin);animateLinks(850);});
    node.addEventListener('blur',()=>{showTraceContext(null);animateLinks(850);});
  });
  scene.querySelectorAll('.plane-label').forEach(label=>{
    const plane=scene.querySelector(`.plane[data-stage="${label.dataset.stage}"]`);
    label.addEventListener('pointerenter',()=>{clearTimeout(hoverTimer);setHover(plane);});
    label.addEventListener('pointerleave',()=>{hoverTimer=setTimeout(()=>setHover(null),160);});
    label.addEventListener('focus',()=>setHover(plane));
    label.addEventListener('blur',()=>setHover(null));
  });
  scene.addEventListener('pointerdown',e=>{
    if(e.target.closest('button,.trace-key,.overview-preview')||state.merged) return;
    const r=rotations[project().id]||{rx:60,rz:-35};
    drag={x:e.clientX,y:e.clientY,...r}; scene.setPointerCapture(e.pointerId);
    scene.classList.add('dragging'); setHover(null); showTraceContext(null);
  });
  scene.addEventListener('pointermove',e=>{
    if(!drag) return;
    rotations[project().id]={rx:Math.max(44,Math.min(73,drag.rx-(e.clientY-drag.y)*.12)),rz:Math.max(-68,Math.min(-12,drag.rz+(e.clientX-drag.x)*.14))};
    setRotation();animateLinks(300);
  });
  const end=()=>{if(!drag)return;drag=null;scene.classList.remove('dragging');animateLinks(900);};
  scene.addEventListener('pointerup',end);scene.addEventListener('pointercancel',end);
}

let traceGraphCache = null;

function projectPlaneQuad(corners,u,v) {
  const [p0,p1,p2,p3]=corners;
  const dx1=p1.x-p2.x,dx2=p3.x-p2.x,dx3=p0.x-p1.x+p2.x-p3.x;
  const dy1=p1.y-p2.y,dy2=p3.y-p2.y,dy3=p0.y-p1.y+p2.y-p3.y;
  const denominator=dx1*dy2-dx2*dy1;
  const g=Math.abs(denominator)<.000001?0:(dx3*dy2-dx2*dy3)/denominator;
  const h=Math.abs(denominator)<.000001?0:(dx1*dy3-dx3*dy1)/denominator;
  const x=u/100,y=v/100,d=g*x+h*y+1;
  return {x:((p1.x-p0.x+g*p1.x)*x+(p3.x-p0.x+h*p3.x)*y+p0.x)/d,y:((p1.y-p0.y+g*p1.y)*x+(p3.y-p0.y+h*p3.y)*y+p0.y)/d};
}

function drawLinks() {
  const scene=$('.scene'),svg=$('.threads');
  if(!scene||!svg)return;
  const box=scene.getBoundingClientRect();
  positionPlaneLabels(scene,box);
  const p=project(),key=p.id+'|'+p.items.map(v=>[v.id,v.stage,v.from||''].join(':')).join('|');
  if(traceGraphCache?.key!==key)traceGraphCache={key,...buildTraceTopology(p.items,strataPosition,seed())};
  const graph=traceGraphCache;
  if(svg.dataset.graph!==key) {
    svg.dataset.graph=key;
    svg.innerHTML=`<g class="trace-branches">${graph.edges.map(edge=>`<path class="thread-path ${edge.kind==='source'?'source-path':''}" pathLength="1" fill="none" stroke-width="${edge.width}" style="--start:${edge.birth.toFixed(3)}s"/>`).join('')}</g><g class="trace-junctions">${graph.vertices.map((v,i)=>`<circle class="trace-junction" r="${v.radius}" style="--start:${(.15+v.stage*.88+(i%17)*.047).toFixed(3)}s"/>`).join('')}</g>`;
  }
  svg.setAttribute('viewBox',`0 0 ${box.width} ${box.height}`);
  const planes=Array.from(scene.querySelectorAll('.plane')).map(plane=>Array.from(plane.querySelectorAll('.projection-anchor')).map(anchor=>{
    const r=anchor.getBoundingClientRect();return{x:r.left+r.width/2-box.left,y:r.top+r.height/2-box.top};
  }));
  if(planes.some(corners=>corners.length!==4))return;
  const records=new Map(Array.from(scene.querySelectorAll('[data-pin]')).map(node=>{
    const r=node.getBoundingClientRect();return[node.dataset.pin,{x:r.left+r.width/2-box.left,y:r.top+r.height/2-box.top}];
  }));
  const projectPoint=node=>{
    const lower=Math.floor(node.stage),upper=Math.ceil(node.stage),t=node.stage-lower;
    const a=projectPlaneQuad(planes[lower],node.u,node.v),b=projectPlaneQuad(planes[upper],node.u,node.v);
    return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
  };
  const points=graph.vertices.map(node=>node.record&&records.has(node.record)?records.get(node.record):projectPoint(node));
  const hovered=scene.querySelector('.plane.is-hovered')?.dataset.stage;
  Array.from(svg.querySelectorAll('.thread-path')).forEach((path,i)=>{
    const edge=graph.edges[i],a=points[edge.a],b=points[edge.b],va=graph.vertices[edge.a],vb=graph.vertices[edge.b];
    const c1=projectPoint(edge.c1),c2=projectPoint(edge.c2);
    path.setAttribute('d',`M${a.x.toFixed(2)} ${a.y.toFixed(2)} C${c1.x.toFixed(2)} ${c1.y.toFixed(2)},${c2.x.toFixed(2)} ${c2.y.toFixed(2)},${b.x.toFixed(2)} ${b.y.toFixed(2)}`);
    const related=activeTraceId?[va.owner,vb.owner].includes(activeTraceId):hovered!==undefined&&(Math.abs(va.stage- +hovered)<.55||Math.abs(vb.stage- +hovered)<.55);
    const emphasis=activeTraceId||hovered!==undefined?(related?1.35:.3):1;
    path.style.opacity=Math.min(.82,edge.opacity*emphasis);
  });
  Array.from(svg.querySelectorAll('.trace-junction')).forEach((circle,i)=>{
    const node=graph.vertices[i],point=points[i];
    circle.setAttribute('cx',point.x.toFixed(2));circle.setAttribute('cy',point.y.toFixed(2));
    const related=activeTraceId?node.owner===activeTraceId:hovered!==undefined&&Math.abs(node.stage- +hovered)<.55;
    const opacity=node.opacity??(.29+node.radius*.28);
    circle.style.opacity=String(activeTraceId||hovered!==undefined?(related?Math.min(.8,opacity*1.4):opacity*.3):opacity);
  });
  positionTraceContext();
}

/* Process Atlas: saved sources, editable relationships, and local assistance. */
const atlasState = {view:'folders',panel:'material',arrange:false,all:false,zoom:1,panX:0,panY:0};
let atlasResize, atlasSuppressClick = false;
const atlasKinds = {note:'Note',image:'Image',web:'Website',decision:'Decision'};
const atlasButton = (action,label,ic,extra='') => `<button class="atlas-button" data-atlas-action="${action}" ${extra}>${ic?icon(ic):''}${label}</button>`;
const atlasSafeURL = url => {try {const u=new URL(url);return ['https:','http:'].includes(u.protocol)?u.href:'';}catch{return '';}};
const atlasExcerpt = (s,n=150) => {s=String(s||'').trim();return s.length>n?s.slice(0,n).trim()+'…':s;};
function atlasLog(action,ids=[]) {if(!state.recording)return;const p=project();p.activity=p.activity||[];p.activity.push({id:uid(),action,ids,time:time(),date:new Date().toISOString()});}
function atlasCanLink(item,source,items=project().items) {
  if(!item||!source||item.id===source.id)return false;
  const visited=new Set([item.id]);let cur=source;
  while(cur){if(visited.has(cur.id))return false;visited.add(cur.id);cur=items.find(v=>v.id===cur.from);}
  return true;
}
function atlasSuggestion(v,items=project().items) {
  if(!v||v.from)return null;
  const at=items.findIndex(x=>x.id===v.id),terms=new Set((v.title+' '+v.body).toLowerCase().match(/[a-z]{4,}/g)||[]);
  const options=items.slice(0,at).filter(x=>!x.archived&&x.stage<=v.stage&&atlasCanLink(v,x,items)).map(x=>{
    const words=new Set((x.title+' '+x.body).toLowerCase().match(/[a-z]{4,}/g)||[]);
    const common=[...terms].filter(w=>words.has(w)&&!['this','that','with','from','keep','into','what','should','project','reference','their','have'].includes(w));
    return {source:x,score:common.length+(x.kind==='image'||x.kind==='web'?.4:0),common};
  }).sort((a,b)=>b.score-a.score);
  const best=options[0];return best?{...best,reason:best.common.length?`Both records mention ${best.common.slice(0,3).join(', ')}. Check whether this reference shaped the idea.`:'This earlier record may provide context. Confirm the relationship before connecting it.'}:null;
}
function atlasThumb(v,cls='') {
  if(v?.kind==='image'&&v.src||v?.preview?.image)return `<img class="atlas-thumb ${cls}" src="${esc(v.kind==='image'?v.src:v.preview.image)}" alt="${esc(v.title)}" loading="lazy">`;
  if(v?.kind==='web')return `<span class="atlas-web-thumb ${cls}">${icon('web')}<span>${esc(sourceLabel(v))}</span><i></i><i></i><i></i></span>`;
  return `<span class="atlas-paper-thumb ${cls}">${icon(v?.kind||'note')}<i></i><i></i><i></i><i></i></span>`;
}
function atlasCurve(a,b) {const d=Math.max(70,Math.abs(b.x-a.x)*.5);return `M${a.x} ${a.y} C${a.x+d} ${a.y-20},${b.x-d} ${b.y+20},${b.x} ${b.y}`;}
function atlasGeometry(items,global=false,manual=false) {
  const nodes=[];let width=global?1100:930,height=590;
  if(global) {
    stages.forEach((s,stage)=>items.filter(v=>v.stage===stage).forEach((v,i)=>{
      nodes.push({v,x:145+stage*265+(i%2?17:-12),y:140+i*150+(stage%2?35:0)});
      height=Math.max(height,245+i*150);
    }));
  } else {
    items.forEach((v,i)=>{
      const columns=items.length<=4?2:3,col=i%columns,row=Math.floor(i/columns);
      nodes.push({v,x:160+col*290+(row%2?25:-14),y:150+row*190+[0,65,15][col]});
    });
  }
  if(!global&&nodes.length){
    const minX=Math.min(...nodes.map(n=>n.x)),minY=Math.min(...nodes.map(n=>n.y));
    nodes.forEach(n=>{n.x=n.x-minX+155;n.y=n.y-minY+160;if(manual&&n.v.position){n.x=n.v.position.x;n.y=n.v.position.y;}});
    width=Math.max(380,Math.max(...nodes.map(n=>n.x))+155);
    height=Math.max(350,Math.max(...nodes.map(n=>n.y))+190);
  }
  const edges=[];
  nodes.forEach((b,i)=>{
    const a=nodes.find(n=>n.v.id===b.v.from);
    if(a)edges.push({a,b,explicit:true});
    else if(i>0){const prev=nodes[i-1];edges.push({a:prev,b,explicit:false});}
  });
  return {nodes,edges,width,height};
}
function atlasLinks(g) {
  return `<svg class="atlas-lines" viewBox="0 0 ${g.width} ${g.height}" aria-hidden="true">${g.edges.map((e,i)=>{
    const a=e.a,b=e.b,d=atlasCurve(a,b),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
    return `<path class="${e.explicit?'source-line':'sequence-line'}" d="${d}"/><path class="fine-branch" d="M${mx} ${my} q${i%2?30:-27} -46 68 -72 m-27 21 q-12 -25 6 -41 M${mx+15} ${my+6} q-15 38 -56 50 m25 -17 q-4 25 13 35"/><circle cx="${mx}" cy="${my}" r="2"/>`;
  }).join('')}</svg>`;
}
function atlasNode(n) {
  const v=n.v,selected=currentItem()?.id===v.id&&['work','workflow-stage'].includes(state.screen);
  return `<button class="atlas-node ${v.kind} ${v.archived?'is-archived':''} ${selected?'is-selected':''}" data-atlas-node="${esc(v.id)}" style="left:${n.x}px;top:${n.y}px" aria-label="Open ${esc(v.title)}" aria-pressed="${selected}">
    <span class="node-meta">${icon(v.kind)}${atlasKinds[v.kind]}<time>${esc(v.time)}</time></span>
    ${v.kind==='image'?atlasThumb(v):''}<strong>${esc(v.title)}</strong>
    <span class="node-foot">${v.archived?'Set aside':v.from?'↗ Linked source':v.kind==='web'?esc(sourceLabel(v)):'Open record'}${icon('chevron')}</span>
  </button>`;
}
function atlasCanvas(items,global=false) {
  const visible=items.filter(v=>state.screen==='workflow-stage'?(atlasState.all||collectionIncludes(v)):global||atlasState.all||!v.archived),g=atlasGeometry(visible,global,atlasState.arrange);
  return `<div class="atlas-canvas" data-atlas-canvas data-global="${global}" tabindex="0" aria-label="${global?'Project':'Stage'} canvas. Drag blank space to pan; use zoom controls to resize.">
   <div class="atlas-world" data-width="${g.width}" data-height="${g.height}" style="width:${g.width}px;height:${g.height}px">${atlasLinks(g)}
    ${global?stages.map((s,i)=>`<button class="map-stage-label" data-stage="${i}" style="left:${65+i*265}px"><small>0${i+1}</small>${s.name}${icon('chevron')}</button>`).join(''):''}
    ${g.nodes.map(atlasNode).join('')}
   </div>${!visible.length?`<div class="atlas-empty"><span>${state.screen==='workflow-stage'?'A collection begins with a considered thought.':'Every idea starts somewhere.'}</span>${state.screen==='workflow-stage'&&items.length?atlasButton('show-all','Review collected records','folder'):btn('add-note','Add the first trace','plus','secondary')}</div>`:''}
   <div class="canvas-tools">${atlasButton('zoom-out','−',null,'aria-label="Zoom out"')}<output class="zoom-value">100%</output>${atlasButton('zoom-in','+',null,'aria-label="Zoom in"')}${atlasButton('fit','Fit',null)}</div>
   <div class="canvas-key"><span><i></i>Source connection</span><span><i class="dotted"></i>Recorded sequence</span></div>
  </div>`;
}
function atlasFolder(stage) {
  const s=stages[stage],items=stageItems(stage),refs=items.filter(v=>v.kind==='image'||v.kind==='web');
  const cover=[...refs,...items.filter(v=>!refs.includes(v))].slice(0,3);
  return `<div class="phase-folder phase-${stage}">
    <button class="folder-object" data-stage="${stage}" aria-label="Open ${s.name} folder, ${items.length} records">
      <span class="folder-back"></span><span class="folder-documents">${cover.map((v,i)=>`<span class="folder-document document-${i}">${atlasThumb(v)}<span>${esc(atlasExcerpt(v.title,36))}</span></span>`).join('')}</span>
      <span class="folder-front"><small>0${stage+1} / ${String(items.length).padStart(2,'0')} TRACES</small><strong>${s.name}</strong><span>${s.verb}${icon('chevron')}</span></span>
    </button>
    <div class="folder-index">${items.slice(0,3).map(v=>`<button data-item="${esc(v.id)}">${icon(v.kind)}<span>${esc(v.title)}</span></button>`).join('')||'<span class="folder-empty">Ready for a first thought</span>'}${items.length>3?`<button data-stage="${stage}">+ ${items.length-3} more records</button>`:''}</div>
  </div>`;
}
function atlasMaterial(v) {
  if(!v)return `<div class="drawer-empty"><h3>A place to collect.</h3><p>Save a website, image, or thought to this layer.</p>${btn('add-note','Write a note','plus','secondary')}</div>`;
  const refs=project().items.filter(x=>atlasCanLink(v,x));
  return `<div class="material-detail"><div class="detail-meta">${atlasKinds[v.kind]} · ${esc(v.time)}${v.archived?'<span>Set aside</span>':''}</div>
    ${state.screen==='workflow-stage'?`<div class="collection-choice"><span>${collectionIncludes(v)?'IN THIS COLLECTION':'COLLECTED, NOT SELECTED'}</span>${atlasButton('curate',collectionIncludes(v)?'Remove from selection':'Keep in collection',collectionIncludes(v)?'check':'plus',`aria-pressed="${collectionIncludes(v)}"`)}<small>${esc(collectionReason(v))}</small></div>`:''}
    ${v.kind==='image'?`<a class="detail-image" href="${esc(v.src)}" target="_blank" rel="noopener noreferrer">${atlasThumb(v)}<span>Open image ${icon('external')}</span></a>`:''}
    ${v.kind==='web'?`<a class="source-preview" href="${esc(atlasSafeURL(v.url))}" target="_blank" rel="noopener noreferrer">${atlasThumb(v)}<span>Open original website ${icon('external')}</span></a>`:''}
    ${['video','file'].includes(v.kind)?`<div class="source-visual">${sourceVisual(v)}</div>`:''}
    <form id="atlas-edit-form" data-id="${esc(v.id)}"><label>Title<input name="title" required maxlength="150" value="${esc(v.title)}"></label>
    ${['web','video','file'].includes(v.kind)?`<label>Source URL<input name="url" type="url" required value="${esc(v.url)}"></label>`:''}
    <label>${v.kind==='decision'?'Why this direction?':'Notes & observations'}<textarea name="body" rows="5">${esc(v.body)}</textarea></label>
    <label>Connected source<select name="from"><option value="">No source connection</option>${refs.map(x=>`<option value="${esc(x.id)}" ${v.from===x.id?'selected':''}>${stages[x.stage].name} · ${esc(x.title)}</option>`).join('')}</select></label>
    <label>Stage<select name="stage">${stages.map((s,i)=>`<option value="${i}" ${v.stage===i?'selected':''}>0${i+1} ${s.name}</option>`).join('')}</select></label><button type="submit" class="atlas-save">${icon('check')}Save changes</button></form>
    ${v.from?`<button class="atlas-backlink" data-item="${esc(v.from)}">${icon('back')}Follow connected source</button>`:''}
    <div class="material-actions">${v.kind!=='decision'?atlasButton('decision','Mark a decision','decision'):''}${atlasButton('archive',v.archived?'Restore':'Set aside',v.archived?'reset':'pause')}${atlasButton('delete','Delete','close')}</div>
  </div>`;
}
function atlasAssistant() {
  const items=stageItems(state.stage).filter(x=>state.screen!=='workflow-stage'||collectionIncludes(x)),v=currentItem(),suggestion=atlasSuggestion(v),refs=items.filter(x=>x.kind==='image'||x.kind==='web'),log=(project().activity||[]).filter(x=>x.ids.some(id=>items.some(v=>v.id===id))).slice(-4).reverse();
  return `<div class="atlas-assistant"><div class="assistant-intro"><span class="atlas-eyebrow">${icon('spark')} AI WORKSPACE / LOCAL PREVIEW</span><h3>Keep the reason<br>with the reference.</h3><p>Suggestions use saved notes and shared words. Review them before applying.</p></div>
  <section><div class="drawer-section-title">Collected references <span>${refs.length}</span></div><div class="reference-strip">${refs.map(x=>`<button data-atlas-select="${esc(x.id)}" aria-label="Open ${esc(x.title)}">${atlasThumb(x)}<span>${esc(atlasExcerpt(x.title,32))}</span></button>`).join('')||'<p class="muted">No websites or images saved in this layer yet.</p>'}</div><div class="reference-counts">${['web','image','note','decision'].map(k=>`<span>${items.filter(x=>x.kind===k).length} ${atlasKinds[k].toLowerCase()}${items.filter(x=>x.kind===k).length===1?'':'s'}</span>`).join('')}</div></section>
  <section class="connection-proposal"><div class="drawer-section-title">A possible connection</div>${suggestion?`<p class="proposal-source">${esc(suggestion.source.title)}</p><div class="proposal-arrow">↓</div><p class="proposal-target">${esc(v.title)}</p><p>${esc(suggestion.reason)}</p>${atlasButton('apply-link','Apply connection','check',`data-source="${esc(suggestion.source.id)}" data-target="${esc(v.id)}"`)}`:`<p>${v?.from?'This record already carries a source. Follow it to review the reasoning.':'Select a later record to look for a connection to earlier material.'}</p>${v?.from?btn('follow-source','Follow source','back','subtle-button'):''}`}</section>
  <section><div class="drawer-section-title">A working synthesis</div><p>Gather this layer’s observations and source titles into one editable note.</p>${atlasButton('synthesize','Create synthesis note','note',items.filter(x=>!x.archived).length?'':'disabled')}</section>
  <section><div class="drawer-section-title">Activity in this layer</div>${log.length?log.map(x=>`<div class="activity-entry"><time>${esc(x.time)}</time><span>${esc(x.action)}</span></div>`).join(''):'<p class="muted">Applied connections and saved edits appear here.</p>'}</section><p class="local-disclosure">Stored in this browser. This preview does not watch other apps or call an AI model.</p></div>`;
}
function work() {
  const items=stageItems(state.stage),v=currentItem();
  if(state.form)atlasState.panel='material';
  const curated=state.screen==='workflow-stage';
  return `<section class="atlas-stage ${curated?'collection-stage':''}"><header class="atlas-stage-heading"><div>${curated?atlasButton('collections-back','Workflow','back'):btn('back-layers','','back','subtle-button','aria-label="Back to four layers"')}${curated?'<span class="breadcrumb-divider">/</span>':''}<span class="atlas-stage-number">0${state.stage+1}</span><h1>${stages[state.stage].name}</h1><span class="stage-count">${curated?items.filter(x=>collectionIncludes(x)).length+' selected':items.length+' traces'}</span></div><div class="atlas-add-tools">${undoDb?btn('undo','Undo','reset','subtle-button'):''}${btn('add-web','Website','web','subtle-button')}${btn('add-image','Image','image','subtle-button')}${btn('add-note','Note','plus','subtle-button')}</div></header>
   <div class="atlas-stage-body"><div class="layer-workspace"><div class="layer-toolbar">${curated?`<div class="atlas-segment">${atlasButton('selected','Selected · '+items.filter(x=>collectionIncludes(x)).length,null,`aria-pressed="${!atlasState.all}"`)}${atlasButton('collected','Collected · '+items.length,null,`aria-pressed="${atlasState.all}"`)}</div>${atlasButton(atlasState.arrange?'original':'arrange',atlasState.arrange?'Reset to original':'Arrange','drag',`aria-pressed="${atlasState.arrange}"`)}`:`<div class="atlas-segment">${atlasButton('original','Original',null,`aria-pressed="${!atlasState.arrange}"`)}${atlasButton('arrange','My arrangement',null,`aria-pressed="${atlasState.arrange}"`)}</div>${atlasButton('show-all',atlasState.all?'All ideas':'Key ideas',null,`aria-pressed="${atlasState.all}" title="Toggle set-aside ideas"`)}`}</div>${atlasCanvas(items)}<div class="layer-caption">${atlasState.arrange?'Drag a card to arrange your thoughts. Original stays intact.':curated?'Selected ideas and their sources. Open a record to refine the collection.':'Original sequence · select a card to open its record.'}</div></div>
   <aside class="atlas-drawer" aria-label="Reference details and assistant"><div class="drawer-tabs">${atlasButton('material','Record','note',`aria-pressed="${atlasState.panel==='material'}"`)}${atlasButton('assistant','AI notes','spark',`aria-pressed="${atlasState.panel==='assistant'}"`)}</div><div class="drawer-scroll">${state.form?`<div class="drawer-form">${addForm()}</div>`:atlasState.panel==='assistant'?atlasAssistant():atlasMaterial(v)}</div></aside></div>
  </section>`;
}
function atlasStoryText() {
  const p=project();return `# ${p.name} — Process story\n\nBuilt from saved project records.\n\n`+stages.map((s,i)=>{
    const items=stageItems(i);return `## 0${i+1} ${s.name}\n\n`+items.filter(v=>!v.archived).map(v=>{
      const source=p.items.find(x=>x.id===v.from);return `### ${v.title}\n${atlasKinds[v.kind]} · ${v.time}\n\n${v.body||''}\n${v.url?'\nSource: '+v.url+'\n':''}${source?'\nConnected to: '+source.title+(source.url?' ('+source.url+')':'')+'\n':''}`;
    }).join('\n')+(items.some(v=>v.archived)?'\nSet aside: '+items.filter(v=>v.archived).map(v=>v.title).join('; ')+'\n':'');
  }).join('\n');
}
function story() {
  const p=project();
  return `<section class="atlas-story"><header class="atlas-page-heading"><div><span class="atlas-eyebrow">FROM EVIDENCE TO DIRECTION</span><h1>The choices behind ${esc(p.name)}.</h1><p>A project story, anchored to its original records.</p></div>${atlasButton('export-story','Export story','download')}</header><div class="story-journey">${stages.map((s,i)=>{
    const all=stageItems(i),items=all.filter(v=>!v.archived),decision=items.find(v=>v.kind==='decision'),lead=decision||items[0],sources=items.filter(v=>v!==lead),from=p.items.find(v=>v.id===lead?.from);
    return `<article class="story-phase"><div class="story-phase-marker"><span>0${i+1}</span><button data-stage="${i}">${s.name}${icon('chevron')}</button></div><div class="story-phase-content"><div class="story-type">${decision?'A TURNING POINT':lead?'AN OBSERVATION':'AN OPEN CHAPTER'}</div><h2>${esc(lead?.title||s.goal)}</h2><p>${esc(atlasExcerpt(lead?.body||'This chapter begins with the first record you collect.',330))}</p>${lead?`<button class="story-read" data-item="${esc(lead.id)}">Read the original record ${icon('chevron')}</button>`:`<button class="story-read" data-stage="${i}">Begin this chapter ${icon('plus')}</button>`}${from?`<div class="story-source"><span>Grew from</span><button data-item="${esc(from.id)}">${icon(from.kind)}${esc(from.title)}${icon('back')}</button></div>`:''}<div class="story-evidence">${sources.map(v=>`<button data-item="${esc(v.id)}">${atlasThumb(v)}<span><small>${atlasKinds[v.kind]}</small>${esc(v.title)}</span>${icon('chevron')}</button>`).join('')}</div>${all.some(v=>v.archived)?`<button class="story-read" data-atlas-action="open-archive" data-stage-target="${i}">${all.filter(v=>v.archived).length} ideas set aside · view archive</button>`:''}</div></article>`;
  }).join('')}</div><footer class="story-ending"><div>${icon('layers')}<span>Four stages. A trace of your own.</span></div>${atlasButton('signature','View Signature','decision')}</footer></section>`;
}
function bindAtlas() {
  if(atlasResize){atlasResize.disconnect();atlasResize=null;}
  const canvas=$('[data-atlas-canvas]');if(!canvas)return;
  const world=$('.atlas-world',canvas),w=+world.dataset.width,h=+world.dataset.height;
  let base=1;
  const layout=()=>{base=Math.min((canvas.clientWidth-26)/w,(canvas.clientHeight-32)/h,1.15);base=Math.max(.18,base);const scale=base*atlasState.zoom;world.style.transform=`translate(${(canvas.clientWidth-w*scale)/2+atlasState.panX}px,${(canvas.clientHeight-h*scale)/2+atlasState.panY}px) scale(${scale})`;const out=$('.zoom-value',canvas);if(out)out.textContent=Math.round(atlasState.zoom*100)+'%';};
  canvas.atlasLayout=layout;atlasResize=new ResizeObserver(layout);atlasResize.observe(canvas);layout();
  let drag=null;
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.target.closest('.canvas-tools,.map-stage-label'))return;
    const card=e.target.closest('[data-atlas-node]');
    if(card&&(!atlasState.arrange||canvas.dataset.global==='true'))return;
    drag={x:e.clientX,y:e.clientY,node:card,left:card?parseFloat(card.style.left):atlasState.panX,top:card?parseFloat(card.style.top):atlasState.panY,moved:false};
    if(!card)canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)<4&&!drag.moved)return;drag.moved=true;canvas.setPointerCapture(e.pointerId);
    if(drag.node){const s=base*atlasState.zoom;drag.node.style.left=Math.max(100,Math.min(w-100,drag.left+dx/s))+'px';drag.node.style.top=Math.max(95,Math.min(h-95,drag.top+dy/s))+'px';drag.node.classList.add('dragging');const ns=[...world.querySelectorAll('[data-atlas-node]')].map(el=>({v:project().items.find(v=>v.id===el.dataset.atlasNode),x:parseFloat(el.style.left),y:parseFloat(el.style.top)}));const g=atlasGeometry(ns.map(n=>n.v),canvas.dataset.global==='true',true);g.nodes=ns;g.width=w;g.height=h;g.edges=g.edges.map(edge=>({...edge,a:ns.find(n=>n.v.id===edge.a.v.id),b:ns.find(n=>n.v.id===edge.b.v.id)}));$('.atlas-lines',world).outerHTML=atlasLinks(g);
    }else{atlasState.panX=drag.left+dx;atlasState.panY=drag.top+dy;layout();}
  });
  const end=()=>{if(!drag)return;if(drag.moved){atlasSuppressClick=true;setTimeout(()=>{atlasSuppressClick=false;},100);if(drag.node){const v=project().items.find(v=>v.id===drag.node.dataset.atlasNode);v.position={x:parseFloat(drag.node.style.left),y:parseFloat(drag.node.style.top)};save();drag.node.classList.remove('dragging');}}drag=null;};
  canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
  canvas.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey||e.metaKey)atlasState.zoom=Math.max(.6,Math.min(2.4,atlasState.zoom-e.deltaY*.004));else{atlasState.panX-=e.deltaX;atlasState.panY-=e.deltaY;}layout();},{passive:false});
  canvas.addEventListener('keydown',e=>{if(e.target!==canvas)return;if(e.key==='Home'){atlasState.zoom=1;atlasState.panX=atlasState.panY=0;layout();e.preventDefault();}if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){atlasState.panX+=e.key==='ArrowLeft'?35:e.key==='ArrowRight'?-35:0;atlasState.panY+=e.key==='ArrowUp'?35:e.key==='ArrowDown'?-35:0;layout();e.preventDefault();}});
}
document.addEventListener('click',e=>{
  const node=e.target.closest('[data-atlas-node],[data-atlas-select]'),el=e.target.closest('[data-atlas-action]');
  if(!node&&!el)return;e.stopImmediatePropagation();
  if(node){if(atlasSuppressClick)return;const id=node.dataset.atlasNode||node.dataset.atlasSelect;atlasState.panel='material';if(['work','workflow-stage'].includes(state.screen)){state.item=id;state.form=null;if(state.screen==='workflow-stage')collectionSetHash(collectionPath(state.stage,id));render();}else{atlasState.zoom=1;atlasState.panX=atlasState.panY=0;openItem(id);}return;}
  const a=el.dataset.atlasAction,v=currentItem();
  if(a==='collections-back'){collectionNavigate('#/workflow');return;}
  if(a==='selected'||a==='collected'){atlasState.all=a==='collected';render();return;}
  if(a==='curate'&&v){const included=collectionIncludes(v);mutate(()=>{v.curated=!included;if(v.curated)v.archived=false;atlasLog(included?'Removed from curated collection':'Kept in curated collection',[v.id]);},included?'Removed from selection. Original record remains in Collected.':'Kept in the stage collection.');return;}
  if(['folders','map'].includes(a)){atlasState.view=a;atlasState.zoom=1;atlasState.panX=atlasState.panY=0;render();return;}
  if(['material','assistant'].includes(a)){atlasState.panel=a;state.form=null;render();return;}
  if(a==='original'||a==='arrange'){atlasState.arrange=a==='arrange';atlasState.zoom=1;atlasState.panX=atlasState.panY=0;render();return;}
  if(a==='show-all'){atlasState.all=!atlasState.all;render();return;}
  if(['zoom-in','zoom-out','fit'].includes(a)){if(a==='fit'){atlasState.zoom=1;atlasState.panX=atlasState.panY=0;}else atlasState.zoom=Math.max(.6,Math.min(2.4,atlasState.zoom+(a==='zoom-in'?.2:-.2)));$('[data-atlas-canvas]')?.atlasLayout?.();return;}
  if(a==='apply-link'){const target=project().items.find(x=>x.id===el.dataset.target),source=project().items.find(x=>x.id===el.dataset.source);if(atlasCanLink(target,source))mutate(()=>{target.from=source.id;atlasLog('Confirmed a suggested source connection',[target.id,source.id]);},'Connection applied to the canvas.');return;}
  if(a==='synthesize'){const items=stageItems(state.stage).filter(x=>!x.archived&&(state.screen!=='workflow-stage'||collectionIncludes(x)));if(!items.length)return;const note={id:uid(),stage:state.stage,kind:'note',title:stages[state.stage].name+' · working synthesis',body:'Collected observations\n\n'+items.map(x=>'• '+x.title+'\n'+atlasExcerpt(x.body,240)+(x.url?'\n'+x.url:'')).join('\n\n')+'\n\nWhat I am taking forward\n[Add your interpretation here.]',from:items[0].id,time:time()};mutate(()=>{project().items.push(note);state.item=note.id;atlasState.panel='material';atlasLog('Created an editable synthesis from '+items.length+' records',[note.id,...items.map(x=>x.id)]);},'Synthesis created. Add your interpretation before treating it as a decision.');return;}
  if(a==='archive'&&v){mutate(()=>{v.archived=!v.archived;atlasLog(v.archived?'Set a record aside':'Restored a record',[v.id]);},v.archived?'Record restored.':'Record set aside. Use All ideas to see it.');return;}
  if(a==='delete'&&v){mutate(()=>{project().items=project().items.filter(x=>x.id!==v.id);project().items.forEach(x=>{if(x.from===v.id)delete x.from;});state.item=stageItems(state.stage)[0]?.id;atlasLog('Deleted a record',[v.id]);},'Record deleted. Undo is available.');return;}
  if(a==='decision'&&v){state.form='decision';atlasState.panel='material';render();return;}
  if(a==='export-story'){download(project().name+'-process-story.md',atlasStoryText(),'text/markdown');return;}
  if(a==='signature'){state.screen='overview';state.merged=true;collectionSetHash('#/overview');render();return;}
  if(a==='open-archive'){atlasState.all=true;enterStage(+el.dataset.stageTarget);return;}
},true);
document.addEventListener('submit',e=>{
  if(e.target.id!=='atlas-edit-form')return;e.preventDefault();e.stopImmediatePropagation();
  const data=new FormData(e.target),v=project().items.find(x=>x.id===e.target.dataset.id);if(!v)return;
  const title=String(data.get('title')).trim(),source=project().items.find(x=>x.id===data.get('from'));
  if(!title)return;if(['web','video','file'].includes(v.kind)&&!atlasSafeURL(data.get('url'))){notify('Enter a valid http or https address.');return;}
  if(source&&!atlasCanLink(v,source)){notify('This connection would create a circular source chain.');return;}
  mutate(()=>{v.title=title;v.body=String(data.get('body'));v.stage=+data.get('stage');v.from=source?.id;if(['web','video','file'].includes(v.kind)){const next=atlasSafeURL(data.get('url'));if(next!==v.url){delete v.preview;thoughtState.metadata.delete(v.id);}v.url=next;}state.stage=v.stage;if(state.screen==='workflow-stage')collectionSetHash(collectionPath(v.stage,v.id));atlasLog('Edited '+title,[v.id]);},'Record and connections saved.');
},true);

/* Curated collections live inside Workflow; source records remain in the project. */
function collectionIncludes(v,items=project().items) {
  if(v.archived)return false;
  if(typeof v.curated==='boolean')return v.curated;
  if(v.kind==='decision'||v.from||items.some(x=>!x.archived&&x.curated!==false&&x.from===v.id))return true;
  const body=String(v.body||'').trim();
  if(!body||/^(https?:\/\/\S+|\[.*\]|todo|untitled)$/i.test(body))return false;
  return body.length>=(v.kind==='note'?20:45);
}
function collectionReason(v) {
  if(v.archived)return 'Set aside. The original record is still saved.';
  if(v.curated===true)return 'Selected by you for this stage.';
  if(v.curated===false)return 'Removed from the selection; kept in the collected archive.';
  if(v.kind==='decision')return 'Suggested because it records a design decision.';
  if(v.from||project().items.some(x=>!x.archived&&x.from===v.id))return 'Suggested because it carries a source relationship.';
  return collectionIncludes(v)?'Suggested from your written observations. You choose what stays.':'No developed observation yet. Add your thinking, or choose to keep it.';
}
function collectionPath(stage,id) {
  return '#/workflow/'+stages[stage].name.toLowerCase()+(id?'?trace='+encodeURIComponent(id):'');
}
function collectionRoute(hash) {
  const [path,query='']=String(hash||'').split('?'),parts=path.replace(/^#\/?/,'').split('/');
  if(parts[0]==='workflow'){
    const stage=stages.findIndex(s=>s.name.toLowerCase()===parts[1]);
    return stage<0?{screen:'workflow'}:{screen:'workflow-stage',stage,item:new URLSearchParams(query).get('trace')};
  }
  return {screen:parts[0]==='story'?'story':'overview'};
}
function collectionSetHash(hash) {if(typeof window!=='undefined'&&location.hash!==hash)history.pushState(null,'',hash);}
function collectionApplyRoute(route) {
  focusToken++;state.screen=route.screen;state.form=null;state.mobile=false;thoughtState.mediaForm=false;
  if(route.screen==='workflow-stage'){
    state.stage=route.stage;
    const items=stageItems(route.stage),target=items.find(v=>v.id===route.item);
    state.item=(target||items.find(x=>collectionIncludes(x)))?.id;
    thoughtState.folder=null;
    atlasState.all=!!target&&!collectionIncludes(target);atlasState.panel='material';
    atlasState.zoom=1;atlasState.panX=atlasState.panY=0;
  }
}
function collectionNavigate(hash) {collectionSetHash(hash);collectionApplyRoute(collectionRoute(hash));render();}
function enterWorkflowStage(stage,id) {collectionNavigate(collectionPath(stage,id));}
function collectionInitRoute() {if(typeof location!=='undefined'&&location.hash)collectionApplyRoute(collectionRoute(location.hash));}
function collectionDrawing(items,stage) {
  if(!items.length)return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="52" r=".6" fill="currentColor"/></svg>';
  const graph=buildTraceTopology(items,strataPosition,seed()+stage*117);
  return `<svg viewBox="4 14 92 82" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round">${graph.edges.filter(e=>e.kind!=='return').map(e=>{
    const a=graph.vertices[e.a],b=graph.vertices[e.b];
    return `<path d="M${a.u} ${a.v} C${e.c1.u} ${e.c1.v} ${e.c2.u} ${e.c2.v} ${b.u} ${b.v}" stroke-width="${e.kind==='source'?.42:.12+e.width*.25}" opacity="${Math.min(.8,e.opacity+ .18)}"/>`;
  }).join('')}</g><g fill="currentColor">${graph.vertices.filter(v=>v.record).map(v=>`<circle cx="${v.u}" cy="${v.v}" r=".7"/>`).join('')}</g></svg>`;
}
function collectionFolio(stage) {
  const s=stages[stage],all=stageItems(stage),items=all.filter(v=>collectionIncludes(v)),refs=items.filter(v=>['web','image','video','file'].includes(v.kind)),lead=items.find(v=>v.kind==='decision')||items.find(v=>v.kind==='note')||items[0];
  const featured=refs.find(v=>v.kind==='image')||refs[0]||lead;
  return `<article class="collection-folio" style="--folio-order:${stage}"><button class="folio-object" data-workflow-stage="${stage}" aria-label="Open ${s.name} collection, ${items.length} selected records">
    <span class="folio-tab">0${stage+1}</span><span class="folio-rear"></span>
    <span class="folio-insert insert-back"><span class="insert-type">${featured?atlasKinds[featured.kind]:'NEW COLLECTION'}</span>${featured?atlasThumb(featured):'<span class="insert-blank"></span>'}<span class="insert-title">${esc(featured?.title||'A place for your first thought.')}</span></span>
    <span class="folio-insert insert-front"><span class="insert-type">${lead?.kind==='decision'?'DIRECTION':'OBSERVATION'}</span><span class="insert-title">${esc(lead?.title||'An open chapter')}</span><span class="insert-lines"><i></i><i></i><i></i></span></span>
    <span class="folio-cover"><span class="folio-topline"><span>PHASE 0${stage+1}</span><span>${String(items.length).padStart(2,'0')} SELECTED</span></span><span class="folio-art">${collectionDrawing(items,stage)}</span><span class="folio-cover-title">${s.name}</span><span class="folio-bottomline"><span>${['Research & observations','Framing & decisions','Studies & iterations','Outcomes & evidence'][stage]}</span>${icon('chevron')}</span></span>
  </button><div class="folio-caption"><span>${refs.length} source${refs.length===1?'':'s'}<span class="caption-dot">·</span>${items.length-refs.length} thought${items.length-refs.length===1?'':'s'}</span><span>${all.length} collected</span></div></article>`;
}
function workflow() {
  const all=project().items,selected=all.filter(v=>collectionIncludes(v));
  return `<section class="collection-overview"><header class="collection-header"><div><span class="collection-kicker">WORKFLOW / SELECTED ARCHIVE</span><h1>What moved the<br>project forward.</h1><p>References, observations, and decisions worth keeping.</p></div><div class="collection-counter"><strong>${String(selected.length).padStart(2,'0')}</strong><span>selected traces<br>across four stages</span></div></header>
  <div class="collection-shelf">${stages.map((s,i)=>collectionFolio(i)).join('')}</div><footer class="collection-footer"><span><i></i>Open a collection to follow its thinking.</span><span>Original records stay in Collected.</span></footer></section>`;
}
document.addEventListener('click',e=>{
  const folder=e.target.closest('[data-workflow-stage]');
  if(folder){e.stopImmediatePropagation();atlasState.arrange=false;enterWorkflowStage(+folder.dataset.workflowStage);return;}
  const nav=e.target.closest('.tabs [data-action]');
  if(nav&&['overview','workflow','story'].includes(nav.dataset.action)){e.stopImmediatePropagation();collectionNavigate('#/'+nav.dataset.action);return;}
},true);
if(typeof window!=='undefined')window.addEventListener('hashchange',()=>{collectionInitRoute();render();});

/* A composed Workflow archive and visual recall for the live process. */
const thoughtState={folder:null,hoverId:null,metadata:new Map(),pending:new Set(),mediaForm:false};
Object.assign(atlasKinds,{video:'Video',file:'Document'});
Object.assign(icons,{video:'M3 5h13v14H3zM16 10l5-3v10l-5-3M7 9l5 3-5 3Z',file:'M14 2H5v20h14V7l-5-5ZM14 2v6h5M8 13h8M8 17h6'});
const visualReferenceDemo={id:'example-ted-slime',kind:'video',title:'What humans can learn from semi-intelligent slime',url:'https://www.youtube.com/watch?v=2UxGrde1NDA',poster:'ted-slime-reference.jpg',publisher:'TED · Heather Barnett',body:'An artist explores slime mould and self-organising systems. A visual reference for branching, connection, and growth.',time:'',demo:true};
function recallReference(v) {
  const mediaKinds=['image','web','video','file'];
  if(mediaKinds.includes(v.kind))return {record:v,relation:'original'};
  const seen=new Set([v.id]);let source=project().items.find(x=>x.id===v.from);
  while(source&&!seen.has(source.id)){seen.add(source.id);if(mediaKinds.includes(source.kind))return {record:source,relation:'linked'};source=project().items.find(x=>x.id===source.from);}
  if(v.kind!=='decision'){
    const reference=project().items.find(x=>x.stage===v.stage&&['web','video'].includes(x.kind)&&!x.archived);
    if(reference)return {record:reference,relation:'related'};
  }
  return {record:{...visualReferenceDemo,stage:v.stage},relation:'example'};
}
function recallSourceURL(v){const r=recallReference(v).record;return previewSafeURL(v.url||r.url)||'';}
function thoughtGroups(items,allItems=project().items) {
  const kept=items.filter(v=>collectionIncludes(v,allItems));
  const labels=[['context','Starting point','The question that opened this stage'],['research','Sources & evidence','References with a reason to stay'],['visual','Visual studies','Images, films and material explorations'],['insight','Observations','Ideas developed from the material'],['direction','Direction','Decisions carried into the next stage']];
  const buckets=new Map(labels.map(([id,title,purpose])=>[id,{id,title,purpose,items:[]}]));
  kept.forEach(v=>{let id=v.kind==='decision'?'direction':v.kind==='image'||v.kind==='video'?'visual':v.kind==='web'||v.kind==='file'?'research':buckets.get('context').items.length?'insight':'context';buckets.get(id).items.push(v);});
  const groups=[...buckets.values()].filter(g=>g.items.length);
  groups.forEach((g,i)=>{g.index=i;g.x=groups.length===1?50:i%2?69:28;g.y=groups.length<=2?39+i*23:22+Math.floor(i/2)*30+(i%2?12:0);});
  const byItem=new Map(groups.flatMap(g=>g.items.map(v=>[v.id,g.id]))),edges=[];
  groups.forEach((b,i)=>{const sources=[...new Set(b.items.map(v=>byItem.get(v.from)).filter(id=>id&&id!==b.id))];if(sources.length)sources.forEach(id=>edges.push({a:id,b:b.id,source:true}));else if(i)edges.push({a:groups[i-1].id,b:b.id,source:false});});
  return {groups,edges,kept};
}
function thoughtFolder(g) {
  const cover=g.items.find(v=>v.kind==='image')||g.items.find(v=>v.preview?.image)||g.items[0];
  return `<button class="thought-folder ${thoughtState.folder===g.id?'is-selected':''}" data-thought-folder="${g.id}" style="left:${g.x}%;top:${g.y}%" aria-label="Open ${esc(g.title)} folder, ${g.items.length} records" aria-pressed="${thoughtState.folder===g.id}"><span class="thought-tab">${String(g.index+1).padStart(2,'0')}</span><span class="thought-back"></span><span class="thought-paper">${cover?.kind==='image'?`<img src="${esc(cover.src)}" alt="">`:icon(cover?.kind||'note')}<i></i><i></i></span><span class="thought-front"><span class="thought-folder-meta">${g.items.length} ${g.items.length===1?'RECORD':'RECORDS'}<span>${[...new Set(g.items.map(v=>v.kind))].map(k=>icon(k)).join('')}</span></span><strong>${g.title}</strong><span class="thought-folder-foot">${esc(atlasExcerpt(g.items[0].title,34))}${icon('chevron')}</span></span></button>`;
}
function thoughtChainStage() {
  const data=thoughtGroups(stageItems(state.stage));
  if(!data.groups.some(g=>g.id===thoughtState.folder)){const linked=data.groups.find(g=>g.items.some(v=>v.id===state.item));thoughtState.folder=(linked||data.groups[0])?.id;}
  const group=data.groups.find(g=>g.id===thoughtState.folder),selected=group?.items.find(v=>v.id===state.item)||group?.items[0];
  if(selected)state.item=selected.id;
  return `<section class="thought-stage"><header class="thought-stage-header"><div>${atlasButton('collections-back','Workflow','back')}<span>/</span><small>0${state.stage+1}</small><h1>${stages[state.stage].name}</h1></div><span class="thought-stage-count">${data.groups.length} folders · ${data.kept.length} selected records</span></header><div class="thought-stage-layout"><div class="thought-chain"><div class="chain-introduction"><span class="collection-kicker">A COMPOSED THREAD</span><p>From an opening question to a direction worth keeping.</p></div><div class="thought-chain-board" aria-label="Curated ${stages[state.stage].name} folder chain"><svg class="thought-connections" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${data.edges.map(e=>{const a=data.groups.find(g=>g.id===e.a),b=data.groups.find(g=>g.id===e.b);return `<path class="${e.source?'source-link':'reading-link'}" d="M${a.x} ${a.y} C${a.x+18} ${a.y+1},${b.x-18} ${b.y-3},${b.x} ${b.y}"/><circle cx="${(a.x+b.x)/2}" cy="${(a.y+b.y)/2}" r=".35"/>`;}).join('')}</svg>${data.groups.map(thoughtFolder).join('')}${!data.groups.length?'<div class="thought-empty"><h2>Room for a considered idea.</h2><p>Notes, decisions and annotated sources will form this stage’s collection.</p><button data-process-stage="'+state.stage+'">Open the process canvas '+icon('chevron')+'</button></div>':''}</div><footer class="thought-chain-footer"><span><i></i>Source connection</span><span><i class="reading-order"></i>Reading order</span><span class="chain-archive-count">${stageItems(state.stage).length-data.kept.length} other records stay in Overview</span></footer></div><aside class="thought-source-pane" aria-label="Selected folder and source preview">${thoughtSourcePane(group,selected)}</aside></div></section>`;
}
function thoughtSourcePane(group,v) {
  if(!group)return '<div class="thought-pane-empty"><span>SOURCE PREVIEW</span><p>Open a folder to recall the material behind the idea.</p></div>';
  return `<div class="thought-folder-summary"><span class="collection-kicker">${icon('folder')} FOLDER ${String(group.index+1).padStart(2,'0')}</span><h2>${group.title}</h2><p>${group.purpose}</p></div><div class="thought-record-strip" aria-label="Records in ${esc(group.title)}">${group.items.map(x=>`<button data-thought-record="${esc(x.id)}" class="${x.id===v?.id?'is-current':''}" aria-pressed="${x.id===v?.id}">${icon(x.kind)}<span>${esc(x.title)}</span><small>${x.time}</small></button>`).join('')}</div>${v?sourceRecall(v,'workflow'):''}`;
}
function previewSafeURL(raw){return atlasSafeURL(raw);}
function sourcePreviewEndpoint(){const endpoint=typeof window!=='undefined'?window.TRACE_CONFIG?.previewEndpoint:'';return typeof endpoint==='string'?endpoint.trim():'';}
function videoEmbed(raw) {
  try{const u=new URL(raw);if(['www.youtube.com','youtube.com','youtu.be','www.youtube-nocookie.com'].includes(u.hostname)){const id=u.hostname==='youtu.be'?u.pathname.slice(1):u.searchParams.get('v')||u.pathname.split('/').pop();return /^[a-zA-Z0-9_-]{11}$/.test(id)?'https://www.youtube-nocookie.com/embed/'+id:'';}if(['vimeo.com','www.vimeo.com'].includes(u.hostname)&&/^\/\d+$/.test(u.pathname))return 'https://player.vimeo.com/video'+u.pathname;}catch{}return '';}
function sourceVisual(v,context='overview') {
  const url=previewSafeURL(v.url||v.src),meta=v.preview||thoughtState.metadata.get(v.id),title=esc(v.title);
  if(v.kind==='image'&&v.src)return `<a class="source-image-link" href="${esc(v.src)}" target="_blank" rel="noopener noreferrer"><img class="source-real-image" src="${esc(v.src)}" alt="${title}"><span>${icon('external')}Open image</span></a>`;
  if(v.kind==='video'){
    if(v.poster&&url)return `<a class="source-video-poster" href="${esc(url)}" target="_blank" rel="noopener noreferrer"><img src="${esc(v.poster)}" alt="Video cover: ${title}"><span class="video-publisher">${esc(v.publisher||'VIDEO REFERENCE')}</span><span class="video-cover-play" aria-hidden="true">${icon('play')}</span><span class="video-cover-caption">Watch original video ${icon('external')}</span></a>`;
    const embed=videoEmbed(url);if(embed)return `<iframe class="source-video" title="${title}" src="${esc(embed)}" allow="fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" loading="lazy" allowfullscreen></iframe>`;
    if(url&&/\.(mp4|webm|ogg)(\?|$)/i.test(url))return `<video class="source-video" src="${esc(url)}" ${meta?.image?'poster="'+esc(meta.image)+'"':''} controls preload="metadata"></video>`;
  }
  if(v.kind==='web'&&url){
    const image=meta?.image?previewSafeURL(meta.image)||(/^data:image\/(png|jpeg|webp);base64,/.test(meta.image)?meta.image:''):'';
    if(image)return `<div class="source-web-cover"><img src="${esc(image)}" alt="Website cover for ${title}"><span>${meta.userCapture?'Saved capture':'Website cover'}${meta.capturedAt?' · '+new Date(meta.capturedAt).toLocaleDateString('en-GB',{day:'2-digit',month:'short'}):''}</span></div>`;
    if(meta?.embeddable)return `<div class="source-live-frame"><iframe src="${esc(url)}" title="Preview ${title}" loading="lazy" sandbox="allow-scripts allow-same-origin" referrerpolicy="no-referrer"></iframe><span>Live website</span></div>`;
    return `<div class="source-web-fallback" data-source-meta="${esc(v.id)}"><img src="flow-study.png" alt="Related TRACE material study"><span>${meta?.unavailable||!sourcePreviewEndpoint()?'Related material · open source below':'Related material · loading website cover'}</span></div>`;
  }
  if(v.kind==='file'&&url&&/\.pdf(\?|$)/i.test(url))return `<iframe class="source-document" src="${esc(url)}#toolbar=0" title="${title}" loading="lazy"></iframe>`;
  if(v.kind==='file'||v.kind==='video')return `<div class="source-document-cover">${icon(v.kind)}<span>${v.kind==='video'?'VIDEO REFERENCE':'SAVED DOCUMENT'}</span><strong>${title}</strong></div>`;
  return `<div class="source-note-preview"><span>${v.kind==='decision'?'A DIRECTION TO KEEP':'FROM THE WORKING NOTES'}</span><p>${esc(atlasExcerpt(v.body,230))}</p></div>`;
}
function sourceRecall(v,context='overview') {
  const reference=context==='overview'?recallReference(v):{record:v,relation:'original'},media=reference.record,meta=media.preview||thoughtState.metadata.get(media.id),url=context==='overview'?recallSourceURL(v):previewSafeURL(v.url),source=project().items.find(x=>x.id===v.from);
  const related=reference.relation!=='original';
  return `<article class="source-recall" data-preview-record="${esc(v.id)}" data-preview-source="${esc(media.id)}"><div class="source-visual">${sourceVisual(media,context)}</div><div class="source-recall-text"><div class="source-recall-meta"><span>${atlasKinds[v.kind]||'Record'} / ${stages[v.stage].name}</span><time>${v.time}</time></div><h3>${esc(v.title)}</h3>${related?`<div class="related-source-title"><small>${reference.relation==='example'?'EXAMPLE VIDEO':reference.relation==='linked'?'CONNECTED SOURCE':'RELATED REFERENCE'}</small><strong>${esc(media.title)}</strong></div>`:''}${url?`<span class="source-domain">${icon(media.kind==='video'?'video':'web')}${esc(url.replace(/^https?:\/\//,''))}</span>`:''}${!['note','decision'].includes(v.kind)?`<p>${esc(atlasExcerpt(v.body||meta?.description||'A saved source in this project.',context==='overview'?140:220))}</p>`:related?`<p class="source-description">${esc(atlasExcerpt(media.body||meta?.description||'',120))}</p>`:''}${source?`<button class="source-origin" data-thought-source="${esc(source.id)}">${icon('back')}${esc(atlasExcerpt(source.title,48))}</button>`:''}<div class="source-recall-actions">${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${media.kind==='video'?'Open video':'Open website'}${icon('external')}</a>`:''}<button data-process-record="${esc(v.id)}">${context==='overview'?'Open record':'View in process'}${icon('chevron')}</button></div>${context==='workflow'?`<button class="remove-workflow" data-thought-remove="${esc(v.id)}">Remove from this collection</button>`:''}</div></article>`;
}
function overviewPreviewMarkup() {
  return `<div class="overview-preview-heading"><span>SOURCE PREVIEW</span>${icon('external')}</div><div class="overview-preview-body"></div>`;
}
function hideOverviewPreview() {
  thoughtState.hoverId=null;
  const panel=$('.overview-preview'),root=$('.overview-preview-body');
  if(panel)panel.hidden=true;
  if(root)root.innerHTML='';
}
function updateOverviewPreview(v) {
  if(!v||state.screen!=='overview'||state.merged){hideOverviewPreview();return;}
  const panel=$('.overview-preview'),root=$('.overview-preview-body');if(!panel||!root)return;
  thoughtState.hoverId=v.id;panel.hidden=false;
  if(root.querySelector('[data-preview-record]')?.dataset.previewRecord!==v.id)root.innerHTML=sourceRecall(v,'overview');
  requestSourcePreview(v);
}
async function requestSourcePreview(v) {
  const media=recallReference(v).record;if(media.id!==v.id){requestSourcePreview(media);return;}
  if(v.kind!=='web'||v.preview?.image||thoughtState.pending.has(v.id)||thoughtState.metadata.has(v.id))return;
  const url=previewSafeURL(v.url);if(!url)return;thoughtState.pending.add(v.id);
  try{
    const endpoint=sourcePreviewEndpoint();if(!endpoint){thoughtState.metadata.set(v.id,{unavailable:true,staticHosting:true});return;}
    const target=new URL(endpoint,document.baseURI);if(!['http:','https:'].includes(target.protocol))throw Error();target.searchParams.set('url',url);
    const res=await fetch(target.href,{credentials:'omit',signal:AbortSignal.timeout(8000)});if(!res.ok)throw Error();const meta=await res.json();
    thoughtState.metadata.set(v.id,meta);if(meta.image){v.preview={...meta,capturedAt:new Date().toISOString()};save();}
  }catch{thoughtState.metadata.set(v.id,{unavailable:true});}
  finally{thoughtState.pending.delete(v.id);document.querySelectorAll('[data-preview-record]').forEach(el=>{if(el.dataset.previewRecord===v.id||el.dataset.previewSource===v.id){const box=el.querySelector('.source-visual');if(box)box.innerHTML=sourceVisual(v);const desc=el.querySelector('.source-description');if(desc)desc.textContent=atlasExcerpt(v.preview?.description||thoughtState.metadata.get(v.id)?.description||'',140);}});}
}
function bindThoughtChains() {
  document.querySelectorAll('[data-preview-record]').forEach(el=>{const v=project().items.find(x=>x.id===el.dataset.previewRecord);if(v)requestSourcePreview(v);});
  const heading=$('.atlas-add-tools');if(state.screen==='work'&&heading&&!heading.querySelector('[data-thought-media]'))heading.insertAdjacentHTML('beforeend','<button class="subtle-button" data-thought-media>'+icon('video')+'Media</button>');
  if(state.screen==='work'&&thoughtState.mediaForm){const pane=$('.drawer-scroll');if(pane)pane.innerHTML=thoughtMediaForm();}
}
function thoughtMediaForm() {return `<form id="thought-media-form" class="thought-media-form"><span class="collection-kicker">SAVE A SOURCE</span><h2>Video or document.</h2><label>Type<select name="kind"><option value="video">Video / film</option><option value="file">Document / file</option></select></label><label>Title<input name="title" maxlength="150" required></label><label>Source URL<input name="url" type="url" required placeholder="https://…"></label><label>Your observation<textarea name="body" rows="5" placeholder="What does this bring to the project?"></textarea></label><button class="atlas-save" type="submit">Save to ${stages[state.stage].name}</button><button type="button" data-thought-media-cancel>Cancel</button></form>`;}
document.addEventListener('click',e=>{
  const folder=e.target.closest('[data-thought-folder]'),record=e.target.closest('[data-thought-record]'),original=e.target.closest('[data-process-record],[data-process-stage]'),source=e.target.closest('[data-thought-source]'),remove=e.target.closest('[data-thought-remove]'),media=e.target.closest('[data-thought-media],[data-thought-media-cancel]');
  if(!folder&&!record&&!original&&!source&&!remove&&!media)return;e.stopImmediatePropagation();
  if(folder){thoughtState.folder=folder.dataset.thoughtFolder;const g=thoughtGroups(stageItems(state.stage)).groups.find(x=>x.id===thoughtState.folder);state.item=g?.items[0]?.id;collectionSetHash(collectionPath(state.stage,state.item));render();return;}
  if(record){state.item=record.dataset.thoughtRecord;collectionSetHash(collectionPath(state.stage,state.item));render();return;}
  if(source){const v=project().items.find(x=>x.id===source.dataset.thoughtSource);if(v)enterWorkflowStage(v.stage,v.id);return;}
  if(original){const v=project().items.find(x=>x.id===original.dataset.processRecord),stage=v?.stage??+original.dataset.processStage;thoughtState.mediaForm=false;state.screen='overview';collectionSetHash('#/overview');enterStage(stage,v?.id);return;}
  if(remove){const v=project().items.find(x=>x.id===remove.dataset.thoughtRemove);if(v)mutate(()=>{v.curated=false;atlasLog('Removed from Workflow selection',[v.id]);},'Removed from Workflow. The original stays in Overview.');return;}
  if(media){thoughtState.mediaForm=media.hasAttribute('data-thought-media');state.form=null;render();}
},true);
document.addEventListener('submit',e=>{
  if(e.target.id!=='thought-media-form')return;e.preventDefault();e.stopImmediatePropagation();const f=new FormData(e.target),url=previewSafeURL(f.get('url')),title=String(f.get('title')).trim();if(!url||!title){notify('Add a title and a valid http or https URL.');return;}
  const v={id:uid(),stage:state.stage,kind:f.get('kind')==='video'?'video':'file',title,url,body:String(f.get('body')||''),time:time()};
  mutate(()=>{project().items.push(v);state.item=v.id;thoughtState.mediaForm=false;atlasLog('Saved '+atlasKinds[v.kind].toLowerCase(),[v.id]);},'Source saved to the process. Written observations can bring it into Workflow.');
},true);

collectionInitRoute();
render();
