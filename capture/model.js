// Pure transition functions. Only the worker supplies foreground, consent and time.
export const FORMAT = 'trace.capture/1';
export const MAX_EVENTS = 4000;
export const MAX_NODES = 96;
export const MAX_BYTES = 768 * 1024;
const markers = ['save', 'point', 'deliver'];
const whole = (x, max) => Number.isSafeInteger(x) && x >= 0 && x <= max;
const fail = message => { throw new Error(message); };

export function label(value, max = 60) {
  if (typeof value !== 'string' || value.length > max || !value.trim() ||
      /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]|:\/\/|www\.|@|(?:password|token|secret|api[_-]?key)\s*[:=]/i.test(value))
    fail('Use a short plain label without links, addresses or secrets.');
  return value.trim();
}

// Never read the page DOM, title, history or content. Ignore query and fragment for identity.
export function eligible(tab) {
  if (!tab || tab.incognito || !tab.active || tab.discarded || tab.status !== 'complete' || !whole(tab.id, 2**31-1)) return null;
  try {
    const u = new URL(tab.url);
    if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password) return null;
    const route = decodeURIComponent(u.hostname + u.pathname + u.search + u.hash);
    if (/(?:^|[^\p{L}\d])(?:accounts?|sign[-_]?in|log[-_]?in|passwords?|passwd|auth|oauth2?|checkout|payments?|banking|mail|inbox|token|secret|access_token|id_token|api[_-]?key|session(?:id)?|credentials?|otp|sso|code)(?:$|[^\p{L}\d])|@/iu.test(route)) return null;
    return u.origin + u.pathname;
  } catch { return null; }
}

export async function fingerprint(tab, salt) {
  const path = eligible(tab);
  if (!path) return null;
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + '\n' + path));
  return Array.from(new Uint8Array(buf), n => n.toString(16).padStart(2, '0')).join('');
}

export function makeProject(name) {
  return {id: crypto.randomUUID(), name: label(name), salt: crypto.randomUUID(), pages: [], events: []};
}

export function archive(p) {
  return {format: FORMAT, name: p.name, events: p.events.map(e =>
    e.type === 'figma' ? {type:e.type, at:e.at, created:e.created, modified:e.modified, removed:e.removed} :
    e.type === 'visit' ? {type:e.type, at:e.at, page:e.page, ms:e.ms} :
      {type:e.type, at:e.at, page:e.page, label:e.label})};
}

function exact(object, keys) {
  return !!object && !Array.isArray(object) && typeof object === 'object' &&
    Object.keys(object).length === keys.length && keys.every(k => Object.hasOwn(object, k));
}

export function restore(text) {
  if (typeof text !== 'string' || new TextEncoder().encode(text).length > MAX_BYTES) fail('File too large.');
  let raw;
  try { raw = JSON.parse(text); } catch { fail('Invalid JSON.'); }
  if (!exact(raw, ['format','name','events']) || raw.format !== FORMAT ||
      !Array.isArray(raw.events) || raw.events.length > MAX_EVENTS) fail('Expected a TRACE capture v1 file.');
  const p = makeProject(raw.name);
  let last = 0;
  for (const e of raw.events) {
    if (e?.type==='figma') {
      const counts=[e.created,e.modified,e.removed];
      if (!exact(e,['type','at','created','modified','removed']) ||
          !whole(e.at,Date.now()+60000) || last>e.at ||
          !counts.every(n=>whole(n,1000000)) || !counts.some(Boolean))
        fail('Invalid Figma counts.');
      last=e.at;
      p.events.push({type:'figma',at:e.at,created:e.created,modified:e.modified,removed:e.removed});
      continue;
    }
    const visit = e?.type === 'visit';
    if (!exact(e, ['type','at','page',visit ? 'ms' : 'label']) ||
        !whole(e.at, Date.now()+60000) || last > e.at ||
        !whole(e.page, MAX_NODES) || !e.page ||
        e.page > p.pages.length + Number(visit)) fail('Invalid event sequence.');
    last = e.at;
    if (visit) {
      if (!whole(e.ms, Math.min(365*86400000, Date.now()+60000-e.at))) fail('Invalid visit duration.');
      // Imported pages cannot authorize or silently link future browsing.
      if (e.page > p.pages.length) p.pages.push(null);
      p.events.push({type:'visit', page:e.page, at:e.at, ms:e.ms});
    } else {
      if (!markers.includes(e.type)) fail('Unknown marker.');
      p.events.push({type:e.type, page:e.page, at:e.at, label:label(e.label)});
    }
    if (p.pages.length > MAX_NODES) fail('Too many pages.');
  }
  if (mapTrace(p).items.length > MAX_NODES) fail('Too many nodes.');
  return p;
}

export const start = p => ({pid:p.id, paused:false, grants:{}, focus:null});

function append(p, event) {
  if (p.events.length >= MAX_EVENTS) fail('Project full. End and export this trace.');
  event.at = Math.max(event.at, p.events.at(-1)?.at || 0);
  p.events.push(event);
  if (mapTrace(p).items.length > MAX_NODES) {
    p.events.pop();
    fail('Canvas full. End and export this trace.');
  }
}

export function approve(p, session, tabId, key) {
  if (session?.pid !== p.id || session.paused || !key || !whole(tabId, 2**31-1)) fail('Page cannot be authorized.');
  if (!p.pages.includes(key)) {
    if (p.pages.length >= MAX_NODES) fail('Project full.');
    p.pages.push(key);
  }
  session.grants[tabId] = p.pages.indexOf(key)+1;
}

