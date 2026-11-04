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
function workflow() {
  return `<section class="atlas-workflow"><header class="atlas-page-heading"><div><span class="atlas-eyebrow">THE PROJECT, CONNECTED</span><h1>A place for every thought.</h1><p>Four stages. One evolving thread.</p></div><div class="atlas-segment" aria-label="Workflow view">${atlasButton('folders','Folders','folder',`aria-pressed="${atlasState.view==='folders'}"`)}${atlasButton('map','All traces','flow',`aria-pressed="${atlasState.view==='map'}"`)}</div></header>
    ${atlasState.view==='folders'?`<div class="folder-landscape"><svg class="folder-route" viewBox="0 0 1000 390" preserveAspectRatio="none" aria-hidden="true"><path d="M125 160C240 100 230 290 370 235S510 95 620 150S780 300 875 225"/><path class="route-faint" d="M198 161q45-100 94-76m216 104q38 105 102 102m114-101q-13-88 57-97"/>${[125,370,620,875].map((x,i)=>`<circle cx="${x}" cy="${i%2?235:155}" r="4"/>`).join('')}</svg><div class="folder-grid">${stages.map((s,i)=>atlasFolder(i)).join('')}</div></div>`:atlasCanvas(project().items,true)}
    <footer class="atlas-page-footer"><span>${project().items.length} records · ${project().items.filter(v=>v.from).length} source connections</span>${btn('save-template','Reuse this structure','flow','subtle-button')}</footer>
  </section>`;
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
