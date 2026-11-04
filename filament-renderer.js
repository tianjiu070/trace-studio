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
