import {bindPan} from './pan.js';
import {denseScene} from './dense.js';

const preference=matchMedia('(prefers-reduced-motion: reduce)');
const reduced=()=>preference.matches||db.reduced;
const maxSvg=24;

// Keep only the current project. Discard old workers and camera updates when
// switching projects. Neither raw events nor user-entered text enter this cache.
let geometry, current, frame, pendingWorker;
function dispose() {
  cancelAnimationFrame(frame);
  frame=0;
  current=null;
  pendingWorker?.terminate();
  pendingWorker=null;
  geometry=null;
  traceGraphCache=null;
}
export function installMotion(weightGraph) {
  const base={buildTraceTopology,drawLinks,bindScene,setRotation,signatureCard,bindAtlas,render};
  const identity=(items,salt)=>JSON.stringify([project().id,salt,items.map(v=>[v.id,v.stage,v.from,v.weight])]);
  function prepare(p) {
    const salt=seed();
    const key=identity(p.items,salt);
    if (geometry?.key===key) return geometry;
    dispose();
    const items=p.items.map(({id,stage,from,weight})=>({id,stage,from,weight}));
    const entry=geometry={key,salt,items};
    if (items.length>maxSvg && typeof Worker!=='undefined') {
      const worker=pendingWorker=new Worker(new URL('./geometry.js',import.meta.url),{type:'module'});
      const positions=stages.map((_,s)=>items.filter(v=>v.stage===s).map((v,i)=>strataPosition(s,i)));
      function finish(graph) {
        worker.terminate();
        if (geometry!==entry) return;
        pendingWorker=null;
        entry.graph=weightGraph(graph,items);
        animateLinks(50);
      }
      worker.onmessage=e=>finish(e.data);
      worker.onerror=()=>finish(base.buildTraceTopology(items,strataPosition,salt));
      worker.postMessage({items,positions,salt});
    }
    return entry;
  }
  buildTraceTopology=(items,position,salt)=>{
    const entry=prepare(project());
    if (!entry.graph) {
      pendingWorker?.terminate();
      pendingWorker=null;
      entry.graph=weightGraph(base.buildTraceTopology(items,position,salt),items);
    }
    return entry.graph;
  };

  // Keep the heavy folded SVG out of the DOM until it is actually requested.
  signatureCard=p=>state.merged ? base.signatureCard(p) : '';
  function toggle(merged) {
    const scene=$('.scene');
    if (!scene || state.merged===merged) return;
    state.merged=merged;
    if (merged && !$('.signature-card',scene)) {
      scene.insertAdjacentHTML('beforeend',base.signatureCard(project()));
      $('.signature-card',scene).getBoundingClientRect();
    }
    scene.classList.toggle('merged',merged);
    $('.segmented [data-action="merge"]').classList.toggle('selected',merged);
    $('.segmented [data-action="unmerge"]').classList.toggle('selected',!merged);
    $('[data-action="replay-growth"]').disabled=merged||!project().items.length;
    const p=project(),count=p.items.filter(v=>v.kind==='decision').length;
    $('.scene-bottom').innerHTML='<span class="scene-gesture">'+icon('drag')+
      (merged?'Your process, composed':'Drag to turn · Hover to unfold · Click to enter')+'</span>'+
      (merged?'<div class="signature-actions">'+btn('export-svg','Export imprint','download','subtle-button')+
      btn('story','Open story','story','subtle-button')+'</div>':
      '<span class="scene-count">'+count+' turning point'+(count===1?'':'s')+' <i></i> '+p.items.length+' trace'+(p.items.length===1?'':'s')+'</span>');
    showTraceContext(null);
    animateLinks(840);
  }
  window.addEventListener('click',e=>{
    const action=e.target.closest('[data-action]')?.dataset.action;
    if (action==='merge'||action==='unmerge') {
      e.stopImmediatePropagation();
      toggle(action==='merge');
    }
    if (action==='replay-growth' && current?.dense && !reduced()) {
      e.stopImmediatePropagation();
      current.dense.restart();
      current.drawing=true;
      animateLinks(100);
    }
  },true);

  bindScene=()=>{
    cancelAnimationFrame(frame);
    frame=0;
    current=null;
    const scene=$('.scene');
    if (scene) {
      const entry=prepare(project());
      const replay=!entry.shown;
      if (!replay) {
        scene.classList.remove('growing');
        scene.classList.add('settled');
      }
      entry.shown=true;
      current={scene,entry,replay,anchors:Array.from(scene.querySelectorAll('.projection-anchor')),
        pendingRotation:true,previous:null,drawing:true};
    }
    base.bindScene();
  };
  setRotation=()=>{
    if (!current) return;
    current.pendingRotation=true;
    animateLinks(800);
  };
  drawLinks=()=>{
    const c=current;
    if (!c || !c.scene.isConnected || document.hidden) return false;
    const {scene,entry}=c;
    if (c.pendingRotation) {
      base.setRotation();
      c.pendingRotation=false;
    }
    if (entry.items.length>maxSvg && !c.dense) {
      if (!entry.graph) return false;
      c.dense=denseScene(scene,entry.graph,c.replay);
    }
    const box=scene.getBoundingClientRect();
    if (!box.width || !box.height) return false;
    const corners=[[],[],[],[]],values=[box.width,box.height,devicePixelRatio];
    for (let i=0;i<c.anchors.length;i++) {
      const r=c.anchors[i].getBoundingClientRect();
      const x=r.left-box.left,y=r.top-box.top;
      values.push(x,y);
      corners[Math.floor(i/4)].push({x,y});
    }
    const hover=scene.querySelector('.plane.is-hovered')?.dataset.stage;
    const changed=!c.previous||values.some((v,i)=>Math.abs(v-c.previous[i])>.015);
    const emphasis=c.hover!==hover||c.pin!==activeTraceId;
    if (!changed && !emphasis && !c.drawing) return false;
    if (changed) c.previous=values;
    c.hover=hover; c.pin=activeTraceId;
    if (c.dense) c.drawing=c.dense.draw(box,corners,performance.now(),reduced(),changed,hover);
    else {base.drawLinks();c.drawing=false;}
    return c.drawing;
  };
  function tick(now) {
    frame=0;
    if (!current?.scene.isConnected || document.hidden) return;
    const more=drawLinks();
    if (!reduced() && (more || now<linksUntil)) frame=requestAnimationFrame(tick);
  }
  animateLinks=(ms=1000)=>{
    if (!current || document.hidden) return;
    linksUntil=Math.max(linksUntil,performance.now()+ms);
    if (!frame) frame=requestAnimationFrame(tick);
  };
  function resume() {
    if (current) {current.previous=null;animateLinks(850);}
  }
  preference.addEventListener('change',resume);
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) {cancelAnimationFrame(frame);frame=0;}
    else resume();
  });

  // Combine precision trackpad deltas into one transform per display frame.
  bindAtlas=()=>{
    base.bindAtlas();
    const canvas=$('[data-atlas-canvas]');
    if (!canvas) return;
    let raf;
    const schedule=()=>{
      if (raf) return;
      raf=requestAnimationFrame(()=>{
        raf=0;
        if (canvas.isConnected) canvas.atlasLayout();
      });
    };
    bindPan(canvas,schedule);
    canvas.addEventListener('wheel',e=>{
      e.stopImmediatePropagation();
      e.preventDefault();
      const unit=e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1;
      if (e.ctrlKey||e.metaKey) {
        const old=atlasState.zoom;
        const zoom=Math.max(.6,Math.min(2.4,old*Math.exp(-e.deltaY*unit*.004)));
        const rect=canvas.getBoundingClientRect();
        const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
        atlasState.panX=x-(x-atlasState.panX)*zoom/old;
        atlasState.panY=y-(y-atlasState.panY)*zoom/old;
        atlasState.zoom=zoom;
      } else {
        atlasState.panX-=e.deltaX*unit;
        atlasState.panY-=e.deltaY*unit;
      }
      schedule();
    },{capture:true,passive:false});
  };
  let previous;
  render=()=>{
    const route=state.screen+'|'+project()?.id+'|'+state.stage;
    base.render();
    if (route!==previous && !reduced()) {
      $('.content')?.animate([{opacity:.76},{opacity:1}],{duration:165,easing:'ease-out'});
    }
    previous=route;
  };
  return dispose;
}
