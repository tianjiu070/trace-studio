// Geometry only: saved records are interactive; small junctions shape the drawing.
export function buildTraceTopology(items, position, salt = 1) {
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

