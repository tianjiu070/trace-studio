// Fetch public website metadata for visual recall. No credentials or page scripts are forwarded.
export function publicSource(raw) {
  try {const u=new URL(raw);const h=u.hostname.toLowerCase();
    if(!['https:','http:'].includes(u.protocol)||u.username||u.password||u.port&&!['80','443'].includes(u.port))return null;
    if(!h.includes('.')||h.endsWith('.localhost')||h.endsWith('.local')||h.endsWith('.internal')||h.includes(':')||h.includes('['))return null;
    if(/^\d+\.\d+\.\d+\.\d+$/.test(h)){const [a,b]=h.split('.').map(Number);if(a===0||a===10||a===127||a===169&&b===254||a===172&&b>=16&&b<=31||a===192&&b===168||a>=224)return null;}
    return u;
  }catch{return null;}
}
const unescapeHTML=s=>String(s||'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
export function extractPreview(html,base,headers=new Headers()) {
  const meta={};
  for(const match of html.matchAll(/<meta\b[^>]*>/gi)){
    const attrs={};for(const attr of match[0].matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g))attrs[attr[1].toLowerCase()]=unescapeHTML(attr[2]??attr[3]??attr[4]);
    const key=(attrs.property||attrs.name||'').toLowerCase();if(key&&attrs.content&&!meta[key])meta[key]=attrs.content;
  }
  const imageURL=meta['og:image']||meta['twitter:image']||'';let image='';try{const u=new URL(imageURL,base);if(imageURL&&publicSource(u.href))image=u.href;}catch{}
  const title=meta['og:title']||unescapeHTML((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||new URL(base).hostname);
  const frame=headers.get('x-frame-options')||'',csp=headers.get('content-security-policy')||'';
  return {title:title.replace(/<[^>]*>/g,'').trim().slice(0,180),description:(meta['og:description']||meta.description||'').slice(0,600),image,url:base,embeddable:!frame&&!/frame-ancestors\s+[^;]*(?:'none'|'self')/i.test(csp)};
}
export async function websitePreview(raw,fetcher=fetch) {
  let u=publicSource(raw);if(!u)return Response.json({error:'A public website URL is required.'},{status:400});
  try {
    let response;
    for(let attempt=0;attempt<4;attempt++){
      response=await fetcher(u.href,{redirect:'manual',headers:{'Accept':'text/html','User-Agent':'TRACE-SourcePreview/1.0'},signal:AbortSignal.timeout(6500)});
      if(response.status>=300&&response.status<400){u=publicSource(new URL(response.headers.get('location')||'',u).href);if(!u)return Response.json({error:'Unsupported destination.'},{status:400});continue;}break;
    }
    if(!response.ok||!/(text\/html|application\/xhtml)/i.test(response.headers.get('content-type')||''))return Response.json({unavailable:true},{status:422});
    let html='',size=0;const reader=response.body?.getReader(),decoder=new TextDecoder();if(!reader)throw Error();
    try{while(size<600000){const {done,value}=await reader.read();if(done)break;size+=value.length;html+=decoder.decode(value,{stream:true});if(/<\/head>/i.test(html))break;}}finally{await reader.cancel();}
    return Response.json(extractPreview(html,u.href,response.headers),{headers:{'Cache-Control':'private, max-age=3600'}});
  } catch {return Response.json({unavailable:true},{status:422});}
}
