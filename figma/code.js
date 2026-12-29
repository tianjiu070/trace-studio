// Figma main sandbox. Only inspect origin and change type. Never dereference
// node IDs, node objects, properties, page/file names, selections or artwork.
figma.showUI(__html__, {width:330,height:330,themeColors:true});
let page=null;
let batches=[];
let pending=null;
const limit=48;

function send(reason) {
  const totals={created:0,modified:0,removed:0};
  for(const b of batches) {
    totals.created+=b.created;
    totals.modified+=b.modified;
    totals.removed+=b.removed;
  }
  figma.ui.postMessage({type:'status',active:!!page,count:batches.length,totals,reason});
}

function stop(reason) {
  if(page) page.off('nodechange',observe);
  page=null;
  if(pending!==null) clearTimeout(pending);
  pending=null;
  send(reason);
}

function observe(event) {
  if(!page) return;
  if(figma.currentPage!==page) { stop('Page changed. Recording stopped.'); return; }
  const now=Date.now();
  for(const change of event.nodeChanges) {
    if(change.origin!=='LOCAL') continue;
    const key=change.type==='CREATE'?'created':change.type==='PROPERTY_CHANGE'?'modified':
      change.type==='DELETE'?'removed':null;
    if(!key) continue;
    let batch=batches[batches.length-1];
    if(!batch || now-batch.at>=30000) {
      if(batches.length>=limit) { stop('Batch limit reached. Export to continue.'); return; }
      batch={type:'figma',at:now,created:0,modified:0,removed:0};
      batches.push(batch);
    }
    if(batch[key]>=1000000) { stop('Counter limit reached. Export to continue.'); return; }
    batch[key]++;
  }
  if(pending===null) pending=setTimeout(()=>{pending=null;send('Recording this page only.');},250);
}

figma.on('currentpagechange',()=>{if(page) stop('Page changed. Recording stopped.');});
figma.ui.onmessage=msg=>{
  if(msg.type==='start' && !page && !batches.length) {
    page=figma.currentPage;
    page.on('nodechange',observe);
    send('Recording this page only.');
  } else if(msg.type==='stop' && page) stop('Stopped. Review counts before exporting.');
  else if(msg.type==='clear' && !page) {batches=[];send('Cleared.');}
  else if(msg.type==='export' && !page && batches.length) {
    figma.ui.postMessage({type:'archive',data:{format:'trace.capture/1',name:'Figma study',events:batches}});
  }
};
send('Off. Close this plugin to discard unsaved counts.');