// Checkpoint just the previous interval, then open a new visit only on a foreground change.
export function transition(p, s, tabId, now) {
  if (!s || s.pid !== p.id) return;
  const old = s.focus;
  const page = !s.paused && tabId != null && s.grants[tabId];
  if (old) {
    const event = p.events[old.index];
    if (event?.type === 'visit' && event.page === old.page) {
      // Drop gaps after sleep or delayed browser wakeups. Never infer hours of use.
      const delta = now - old.since;
      if (delta > 0 && delta <= 45000) event.ms += delta;
      if (page === old.page && tabId === old.id && delta >= 0 && delta <= 45000) {
        old.since = now;
        return;
      }
    }
    s.focus = null;
  }
  if (!page) return;
  // A toolbar authorization created a zero-duration visit; begin measuring
  // that same visit when the browser actually regains foreground.
  const pending=s.pending;
  delete s.pending;
  if (pending?.id===tabId && pending.page===page) {
    s.focus={...pending,since:now};
    return;
  }
  append(p, {type:'visit', at:now, page, ms:0});
  s.focus = {id:tabId, page, since:now, index:p.events.length-1};
}

export function mark(p, s, id, type, text, now, verifiedPage) {
  if (!markers.includes(type) || s?.pid !== p.id || s.paused || !s.grants[id] || (s.focus?.id !== id && verifiedPage !== s.grants[id]))
    fail('Authorize and focus this page first.');
  append(p, {type, at:now, page:s.grants[id], label:label(text)});
}

// One record per page, explicit marker, and unordered A/B/A comparison candidate.
// Navigation counts remain separate from user-confirmed source links.
export function mapTrace(p) {
  const items = [], pages = new Map(), switches = new Map(), returns = new Map(), latest = new Map();
  let prev, before, lastBatch;
  const iterations=[];
  const add = (id, e, stage, kind, title, body, from, weight) => {
    const record = {id, stage, kind, title, body, time:new Date(e.at).toISOString().slice(11,16)+' UTC',
      capture:true, page:e.page, weight, ...(from ? {from} : {})};
    items.push(record);
    return record;
  };
  for (const [index, e] of p.events.entries()) {
    if (e.type==='figma') {
      const total=e.created+e.modified+e.removed;
      const n=add('f'+index,e,2,'note','Figma · '+total+' local changes',
        'Page activity · '+e.created+' created, '+e.modified+' modified, '+e.removed+' removed. These are node change counts, not inferred decisions.',
        null,Math.min(6,1+Math.floor(Math.log2(total))));
      if (lastBatch) iterations.push({from:lastBatch,to:n.id,type:'iteration',count:1});
      lastBatch=n.id;
      continue;
    }
    const num = e.page, name = 'Page '+String(num).padStart(2,'0'), id = 'p'+num;
    if (e.type === 'visit') {
      if (!pages.has(num)) {
        pages.set(num, {node:add(id,e,0,'web',name,'',null,1), visits:0, ms:0});
        latest.set(num,id);
      }
      const page = pages.get(num);
      page.visits++;
      page.ms += e.ms;
      if (prev && prev !== num) {
        const key = prev+'-'+num;
        if (!switches.has(key)) switches.set(key,{from:'p'+prev, to:id, type:'sequence', count:0});
        switches.get(key).count++;
        if (before === num) {
          const pair = [num,prev].sort((a,b)=>a-b);
          const key = 'r'+pair.join('-');
          if (!returns.has(key)) {
            const n = add(key,e,2,'note','Compare pages '+pair.join(' / '),'',id,2);
            returns.set(key, {n, count:0, other:'p'+prev});
          }
          const candidate = returns.get(key);
          candidate.count++;
          candidate.n.weight = Math.min(6,1+candidate.count);
          candidate.n.body = 'Local suggestion · '+candidate.count+' alternating return(s) in the approved sequence. Were you comparing these references? Review, move or set aside.';
        }
      }
      before = prev;
      prev = num;
    } else {
      const [stage,kind,reason] = {
        save:[0,'web','You saved this reference'],
        point:[1,'decision','You marked a turning point'],
        deliver:[3,'note','You marked an outcome']
      }[e.type];
      const n = add('m'+index,e,stage,kind,e.label,reason+' on '+name+'. Edit the stage or add your reason here.',latest.get(num),e.type==='point'?5:3);
      latest.set(num,n.id);
    }
  }
  for (const {node,visits,ms} of pages.values()) {
    node.weight = Math.min(6,1+Math.min(3,visits-1)+Math.min(2,Math.floor(ms/30000)));
    node.body = visits+' foreground visit(s) · '+(ms/1000).toFixed(1)+' s active · '+(visits-1)+' return(s). Local rule: approved source → Discover. No address or page content saved.';
    Object.assign(node, {visits, ms});
  }
  const transitions = [...iterations,...switches.values(), ...Array.from(returns.values(), ({n,other,count}) =>
    ({from:other,to:n.id,type:'candidate',count}))];
  return {id:p.id, name:p.name, items, transitions};
}

// No project names, addresses, notes or timestamps in the device data.
export function deviceTrace(project, position) {
  const count = [0,0,0,0];
  const nodes = project.items.filter(v=>!v.archived).map(v=>{
    const [u,w] = position(v.stage, count[v.stage]++);
    return {id:v.id, layer:v.stage, u:u/100, v:w/100, weight:v.weight||1, kind:v.kind};
  });
  const ids = new Set(nodes.map(n=>n.id));
  const links = project.items.filter(v=>v.from).map(v=>({from:v.from,to:v.id,type:'source',count:1}));
  return {format:'trace.device/1', nodes, edges:[...links,...project.transitions].filter(e=>ids.has(e.from)&&ids.has(e.to))};
}
