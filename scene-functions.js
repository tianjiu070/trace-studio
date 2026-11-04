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
