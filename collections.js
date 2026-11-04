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
