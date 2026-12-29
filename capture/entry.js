import {installMotion} from './motion.js';

// The shared bundle initializes its demo. Cancel those frames while its host is hidden.
cancelAnimationFrame(linkFrame);
resizeObserver?.disconnect();
const query=new URLSearchParams(location.search);
function switchMode(sample) {
  const url=new URL(location.href);
  url.hash='';
  if(sample) url.searchParams.set('sample','1');
  else url.searchParams.delete('sample');
  location.assign(url);
}

// Keep the extension path and query when the shared document base points one level up.
collectionSetHash=hash=>{
  if(location.hash===hash) return;
  const url=new URL(location.href);
  url.hash=hash;
  history.pushState(null,'',url);
};

if(query.get('sample')==='1') {
  document.title='TRACE · Sample studio';
  const demoRender=render;
  state.recording=false;
  render=()=>{
    demoRender();
    const button=$('.tracking-toggle');
    button.prepend('Sample · ');
    button.title='Sample workspace. Only manual studio edits are logged here.';
    if(query.has('project')) {
      const back=document.createElement('button');
      back.className='subtle-button';
      back.dataset.localMode='';
      back.textContent='Back to local';
      back.onclick=()=>switchMode(false);
      button.after(back);
    }
  };
  installMotion(graph=>graph);
  $('#app').hidden=false;
  render();
} else {
  $('#samples').onclick=()=>switchMode(true);
  await import('./studio.js');
}
