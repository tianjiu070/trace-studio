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
