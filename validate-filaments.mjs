import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {buildTraceTopology} from './trace-topology.mjs';

const position=(stage,i)=>[18+(i*29+stage*13)%68,29+(i*23+stage*7)%53];
const samples=Array.from({length:12},(_,i)=>({id:'record-'+i,stage:Math.floor(i/3),from:i===6?'record-1':i===10?'record-4':undefined}));
const cases=[[],[{id:'first',stage:0}],samples,samples.filter(v=>v.stage!==1),[{id:'end',stage:3,from:'missing'}]];
for(const items of cases)for(const seed of [7,97,619]) {
  const graph=buildTraceTopology(items,position,seed);
  assert.deepEqual(graph,buildTraceTopology(items,position,seed),'A saved project must retain the same visual arrangement');
  assert.equal(graph.vertices.filter(v=>v.record).length,items.length,'Keep one interactive vertex per saved record');
  const pairs=new Set();
  for(const node of graph.vertices) {
    assert.ok([node.u,node.v,node.stage,node.radius].every(Number.isFinite),'Every projected coordinate must be finite');
    assert.ok(node.stage>=0&&node.stage<=3);
  }
  for(const edge of graph.edges) {
    assert.notEqual(edge.a,edge.b,'No collapsed links');
    assert.ok(graph.vertices[edge.a]&&graph.vertices[edge.b]);
    const pair=[edge.a,edge.b].sort((a,b)=>a-b).join(':');
    assert.ok(!pairs.has(pair),'No duplicated parallel bundles');pairs.add(pair);
  }
  for(const item of items)if(item.from&&items.some(v=>v.id===item.from)) {
    assert.ok(graph.edges.some(e=>e.kind==='source'&&[graph.vertices[e.a].record,graph.vertices[e.b].record].includes(item.id)&&[graph.vertices[e.a].record,graph.vertices[e.b].record].includes(item.from)),'Saved provenance must survive the visual change');
  }
  if(graph.vertices.length) {
    const reached=new Set([0]);
    let changed=true;
    while(changed){changed=false;for(const e of graph.edges)if(reached.has(e.a)!==reached.has(e.b)){reached.add(e.a);reached.add(e.b);changed=true;}}
    assert.equal(reached.size,graph.vertices.filter(v=>!v.spore).length,'Every branch and saved record belongs to the connected trace; loose specks are decorative');
  }
}
const projectQuad=vm.runInNewContext(fs.readFileSync(new URL('./filament-renderer.js',import.meta.url),'utf8')+'\nprojectPlaneQuad');
const quad=[{x:10,y:20},{x:330,y:5},{x:370,y:190},{x:40,y:260}];
[[0,0],[100,0],[100,100],[0,100]].forEach(([u,v],i)=>{
  const point=projectQuad(quad,u,v);
  assert.ok(Math.abs(point.x-quad[i].x)<.00001&&Math.abs(point.y-quad[i].y)<.00001,'Links must stay registered to the moving plane');
});
const source=fs.readFileSync(new URL('./studio.js',import.meta.url),'utf8');
assert.ok(!source.includes('porcelain-bridge.png')&&!source.includes('positionPorcelainLink'),'The pearl connector is removed from the new view');
const graph=buildTraceTopology(samples,position,97);
console.log(`Validated 15 topology cases, saved source links, empty projects, deterministic growth geometry, and perspective projection. Example: ${graph.vertices.length} junctions, ${graph.edges.length} individual links.`);
