import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {restore,mapTrace,archive,deviceTrace} from '../capture/model.js';

export function figmaFixture() {
  let active,clock=1700000000000,switchPage;
  const output=[];
  const page={
    on(type,fn){assert.equal(type,'nodechange');active=fn;},
    off(type,fn){assert.equal(type,'nodechange');assert.equal(active,fn);active=null;}
  };
  const figma={showUI(){},currentPage:page,ui:{postMessage:m=>output.push(structuredClone(m))},
    on(type,fn){assert.equal(type,'currentpagechange');switchPage=fn;}};
  runInNewContext(readFileSync(new URL('../figma/code.js',import.meta.url),'utf8'),{
    figma,__html__:'',Date:{now:()=>clock},setTimeout:()=>1,clearTimeout(){}
  });
  assert.ok(!active);
  const click=type=>figma.ui.onmessage({type});
  click('start');
  assert.equal(output.at(-1).active,true);
  const change=(type,origin='LOCAL')=>new Proxy({type,origin},{
    get(target,key) {
      if (!['type','origin'].includes(key)) throw Error('Read unexpected node data');
      return target[key];
    }
  });
  active({nodeChanges:[change('CREATE'),change('DELETE','REMOTE'),change('PROPERTY_CHANGE')]});
  clock+=31000;
  active({nodeChanges:[change('DELETE'),change('UNKNOWN')]});
  click('export');
  assert.ok(!output.some(m=>m.type==='archive'));
  figma.currentPage={};
  switchPage();
  assert.equal(active,null);
  assert.equal(output.at(-1).active,false);
  assert.deepEqual(output.at(-1).totals,{created:1,modified:1,removed:1});
  click('export');
  const data=output.at(-1).data;
  assert.equal(data.events.length,2);
  const p=restore(JSON.stringify(data));
  assert.deepEqual(archive(p),data);
  assert.equal(p.pages.length,0);
  const mapped=mapTrace(p);
  assert.deepEqual(mapped.items.map(v=>[v.stage,v.kind,v.weight]),[[2,'note',2],[2,'note',1]]);
  assert.deepEqual(deviceTrace(mapped,()=>[50,50]).edges,[{from:'f0',to:'f1',type:'iteration',count:1}]);
  for (const edit of [{modified:-1},{created:1.5},{name:'private'},{removed:2**40},{created:0,modified:0,removed:0}]) {
    const bad=structuredClone(data);
    Object.assign(bad.events[0],edit);
    assert.throws(()=>restore(JSON.stringify(bad)));
  }
  click('clear');
  assert.equal(output.at(-1).count,0);
  figma.currentPage=page;click('start');click('stop');
  assert.ok(!active);
  return data;
}
