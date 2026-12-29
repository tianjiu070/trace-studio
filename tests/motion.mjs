import assert from 'node:assert/strict';

// Fixed synthetic history. Measure visual work independently of storage import.
export async function motionCheck(studio,send,origin) {
  const events=[];
  const visit=page=>events.push({type:'visit',at:1700000000000+events.length*5000,page,ms:3000});
  for (let n=1;n<=24;n++) {
    visit(n);
    for (const type of ['point','deliver']) events.push({type,at:events.at(-1).at+100,page:n,label:'Sample '+n});
    if (n>1) { visit(n-1);visit(n); }
  }
  for (let i=0;events.length<3500;i++) visit(i%24+1);
  const text=JSON.stringify({format:'trace.capture/1',name:'Synthetic load',events});
  const created=await send({op:'import',text});
  assert.ok(created.ok,created.error);
  const url=origin+'capture/studio.html?project='+created.data.selected;
  await studio.emulateMedia({reducedMotion:'no-preference'});
  await studio.goto(url);
  await studio.waitForSelector('#app:not([hidden]) [data-pin]',{timeout:15000});
  await studio.waitForTimeout(1600);
  await studio.exposeFunction('dragFixture',async()=>{
    const xy=await studio.locator('.scene').boundingBox();
    const x=xy.x+280,y=xy.y+xy.height*.42;
    await studio.mouse.move(x,y);
    await studio.mouse.down();
    await studio.mouse.move(x+152,y+26,{steps:24});
    await studio.mouse.up();
  });
  const results=await studio.evaluate(async()=>{
    const next=()=>new Promise(resolve=>requestAnimationFrame(resolve));
    const measure=fn=>{ const start=performance.now();fn(); return +(performance.now()-start).toFixed(2); };
    const median=list=>list.sort((a,b)=>a-b)[Math.floor(list.length/2)];
    const views=[];
    for(let i=0;i<5;i++) {
      document.querySelector('.tabs [data-action="story"]').click();
      await next();
      views.push(measure(()=>document.querySelector('.tabs [data-action="overview"]').click()));
      await next();
    }
    const scene=document.querySelector('.scene');
    const observer=new MutationObserver(()=>{});
    const opts={subtree:true,attributes:true,attributeFilter:['d','cx','cy']};

    const pins=scene.querySelectorAll('[data-pin]').length;
    await new Promise(resolve=>setTimeout(resolve,1500));
    const threads=scene.querySelector('.threads');
    const paths=Number(threads.dataset.edges)||threads.querySelectorAll('.thread-path').length;
    observer.observe(threads,opts);
    const stable=median(Array.from({length:9},()=>measure(()=>drawLinks())));
    const idleWrites=observer.takeRecords().length;
    observer.disconnect();
    const times=[];
    let at=performance.now(),running=true;
    function frame() {
      const now=performance.now();
      times.push(now-at);
      at=now;
      if (running) requestAnimationFrame(frame);
    }
    const start=performance.now();
    requestAnimationFrame(frame);
    await window.dragFixture();
    running=false;
    await next();
    const dragDuration=Math.round(performance.now()-start);
    if (!rotations[project().id]) throw Error('Scene drag did not rotate');
    const sorted=times.slice(2).sort((a,b)=>a-b);
    const dragP95=Math.round(sorted[Math.ceil(sorted.length*.95)-1]);
    document.querySelector('[data-live-map]').click();
    await next();
    const canvas=document.querySelector('[data-atlas-canvas]');
    const world=canvas.querySelector('.atlas-world');
    const watch=new MutationObserver(()=>{});
    watch.observe(world,{attributes:true,attributeFilter:['style']});
    const wheelMs=measure(()=>{
      for(let n=0;n<100;n++) canvas.dispatchEvent(new WheelEvent('wheel',{deltaX:1,deltaY:2,cancelable:true}));
    });
    const syncWrites=watch.takeRecords().length;
    await next();await next();
    const transformed=world.style.transform;
    watch.disconnect();
    return {pins,paths,medianOverviewMs:median(views),stableDrawMs:stable,idleWrites,dragDuration,dragP95,wheelMs,syncWrites,transformed};
  });
  assert.equal(results.pins,95);
  assert.ok(results.paths>100);
  assert.ok(results.transformed.includes('scale'));
  assert.equal(results.idleWrites,0);
  assert.equal(results.syncWrites,0);
  await studio.click('[data-live-map]');
  await studio.waitForSelector('canvas.threads');
  const ink=()=>studio.locator('canvas.threads').evaluate(canvas=>{
    const data=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
    let count=0;
    for (let i=3;i<data.length;i+=4) if(data[i]) count++;
    return count;
  });
  await studio.waitForTimeout(300);
  const full=await ink();
  assert.ok(full>500);
  await studio.click('[data-action="replay-growth"]');
  await studio.waitForTimeout(100);
  const early=await ink();
  assert.ok(early<full/2);
  await studio.emulateMedia({reducedMotion:'reduce'});
  await studio.waitForTimeout(450);
  const reduced=await ink();
  assert.ok(reduced>=full*.95);
  Object.assign(results,{full,early,reduced});
  console.log('Motion benchmark',JSON.stringify(results));
  return results;
}
