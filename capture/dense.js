// Project the same four planes and cubic connections as the SVG renderer.
// For crowded scenes one backing canvas replaces thousands of animated attributes.
const clamp=n=>Math.min(1,Math.max(0,n));
const ease=t=>t*(2-t);
export function denseScene(scene,graph,replay) {
  const canvas=document.createElement('canvas');
  canvas.className='threads';
  canvas.setAttribute('aria-hidden','true');
  canvas.dataset.edges=graph.edges.length;
  scene.querySelector('.threads').replaceWith(canvas);
  const ctx=canvas.getContext('2d');
  const pins=Array.from(scene.querySelectorAll('[data-pin]'));
  const points=graph.vertices.map(()=>({x:0,y:0}));
  const controls=graph.edges.map(()=>[{x:0,y:0},{x:0,y:0}]);
  let began=replay ? performance.now() : -Infinity,focus,previousFocus,changedAt=began;
  const end=Math.max(...graph.edges.map(e=>e.birth),0)*1000+1920;
  const draw=(box,corners,now,reduced,geometryChanged,hovered)=>{
    const scale=Math.min(2,window.devicePixelRatio||1);
    const width=Math.round(box.width*scale),height=Math.round(box.height*scale);
    if (canvas.width!==width || canvas.height!==height) {
      canvas.width=width; canvas.height=height;
      ctx.setTransform(scale,0,0,scale,0,0);
      ctx.lineCap='round';
      geometryChanged=true;
    }
    if (geometryChanged) {
      const records=new Map(pins.map(el=>{
        const r=el.getBoundingClientRect();
        return [el.dataset.pin,{x:r.left+r.width/2-box.left,y:r.top+r.height/2-box.top}];
      }));
      function projectPoint(node,p) {
        const lo=Math.floor(node.stage),hi=Math.ceil(node.stage),t=node.stage-lo;
        const a=projectPlaneQuad(corners[lo],node.u,node.v);
        if (!t) { p.x=a.x; p.y=a.y; return; }
        const b=projectPlaneQuad(corners[hi],node.u,node.v);
        p.x=a.x+(b.x-a.x)*t; p.y=a.y+(b.y-a.y)*t;
      }
      graph.vertices.forEach((node,i)=>{
        if (node.record && records.has(node.record)) points[i]=records.get(node.record);
        else projectPoint(node,points[i]);
      });
      graph.edges.forEach((e,i)=>{
        projectPoint(e.c1,controls[i][0]);
        projectPoint(e.c2,controls[i][1]);
      });
    }
    const next=activeTraceId || (hovered===undefined ? null : Number(hovered));
    if (focus!==next) {previousFocus=focus;focus=next;changedAt=now;}
    const h=reduced?1:ease(clamp((now-changedAt)/220));
    const related=(n,k)=>typeof k==='number'?Math.abs(n.stage-k)<.55:n.owner===k;
    const emphasis=(a,b,k)=>k==null?1:(related(a,k)||related(b,k)?1.35:.3);
    const age=reduced?end:now-began;
    ctx.clearRect(0,0,box.width,box.height);
    graph.edges.forEach((edge,i)=>{
      const t=ease(clamp((age-edge.birth*1000)/1900));
      if (!t) return;
      const a=points[edge.a],b=points[edge.b],[c,d]=controls[i];
      const va=graph.vertices[edge.a],vb=graph.vertices[edge.b];
      const strength=h*emphasis(va,vb,focus)+(1-h)*emphasis(va,vb,previousFocus);
      ctx.globalAlpha=Math.min(.82,edge.opacity*strength);
      ctx.lineWidth=edge.width;
      ctx.strokeStyle=edge.kind==='source'?'#30302c':'#383835';
      ctx.beginPath();ctx.moveTo(a.x,a.y);
      if (t===1) ctx.bezierCurveTo(c.x,c.y,d.x,d.y,b.x,b.y);
      else {
        // de Casteljau split keeps the growing tip on the exact cubic.
        const q=1-t,x=q*a.x+t*c.x,y=q*a.y+t*c.y,m=q*c.x+t*d.x,n=q*c.y+t*d.y;
        const u=q*x+t*m,v=q*y+t*n;
        ctx.bezierCurveTo(x,y,u,v,q*u+t*(q*m+t*(q*d.x+t*b.x)),q*v+t*(q*n+t*(q*d.y+t*b.y)));
      }
      ctx.stroke();
    });
    ctx.fillStyle='#464640';
    graph.vertices.forEach((node,i)=>{
      const t=clamp((age-150-node.stage*880-(i%17)*47)/850);
      if (!t || !node.radius) return;
      const p=points[i],opacity=node.opacity??(.29+node.radius*.28);
      ctx.globalAlpha=t*Math.min(.8,opacity*(h*emphasis(node,node,focus)+(1-h)*emphasis(node,node,previousFocus)));
      ctx.beginPath();
      ctx.arc(p.x,p.y,node.radius,0,Math.PI*2);
      ctx.fill();
    });
    positionPlaneLabels(scene,box);
    positionTraceContext();
    return age<end || h<1;
  };
  return {draw,restart(){began=performance.now();}};
}
