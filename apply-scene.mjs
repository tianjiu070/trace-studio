import fs from 'node:fs';
const baseline = fs.readFileSync(new URL('studio.baseline.js', import.meta.url),'utf8');
const scene = fs.readFileSync(new URL('scene-functions.js', import.meta.url),'utf8');
const topology = fs.readFileSync(new URL('trace-topology.mjs', import.meta.url),'utf8').replace('export function buildTraceTopology','function buildTraceTopology');
const filaments = fs.readFileSync(new URL('filament-renderer.js', import.meta.url),'utf8');
let atlas = fs.readFileSync(new URL('process-atlas.js', import.meta.url),'utf8');
const collections = fs.readFileSync(new URL('collections.js', import.meta.url),'utf8');
const thoughts = fs.readFileSync(new URL('thought-chains.js', import.meta.url),'utf8');
atlas = atlas.slice(0,atlas.indexOf('function workflow()')) + atlas.slice(atlas.indexOf('function atlasMaterial('));
let code = baseline;
for (const name of ['pins','overview','setRotation','drawLinks','animateLinks','bindScene','work','workflow','story']) {
  const start = code.indexOf('function '+name+'(');
  const end = code.indexOf('\n', start);
  // Original scene functions each occupy a single line.
  if (start < 0 || end < 0) throw Error('Missing original scene function: '+name);
  code = code.slice(0,start) + code.slice(end+1);
}
code = code.replace("if(a==='reset-view'){rotations[project().id]={rx:49,rz:-30};", "if(a==='trace-key'){const key=$('#trace-key');if(key){key.hidden=!key.hidden;el.setAttribute('aria-expanded',String(!key.hidden));}return;}\n if(a==='reset-view'){rotations[project().id]={rx:60,rz:-35};");
code = code.replace('bindScene();bindProjectWheel();','bindScene();bindProjectWheel();bindAtlas();bindThoughtChains();');
code = code.replace('edition-signature screen-', 'edition-signature edition-collections screen-');
code = code.replace("s==='overview'&&state.screen==='work'", "s==='overview'&&state.screen==='work'||s==='workflow'&&state.screen==='workflow-stage'");
code = code.replace("state.screen==='work'?work()", "state.screen==='workflow-stage'?thoughtChainStage():state.screen==='work'?work()");
code = code.replace("function enterStage(i,id){", "function enterStage(i,id){if(['workflow','workflow-stage'].includes(state.screen)){enterWorkflowStage(i,id);return;}");
code = code.replaceAll("state.screen!=='work'", "!['work','workflow-stage'].includes(state.screen)");
code = code.replace("state.stage=v.stage;atlasLog", "state.stage=v.stage;atlasLog");
code = code.replace("save();render();notify('Project created.", "save();collectionSetHash('#/overview');render();notify('Project created.");
code = code.replace("state.projectWheelOpen=false;save();render();return;", "state.projectWheelOpen=false;save();collectionSetHash('#/overview');render();return;");
code = code.replace('project().items.push(v);state.item=v.id;state.form=null;',"project().items.push(v);atlasLog('Added '+atlasKinds[v.kind].toLowerCase()+' to '+stages[v.stage].name,[v.id]);state.item=v.id;state.form=null;");
code = code.replace(/\nrender\(\);\s*$/, '\n'+topology+'\n'+scene+'\n'+filaments+'\n'+atlas+'\n'+collections+'\n'+thoughts+'\ncollectionInitRoute();\nrender();\n');
fs.writeFileSync(new URL('studio.js',import.meta.url),code);
const html = fs.readFileSync(new URL('index.html',import.meta.url),'utf8');
if(!html.includes('filament.css')) fs.writeFileSync(new URL('index.html',import.meta.url),html.replace('<link rel="stylesheet" href="studio.css">','<link rel="stylesheet" href="studio.css"><link rel="stylesheet" href="filament.css">'));
console.log('Prepared Four Layers, Signature and Workflow Atlas.');
