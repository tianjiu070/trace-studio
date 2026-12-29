// Reuse the existing atlas transform and pointer coordinate system. Limit card
// motion to its two endpoints and adjacent paths, and save once on release.
export function bindPan(canvas,schedule) {
  let drag,raf;
  const world=canvas.querySelector('.atlas-world');
  function move() {
    raf=0;
    const {card,x,y,lines}=drag;
    card.style.left=x+'px';
    card.style.top=y+'px';
    for (const link of lines) {
      const {path,circle,branch,a,b}=link;
      path.setAttribute('d',atlasCurve(a,b));
      const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
      circle.setAttribute('cx',mx);
      circle.setAttribute('cy',my);
      const old=branch.dataset.base.split(',').map(Number);
      branch.setAttribute('transform','translate('+(mx-old[0])+' '+(my-old[1])+')');
    }
  }
  function connections(card) {
    const nodes=Array.from(world.querySelectorAll('[data-atlas-node]')).map(el=>({
      v:project().items.find(v=>v.id===el.dataset.atlasNode),x:parseFloat(el.style.left),y:parseFloat(el.style.top)
    }));
    const g=atlasGeometry(nodes.map(n=>n.v),false,true);
    const byId=new Map(nodes.map(n=>[n.v.id,n]));
    const paths=world.querySelectorAll('.atlas-lines path:not(.fine-branch)');
    const lines=[];
    for (const [i,edge] of g.edges.entries()) {
      const a=byId.get(edge.a.v.id),b=byId.get(edge.b.v.id);
      if (a.v.id!==card.dataset.atlasNode && b.v.id!==card.dataset.atlasNode) continue;
      const path=paths[i],branch=path.nextElementSibling,circle=branch.nextElementSibling;
      branch.dataset.base??=circle.getAttribute('cx')+','+circle.getAttribute('cy');
      lines.push({path,branch,circle,a,b});
    }
    return {lines,point:byId.get(card.dataset.atlasNode)};
  }
  canvas.addEventListener('pointerdown',e=>{
    if (e.button!==0 || !e.isPrimary || e.target.closest('.canvas-tools,.map-stage-label,button:not([data-atlas-node])')) return;
    const card=e.target.closest('[data-atlas-node]');
    if (card && (!atlasState.arrange||canvas.dataset.global==='true')) return;
    e.stopImmediatePropagation();
    drag={card,id:e.pointerId,startX:e.clientX,startY:e.clientY,
      left:card?parseFloat(card.style.left):atlasState.panX,top:card?parseFloat(card.style.top):atlasState.panY,
      scale:world.getBoundingClientRect().width/Number(world.dataset.width)};
    if (!card) canvas.setPointerCapture(e.pointerId);
  },true);
  canvas.addEventListener('pointermove',e=>{
    if (!drag || drag.id!==e.pointerId) return;
    const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;
    if (!drag.moving && Math.hypot(dx,dy)<4) return;
    if (!drag.moving) {
      canvas.setPointerCapture(e.pointerId);
      drag.moving=true;
      if (drag.card) {
        Object.assign(drag,connections(drag.card));
        drag.card.classList.add('dragging');
      }
    }
    if (drag.card) {
      drag.x=drag.point.x=Math.max(100,Math.min(Number(world.dataset.width)-100,drag.left+dx/drag.scale));
      drag.y=drag.point.y=Math.max(95,Math.min(Number(world.dataset.height)-95,drag.top+dy/drag.scale));
      if(!raf) raf=requestAnimationFrame(move);
    } else {
      atlasState.panX=drag.left+dx;
      atlasState.panY=drag.top+dy;
      schedule();
    }
  },true);
  function release(e) {
    if (!drag || drag.id!==e.pointerId) return;
    if (drag.moving && drag.card) {
      if (raf) {cancelAnimationFrame(raf);move();}
      drag.point.v.position={x:drag.x,y:drag.y};
      drag.card.classList.remove('dragging');
      atlasSuppressClick=true;
      setTimeout(()=>{atlasSuppressClick=false;},100);
      save();
    }
    drag=null;
  }
  for (const event of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(event,release,true);
}
