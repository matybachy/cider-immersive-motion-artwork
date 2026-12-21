

const ID='local.immersive-motion-artwork';
const PREFIX='[self-motion-art]';

const DB='local.immersive-motion-artwork.self.v2';
const MAX=25_000_000;
const norm=v=>String(v??'').normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('en-US');
const unref=v=>v&&v.__v_isRef===true?v.value:v;
const text=v=>typeof v==='string'?v.trim():'';
const ids=v=>[v?.id,v?.songId,v?._songId,v?.attributes?.playParams?.id,v?.attributes?.playParams?.catalogId,v?.attributes?.playParams?.libraryId].filter(Boolean).map(String);
const SM552_DESKTOP_KEY="cider.desktopLyricsDots"; let sm552DesktopBridge=null; function sm552DesktopEnabled(){try{return localStorage.getItem(SM552_DESKTOP_KEY)!=="false"}catch{return true}} const SM555_IMM_KEY="cider.immersiveLyricsCountdown",SM555_DESK_COUNT="cider.desktopLyricsCountdown"; const sm555On=k=>localStorage.getItem(k)!=="false"; let sm555Raw=null,sm555Wire=null,sm555Cache=null,sm555Load=false,sm555LastPanel=0; function sm555IsImmersive(d){return !!d.closest('.player-modal,.immersive-layer,.is-immersive,.lyric-focus-view,.clp-focus,[sfc-name="ImmersiveSingLyrics"],[sfc-name="ImmersiveSingAlong"]')} function sm555FindCache(){ if(sm555Load)return;sm555Load=true; (async()=>{const urls=[...performance.getEntriesByType("resource").map(e=>e.name),...Array.from(document.querySelectorAll("script[src],link[href]"),e=>e.src||e.href)];const url=urls.find(u=>u&&new URL(u,location.href).origin===location.origin&&/\/podrouter-store-[^/]+\.js(?:[?#]|$)/i.test(u));if(!url)return;const r=await fetch(url);if(!r.ok)return;const body=await r.text(),a=body.match(/\buseLyricStore\s+as\s+([\w$]+)/)?.[1];if(a){const m=await import(url);if(typeof m[a]==="function")sm555Cache=m[a]()}})().catch(()=>{}); } function sm555GapEnd(start){ const info=trackInfo(),keys=new Set([...info.trackIds,...ids(info.ext)].map(String)); const raw=sm552DesktopBridge?.last;if(raw!==sm555Raw){sm555Raw=raw;try{sm555Wire=JSON.parse(JSON.parse(raw).v)}catch{sm555Wire=null}} const p=sm555Wire;if(p&&keys.has(String(p.id))){const l=p.lines?.find(x=>(x.f&4)&&Math.abs(x.s/1000-start)<.15&&x.e>x.s);if(l)return l.e/1000} const rows=unref(sm555Cache?.lyricStore);if(Array.isArray(rows)){for(const entry of rows){if(!keys.has(String(entry.songId)))continue;const l=entry.lyrics?.find(x=>x.empty&&Math.abs(Number(x.start)-start)<.15&&Number(x.end)>start);if(l)return Number(l.end)}} sm555FindCache();return NaN; } function sm555FocusSettings(){ const now=Date.now();if(now-sm555LastPanel<400)return;sm555LastPanel=now; for(const panel of document.querySelectorAll(".sing-options-panel")){ let row=panel.querySelector("[data-sm555-immersive-toggle]");if(!row){row=document.createElement("label");row.setAttribute("data-sm555-immersive-toggle","");row.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 16px;cursor:pointer;font-size:14px;";const title=document.createElement("span");title.textContent="Show instrumental countdown";const i=document.createElement("input");i.type="checkbox";i.style.cssText="width:18px;height:18px;accent-color:var(--q-primary,currentColor);";i.onchange=()=>localStorage.setItem(SM555_IMM_KEY,String(i.checked));row.append(title,i);(panel.querySelector(".q-list-rounded")||panel).append(row)} const input=row.querySelector("input");if(input)input.checked=sm555On(SM555_IMM_KEY); } } function sm556GapRows(p){ if(!p||!["Word","Line"].includes(p.timing)||!Array.isArray(p.lines))return []; const valid=l=>l&&Number.isFinite(l.s)&&Number.isFinite(l.e)&&l.e>l.s; const vocals=p.lines.filter(l=>valid(l)&&!(l.f&4)&&typeof l.t==="string"&&l.t.trim()); if(!vocals.length)return []; return p.lines.filter(l=>valid(l)&&(l.f&4)&&!(l.f&2)&&!String(l.t??"").trim()&&l.e-l.s>=1000&&!vocals.some(v=>v.s<l.e&&v.e>l.s)); } function sm556ClockTime(state,p){ const c=state?.clock;if(!c||String(c.id)!==String(p?.id)||!Number.isFinite(c.pos)||!Number.isFinite(c.ts))return NaN; const age=Date.now()-c.ts;if(Math.abs(age)>86400000)return NaN; return Math.max(0,c.pos+(c.playing?Math.max(0,age)*(Number.isFinite(c.rate)?c.rate:1):0)-(Number(c.lag)||0)); } let sm559Next=0,sm559Seen="",sm559Job=""; function sm559Pick(p){ const a=trackInfo(),k=String(p?.id??""),all=[...a.trackIds,...ids(a.ext)],c=window.__CLS52__; if(!sm555On("sm56.desktop")||!k||!all.includes(k)||!c||!a.item)return null; const pref=window.CiderApp?.app?.config?.globalProperties?.$pinia?._s?.get("lyrics-preferences"),lang=a.item.attributes?.audioLocale,mode=[a.item.attributes?.playParams?.catalogId,k,...all].filter(Boolean).map(x=>pref?.getEffectiveProvider?.(String(x),lang)).find(x=>x&&x!=="auto")||"auto"; if(mode!=="user"&&(!sm555On("sm56.auto")||mode!=="auto"||p.timing==="Word"&&p.lines?.some(l=>l.w?.length>1)))return null; const r=c.read(a.item),key=k+"|"+mode; if(!r&&sm559Job!==key&&typeof c.resolve==="function"){sm559Job=key;Promise.resolve(c.resolve(a.item)).catch(()=>{})} return {key,r,mode}} function sm559Tick(){try{ if(Date.now()<sm559Next)return;sm559Next=Date.now()+800; const b=sm552DesktopBridge;if(!b?.active||!b.last||b.cfg?.lyrics==="off")return; const x=sm559Pick(JSON.parse(JSON.parse(b.last).v)); if(x?.r?.ttml&&x.r.ttml!==sm559Seen)sm552DesktopReplay() }catch{}} function sm557Source(p){try{if(!sm555On("sm56.desktop")||!sm555On("sm56.auto")&&!sm559Pick(p))return p; const x=sm559Pick(p),r=x?.r;sm559Seen=r?.ttml||"";if(sm555On("sm56.tie")&&x?.mode==="auto"&&r?.syncType==="line"&&p.timing==="Line"&&p.lines?.some(l=>l.t?.trim()&&!(l.f&4)))return p; if(!sm559Seen||!["syllable","word","line"].includes(r.syncType))return sm559Old(p); const doc=new DOMParser().parseFromString(sm559Seen,"application/xml"),ms=v=>v?Math.round(v.endsWith("ms")?parseFloat(v):1000*v.replace(/s$/,"").split(":").reduce((n,x)=>60*n+Number(x),0)):NaN,rows=[]; for(const el of doc.getElementsByTagNameNS("*","p")){ const s=ms(el.getAttribute("begin")),e=ms(el.getAttribute("end")),t=el.textContent; if(!(s>=0&&e>s)||!t.trim())continue; let w=[],i=0; if(r.syncType!=="line")for(const z of el.getElementsByTagNameNS("*","span")){ if(!z.hasAttribute("begin")||z.getElementsByTagNameNS("*","span").length)continue; const u=z.textContent.trim(),a=ms(z.getAttribute("begin")),b=ms(z.getAttribute("end")),j=t.indexOf(u,i); if(!u)continue; if(j<0||!(a>=s-2&&b>a&&a>=(w.at(-1)?.[0]??0))){w=[];break} if(w.length)w.at(-1)[2]+=t.slice(i,j); w.push([a,b,t.slice(w.length?j:0,j+u.length)]);i=j+u.length} if(w.length)w.at(-1)[2]+=t.slice(i); rows.push(w.length?{s,e:Math.max(e,...w.map(v=>v[1])),t,w}:{s,e,t})} if(!rows.length)return sm559Old(p); const lines=[];let end=0; for(const l of rows.sort((a,b)=>a.s-b.s)){if(l.s-end>=4000)lines.push({s:end,e:l.s,t:"",f:4});lines.push(l);end=Math.max(end,l.e)} return {...p,lines,timing:rows.some(l=>l.w?.length>1)?"Word":"Line"} }catch{return sm559Old(p)}} function sm559Old(p){try{ if(!p?.lines?.length||!["Word","Line"].includes(p.timing))return p; const a=trackInfo(),k=new Set([p.id,...a.trackIds,...ids(a.ext)].filter(Boolean).map(String)),c=window.CiderApp?.app?.config?.globalProperties?.$pinia?._s?.get("lyric-store")?.lyricStore?.find(x=>k.has(String(x.songId))); if(c&&c.info?.provider!=="User")return p; const xml=c?.ttml||window.__CLS52__?.read(a.item)?.ttml; if(!xml)return p; const doc=new DOMParser().parseFromString(xml,"application/xml"),ms=v=>v?Math.round(v.endsWith("ms")?parseFloat(v):1000*v.replace(/s$/,"").split(":").reduce((n,x)=>60*n+Number(x),0)):NaN,n=t=>String(t??"").replace(/\s/g,""),rows=new Map(); for(const r of doc.getElementsByTagNameNS("*","p"))rows.set(ms(r.getAttribute("begin")),r); let hit=0,total=0; const lines=p.lines.map(l=>{ if(l.f&6||!n(l.t))return l;total++; const r=rows.get(l.s)??rows.get(l.s-1)??rows.get(l.s+1); if(!r||n(r.textContent)!==n(l.t))return l;hit++; let i=0,w=[]; for(const z of r.getElementsByTagNameNS("*","span")){ if(!z.hasAttribute("begin")||z.getElementsByTagNameNS("*","span").length)continue; const t=z.textContent.trim(),s=ms(z.getAttribute("begin")),e=ms(z.getAttribute("end")),j=l.t.indexOf(t,i); if(!t)continue; if(j<0||l.t.slice(i,j).trim()||!(s>=l.s-2&&e>s&&s>=(w.at(-1)?.[0]??0)))return l; if(w.length)w.at(-1)[2]+=l.t.slice(i,j); w.push([s,e,l.t.slice(w.length?j:0,j+t.length)]);i=j+t.length} if(w.length>(l.w?.length||0)&&!l.t.slice(i).trim()){w.at(-1)[2]+=l.t.slice(i);return {...l,w,e:Math.max(...w.map(x=>x[1]))}} const e=l.w?.length?Math.max(...l.w.map(x=>x[1])):ms(r.getAttribute("end")); return e>l.s&&e<l.e?{...l,e}:l}); if(!total||hit<total*.7)return p; let end=0;const out=[]; for(const l of lines){if(!(l.f&6)&&n(l.t)&&l.s-end>=4000)out.push({s:end,e:l.s,t:"",f:4});out.push(l);end=Math.max(end,l.e)} return {...p,lines:out,timing:lines.some(l=>l.w?.length>1)?"Word":"Line"} }catch{return p}} const sm558Fixed=true;function sm552DesktopMap(p,now=NaN,gaps=sm556GapRows(p)){if(!gaps.length)return p;const targets=new Set(gaps),native=p.timing==="Word"&&p.lines.some(l=>!(l.f&4)&&l.w?.length>1),active=gaps.find(l=>now>=l.s&&now<l.e),count=sm555On(SM555_DESK_COUNT);return {...p,timing:native||active?"Word":"Line",lines:p.lines.map(l=>{if(!targets.has(l)){if(native||!l.w)return l;const {w,...rest}=l;return rest}const {s,e}=l,d="\u2022",a=Math.round(s+(e-s)/3),b=Math.round(s+2*(e-s)/3),t=d+(count&&active===l?"  "+Math.ceil((e-now)/1000)+" s":""),row={s,e,t:d+" "+d+" "+t};if(native||active===l)row.w=[[s,a,d+" "],[a,b,d+" "],[b,e,t]];return row})}} let sm560Check=0,sm560Sig=""; function sm560Read(p){ const a=trackInfo(),keys=[...a.trackIds,...ids(a.ext)]; if(!keys.includes(String(p.id)))return []; const cache=window.CiderApp?.app?.config?.globalProperties?.$pinia?._s?.get("lyric-store")?.lyricStore||[]; return cache.filter(c=>keys.includes(String(c.songId))).flatMap(c=>(c.lyrics||[]).filter(l=>l.empty&&!l.isBackground).map(l=>({s:Math.round(l.start*1000),e:Math.round(l.end*1000)})))} function sm560Tick(){try{const b=sm552DesktopBridge,p=b?.payload;if(!b?.active||p?.timing!=="Line"||!sm552DesktopEnabled()||Date.now()<sm560Check)return;sm560Check=Date.now()+1000;const g=sm560Read(p),sig=JSON.stringify(g);if(sig!==sm560Sig&&g.length){sm560Sig=sig;sm552DesktopReplay()}}catch{}} function sm560Merge(p,raw){ try{ if(p?.timing!=="Line"||!p.lines?.length||!sm552DesktopEnabled())return p; const gap=l=>!(l.f&2)&&(!String(l.t??"").trim()||/^(?:[.\u2022\u00b7\u25cf]\s*){3}$|^\u2026$/.test(l.t.trim())),stored=sm560Read(p); sm560Sig=JSON.stringify(stored); const all=[...p.lines.filter(gap),...raw.lines.filter(gap),...stored],lines=p.lines.filter(l=>!gap(l)).map(l=>({...l})).sort((a,b)=>a.s-b.s); if(!lines.length)return p; const out=[];let end=0; for(const l of lines){ const prev=out.at(-1),g=all.find(x=>x.s>=end-50&&x.s<l.s&&x.e-x.s>=1000&&Math.abs(x.e-l.s)<=350)||all.find(x=>prev&&x.s>prev.s+150&&x.s<l.s&&x.e-x.s>=1000&&Math.abs(x.e-l.s)<=350&&Math.abs(prev.e-l.s)<=350&&!(prev.f&2)); if(g&&prev&&g.s<end&&g.s>prev.s&&!(prev.f&2)){prev.e=g.s;end=Math.max(g.s,...out.map(v=>v.e))} if(l.s-end>=(g?1000:4000))out.push({s:end,e:l.s,t:"",f:4}); out.push(l);end=Math.max(end,l.e)} const tail=p.lines.find(l=>gap(l)&&l.s>=end&&l.e-l.s>=1000); if(tail)out.push({s:tail.s,e:tail.e,t:"",f:4}); return {...p,lines:out} }catch{return p}} function sm556DesktopTick(){sm560Tick();sm559Tick(); const s=sm552DesktopBridge;if(!s?.active||!s.payload||!s.message||s.cfg?.lyrics==="off"||!sm552DesktopEnabled()||!s.gaps?.length)return;const now=sm556ClockTime(s,s.payload);if(!Number.isFinite(now))return;const g=s.gaps.find(l=>now>=l.s&&now<l.e),key=g?g.s+"|"+Math.ceil((g.e-now)/1000):"idle";if(s.countKey===key)return; const next=sm552DesktopMap(s.payload,now,s.gaps),candidate=JSON.stringify({...s.message,v:JSON.stringify(next)});if(candidate!==s.sent){try{Reflect.apply(s.original,s.webview,[candidate]);s.sent=candidate;s.modified=true;s.countUpdates++}catch(e){s.error=String(e);return}} s.countKey=key; } function sm556ClassicRemaining(dots,now){ if(!Number.isFinite(now)||Number(getComputedStyle(dots).opacity)<=.02||!visible(dots))return 0; for(let el=dots,i=0;el&&i<6;el=el.parentElement,i++){const instances=[el.__vueParentComponent?.props,el.__vnode?.component?.props,el.__vnode?.props];for(const p of instances){if(!p)continue;const l=unref(p.lyric),start=Number(unref(p.start??l?.start)),end=Number(unref(p.end??l?.end)),current=Number(unref(p.current??now));if(Number.isFinite(start)&&Number.isFinite(end)&&Number.isFinite(current)&&start<=current&&current<end)return Math.ceil(end-current)}} const state=sm552DesktopBridge,p=state?.payload,info=trackInfo(),keys=new Set([...info.trackIds,...ids(info.ext)].map(String)); if(p&&(keys.has(String(p.id))||String(state.clock?.id)===String(p.id))){const ms=sm556ClockTime(state,p),t=Number.isFinite(ms)?ms/1000:now;const l=p.lines?.find(x=>(x.f&4)&&Number.isFinite(x.s)&&Number.isFinite(x.e)&&t>=x.s/1000&&t<x.e/1000);if(l)return Math.ceil(l.e/1000-t)} const rows=unref(sm555Cache?.lyricStore);if(Array.isArray(rows)){for(const entry of rows){if(!keys.has(String(entry.songId)))continue;const l=entry.lyrics?.find(x=>x.empty&&Number(x.start)<=now&&now<Number(x.end));if(l)return Math.ceil(Number(l.end)-now)}} sm555FindCache();return 0; } function sm552DesktopStart(){ if(sm552DesktopBridge)return;const webview=window.chrome?.webview;const state={active:false,webview,original:null,descriptor:null,wrapper:null,last:null,modified:false,messages:0,converted:0,error:null,payload:null,message:null,clock:null,cfg:null,gaps:[],sent:null,countKey:null,countUpdates:0};sm552DesktopBridge=state; window.__smDesktopLyricsDots={status:()=>({enabled:sm552DesktopEnabled(),countdown:sm555On(SM555_DESK_COUNT),installed:state.active&&webview?.postMessage===state.wrapper,messages:state.messages,converted:state.converted,countUpdates:state.countUpdates,clock:!!state.clock,error:state.error})}; if((window.__CIDER_IPC__?.version??0)<2||typeof webview?.postMessage!=="function"){state.error="Native IPC unavailable";return} try{state.original=webview.postMessage;state.descriptor=Object.getOwnPropertyDescriptor(webview,"postMessage");state.wrapper=function(...args){ const raw=args[0];let candidate=raw,matched=false; if(state.active&&typeof raw==="string"&&raw.includes("shell.")){try{const m=JSON.parse(raw);if(typeof m?.v==="string"){ if(m.t==="shell.clock"){state.clock=JSON.parse(m.v)} else if(m.t==="shell.cfg"){state.cfg=JSON.parse(m.v);if(state.cfg.lyrics==="off")state.clock=null} else if(m.t==="shell.lyrics"){const rawP=JSON.parse(m.v),p=sm560Merge(sm557Source(rawP),rawP);if(p!==rawP)candidate=JSON.stringify({...m,v:JSON.stringify(p)});matched=true;state.payload=p;state.message=m;state.gaps=sm556GapRows(p);state.countKey=null;if(sm552DesktopEnabled()&&state.gaps.length){const next=sm552DesktopMap(p,sm556ClockTime(state,p),state.gaps);candidate=JSON.stringify({...m,v:JSON.stringify(next)})}} }}catch(e){state.error=String(e);candidate=raw}} if(candidate!==raw)args[0]=candidate;const result=Reflect.apply(state.original,this,args);if(matched){state.last=raw;state.sent=candidate;state.modified=candidate!==raw;state.messages++;state.converted=state.modified?state.gaps.length:0}return result; }; try{webview.postMessage=state.wrapper}catch{}if(webview.postMessage!==state.wrapper){if(state.descriptor&&!state.descriptor.configurable)throw Error("Native postMessage is not writable");Object.defineProperty(webview,"postMessage",{value:state.wrapper,writable:true,configurable:true,enumerable:state.descriptor?.enumerable??true})}if(webview.postMessage!==state.wrapper)throw Error("Native postMessage hook unavailable");state.active=true }catch(e){state.error=String(e)} } function sm552DesktopReplay(){ const s=sm552DesktopBridge;if(!s?.active||!s.last)return; try{Reflect.apply(s.wrapper,s.webview,[s.last])}catch(e){s.error=String(e)} } function sm552DesktopStop(){ const s=sm552DesktopBridge;if(!s)return; s.active=false; if(s.modified&&s.last)try{Reflect.apply(s.original,s.webview,[s.last])}catch{} try{if(s.wrapper&&s.webview?.postMessage===s.wrapper){if(s.descriptor)Object.defineProperty(s.webview,"postMessage",s.descriptor);else delete s.webview.postMessage}}catch{try{if(s.webview.postMessage===s.wrapper)s.webview.postMessage=s.original}catch{}} sm552DesktopBridge=null;delete window.__smDesktopLyricsDots; } function catalogResources(r){const rel=unref(r?.relationships?.catalog);return (Array.isArray(rel)?rel:[rel]).flatMap(x=>Array.isArray(x?.data)?x.data:[]).filter(x=>x&&x.type==='albums');}
const albumIds=v=>[v?.id,v?.attributes?.playParams?.id,v?.attributes?.playParams?.catalogId,v?.attributes?.playParams?.libraryId,...catalogResources(v).map(x=>x.id)].filter(Boolean).map(String);

const libraryRows=new Map(),libraryNames=new Map();let libraryJob=null,libraryLoadedAt=0,libraryEpoch=0,libraryError='',libraryOrigin='none';
function indexLibrary(payload){const raw=unref(payload?.libraryAlbums??payload?.data??payload);const rows=Array.isArray(raw)?raw:raw&&typeof raw==='object'?Object.values(raw):[];let n=0;for(const r of rows){if(!r?.id||!r.attributes?.name||!r.attributes?.artistName||!['albums','library-albums'].includes(r.type))continue;libraryRows.set(String(r.id),r);n++;}libraryNames.clear();for(const r of libraryRows.values()){const k=displayNorm(r.attributes.artistName)+'\u001f'+displayNorm(r.attributes.name);if(!libraryNames.has(k))libraryNames.set(k,[]);libraryNames.get(k).push(r);}return n;}
function libraryMatch(info){if(!info)return null;for(const k of info.keys??[]){if(k.startsWith('id:')&&libraryRows.has(k.slice(3))){const r=libraryRows.get(k.slice(3));if(!info.album||!info.artist||exactAlbum(r,info))return r;}}const hits=libraryNames.get(displayNorm(info.artist)+'\u001f'+displayNorm(info.album))??[];if(hits.length===1)return hits[0];const candidates=hits.filter(r=>info.year&&String(r.attributes?.releaseDate??'').startsWith(String(info.year)));if(candidates.length===1)return candidates[0];const catIds=new Set(hits.map(r=>catalogAlbumId({resource:r})).filter(Boolean));return hits.length>1&&catIds.size===1&&hits.every(r=>catalogAlbumId({resource:r}))?hits[0]:null;}
function enrichAlbum(info){if(!info)return info;const indexed=libraryMatch(info),resource=info.resource??indexed??info.libraryResource;return resource?{...info,album:info.album||text(resource.attributes?.name),artist:info.artist||text(resource.attributes?.artistName),resource,libraryResource:indexed??info.libraryResource,keys:[...new Set([...(info.keys??[]),...albumIds(resource).map(x=>'id:'+x),...albumIds(indexed??info.libraryResource).map(x=>'id:'+x)])]}:info;}
async function loadLibraryIndex(force=false){if(libraryJob)return libraryJob;if(!force&&Date.now()-libraryLoadedAt<120000)return libraryRows.size;const epoch=libraryEpoch;libraryJob=(async()=>{await Promise.resolve();try{const app=globalThis.CiderApp;const pinia=app?.app?.config?.globalProperties?.$pinia;const live=pinia?._s?.get?.('library-store');const n=indexLibrary(unref(live?.Albums));if(n)libraryOrigin='live library';else{const cached=await app?.DataStore?.getJSON?.('library/albums');if(epoch!==libraryEpoch)return 0;if(indexLibrary(cached))libraryOrigin='Cider DataStore library/albums';}if(!libraryRows.size&&typeof app?.v3==='function'&&settings.appleMotionFallback){let offset=0;for(let page=0;page<50;page++){if(epoch!==libraryEpoch||!active||!settings.appleMotionFallback)break;const res=await app.v3('/v1/me/library/albums',{offset,limit:100,include:'catalog','art[url]':'f'},{suppressServiceIssue:true,throwOnHTTPError:true});if(epoch!==libraryEpoch)return 0;const rows=dataArray(res);if(!rows.length)break;indexLibrary(rows);libraryOrigin='library API';offset+=rows.length;const next=res?.data?.next??res?.next;if(!next&&rows.length<100)break;}}libraryError='';}catch(e){libraryError=String(e?.message||e).slice(0,200);}finally{if(epoch===libraryEpoch){libraryLoadedAt=Date.now();libraryJob=null;schedule();}}return libraryRows.size;})();return libraryJob;}




function hostCustomizationStore(app=globalThis.CiderApp,plugins=globalThis.__PLUGINSYS__,doc=globalThis.document){
 const vue=app?.app??doc?.querySelector?.('#app')?.__vue_app__;const provides=vue?._context?.provides;const roots=[app?.store,vue?.config?.globalProperties?.$pinia,plugins?.Stores?.appleMusicStore?._p,plugins?.Stores?.playbackFacadeStore?._p,...(provides?Reflect.ownKeys(provides).map(k=>provides[k]).filter(x=>x?._s?.get):[])];
 for(const root of roots){const store=root?._s?.get?.('customization-store');if(store&&typeof store.lookup==='function'&&typeof store.pieceFor==='function')return store;}
 return null;
}
function registryAlbumIds(info){if(!info)return null;info=enrichAlbum(info);const resources=[info.resource,info.libraryResource,info.ar].filter(Boolean);const all=[...new Set([...resources.flatMap(albumIds),...(info.keys??[]).filter(k=>k.startsWith('id:')).map(k=>k.slice(3))])];const catalogId=catalogAlbumId(info);const libraryId=resources.find(r=>r.type==='library-albums'&&/^[a-z]\.[A-Za-z0-9]{1,64}$/.test(String(r.id)))?.id??all.find(v=>/^[a-z]\.[A-Za-z0-9]{1,64}$/.test(v));return catalogId||libraryId?{kind:'album',...(catalogId?{catalogId}:{}),...(libraryId?{libraryId:String(libraryId)}:{})}:null;}
function registryAssetPath(id){return typeof id==='string'&&/^[a-f0-9]{64}$/.test(id)?'/customizations/assets/'+id:null;}
function registryImagePaths(piece,width=600){const original=piece?.image;const candidates=[original,...Object.values(piece?.derivatives??{})].filter(x=>registryAssetPath(x?.asset)&&Number.isFinite(Number(x.width))&&Number(x.width)>0);candidates.sort((a,b)=>Math.abs(Math.log(Number(a.width)/width))-Math.abs(Math.log(Number(b.width)/width))||Number(b.width)-Number(a.width));return [...new Set(candidates.map(x=>registryAssetPath(x.asset)))];}
function registryImage(piece,width=600){return registryImagePaths(piece,width)[0]??null;}



function registrySlotPiece(store,entry,slot){
 const r=entry?.record;if(r?.kind!=='album')return null;
 const ref=r.artwork?.[slot];if(!ref)return null;
 try{const p=store.pieceFor(ref);return p&&p.type===slot&&!p.hiddenAt&&p.id===ref.id&&p.origin===ref.origin?p:null;}catch{return null;}
}
function registryEntry(store,ids){if(!ids)return null;try{const e=store.lookup(ids);return e?.record?.kind==='album'?e:null;}catch{return null;}}
function registryStillSelection(store,ids,width=600){
 if(!store||unref(store.available)!==true||!ids)return null;
 const library=ids.libraryId?registryEntry(store,{kind:'album',libraryId:ids.libraryId}):null;
 const catalog=ids.catalogId?registryEntry(store,{kind:'album',catalogId:ids.catalogId}):null;
 
 for(const [scope,entry] of [['library',library],['catalog',catalog]]){
  const piece=registrySlotPiece(store,entry,'still');const paths=registryImagePaths(piece,width);
  if(paths.length)return {entry,piece,paths,scope};
 }
 return null;
}



const orphanStillAlbums=new Map(), orphanStillAttempts=new Map();
const confirmedStillAlbums=new Map([['l.1bpUv4C',{album:'Three Days Grace (Expanded Edition)',artist:'Three Days Grace',catalogIds:[],source:'user-confirmed library identity'}]]);
let orphanStillJob=null,orphanStillEpoch=0;
function stillRecordLibraryIds(record){return [...new Set((record?.ids?.library??[]).map(x=>typeof x==='string'?x:x?.id).filter(x=>typeof x==='string'&&/^l\.[A-Za-z0-9]{1,64}$/.test(x)))];}
function stillIdentity(id){return orphanStillAlbums.get(id)??confirmedStillAlbums.get(id)??null;}
function orphanStillSelection(info,store,width=600){
 if(!info||!store||unref(store.available)!==true)return null;
 const ids=registryAlbumIds(info), matches=[];
 for(const [id,r] of unref(store.records)?.entries?.()??[]){
  if(r?.kind!=='album'||!r.artwork?.still)continue;
  const entry={id,record:r},piece=registrySlotPiece(store,entry,'still');
  const paths=registryImagePaths(piece,width);if(!paths.length)continue;
  const libraryIds=stillRecordLibraryIds(r);
  for(const libraryId of libraryIds){
   
   if(ids?.libraryId===libraryId){matches.push({entry,piece,paths,scope:'record-library'});break;}
   const alias=stillIdentity(libraryId);if(!alias)continue;
   if(displayNorm(alias.album)!==displayNorm(info.album))continue;
   const suppliedArtist=displayNorm(info.artist), expectedArtist=displayNorm(alias.artist);
   
   
   const confirmed=confirmedStillAlbums.get(libraryId);
   if(suppliedArtist?suppliedArtist!==expectedArtist:!(confirmed&&displayNorm(confirmed.album)===displayNorm(info.album)))continue;
   const cats=[...new Set([...(r.ids?.catalog??[]).map(String),...(alias.catalogIds??[])])];
   if(ids?.catalogId&&cats.length&&!cats.includes(String(ids.catalogId)))continue;
   matches.push({entry,piece,paths,scope:'resolved-library-album'});break;
  }
 }
 return matches.length===1?matches[0]:null;
}
async function resolveUnindexedStillRecords(force=false,store=hostCustomizationStore(),client=globalThis.CiderApp){
 if(orphanStillJob)return orphanStillJob;
 if(!store||unref(store.available)!==true||typeof client?.v3!=='function')return [];
 const epoch=orphanStillEpoch;
 const ids=new Set();for(const [,r] of unref(store.records)?.entries?.()??[]){if(r?.kind!=='album'||!r.artwork?.still)continue;for(const id of stillRecordLibraryIds(r)){if(!libraryRows.has(id)&&!confirmedStillAlbums.has(id)&&(!orphanStillAttempts.has(id)||force||Date.now()-orphanStillAttempts.get(id).at>300000))ids.add(id);}}
 if(!ids.size)return [];
 orphanStillJob=(async()=>{await Promise.resolve();const report=[];
 for(const id of ids){if(epoch!==orphanStillEpoch)break;const at=Date.now();orphanStillAttempts.set(id,{at,state:'loading'});
  try{const response=await client.v3('/v1/me/library/albums/'+encodeURIComponent(id),{include:'catalog'},{suppressServiceIssue:true,throwOnHTTPError:true});if(epoch!==orphanStillEpoch)break;
   const row=dataArray(response).find(x=>String(x?.id)===id);const album=text(row?.attributes?.name),artist=text(row?.attributes?.artistName)||text(catalogResources(row)[0]?.attributes?.artistName);
   if(!album||!artist){orphanStillAlbums.delete(id);orphanStillAttempts.set(id,{at,state:'missing identity',album});report.push({id,state:'missing identity',album});continue;}
   const alias={album,artist,catalogIds:catalogResources(row).map(x=>String(x.id)),source:'library album API'};orphanStillAlbums.set(id,alias);orphanStillAttempts.set(id,{at,state:'resolved',album,artist});report.push({id,state:'resolved',album,artist});
  }catch(e){if(epoch!==orphanStillEpoch)break;orphanStillAttempts.set(id,{at,state:'failed',error:String(e?.message||e).slice(0,160)});report.push({id,state:'failed'});}
 }
 return report;})().finally(()=>{if(epoch===orphanStillEpoch){orphanStillJob=null;schedule();}});
 return orphanStillJob;
}
function registryArtwork(info,width=600,store=hostCustomizationStore()){
 if(!store||unref(store.available)!==true)return null;const ids=registryAlbumIds(info);
 const entry=registryEntry(store,ids),selection=registryStillSelection(store,ids,width)??orphanStillSelection(info,store,width);
 if(!entry&&!selection)return null;
 const still=selection?.piece??null,motion=registrySlotPiece(store,entry,'motion');
 return {recordId:entry?.id??selection?.entry?.id,stillRecordId:selection?.entry?.id??null,stillScope:selection?.scope??null,still:selection?.paths[0]??null,stillPaths:selection?.paths??[],motion:registryAssetPath(motion?.clip?.asset),poster:registryImage(motion,width),origin:still?.origin??motion?.origin??null};
}
function registryMotionURL(info,width=600,base=globalThis.location?.href){const path=registryArtwork(info,width)?.motion;return path&&base?new URL(path,base).href:null;}
function registryDiagnostics(){const st=hostCustomizationStore();const records=unref(st?.records),pieces=unref(st?.pieces);const out={available:unref(st?.available)===true,storeFound:!!st,status:unref(st?.status)??'unavailable',records:records?.size??0,pieces:pieces?.size??0,matched:0,still:0,motion:0,albums:[]};for(const r of libraryRows.values()){const info={album:r.attributes?.name,artist:r.attributes?.artistName,resource:r,keys:keysFor(r.attributes?.name,r.attributes?.artistName,albumIds(r))};const a=registryArtwork(info,600,st);if(!a)continue;out.matched++;if(a.still)out.still++;if(a.motion)out.motion++;out.albums.push({album:info.album,artist:info.artist,still:!!a.still,motion:!!a.motion});}return out;}

const keysFor=(album,artist,ids=[])=>[...new Set([...ids.map(x=>'id:'+x),...(album&&artist?['name:'+norm(artist)+'\u001f'+norm(album)]:[])])];
function trackInfo(store=globalThis.__PLUGINSYS__?.Stores?.appleMusicStore){
 const item=unref(store?.nowPlayingItem)||unref(store?.nowPlayingExtended); if(!item)return {album:'',artist:'',keys:[],trackIds:[],store};
 const ext=unref(store?.nowPlayingExtended), trackIds=ids(item);
 const same=ext&&(ext===item||ids(ext).some(x=>trackIds.includes(x)));
 const a=item.attributes??item,b=same?(ext.attributes??ext):{};
 const ar=item.relationships?.albums?.data?.[0]??(same?ext.relationships?.albums?.data?.[0]:null);
 const album=text(ar?.attributes?.name)||text(a.albumName)||text(b.albumName)||text(a.albumTitle);
 const artist=text(ar?.attributes?.artistName)||text(a.albumArtistName)||text(b.albumArtistName)||text(a.artistName)||text(b.artistName);
 const ai=[...albumIds(ar),...[a.albumId,b.albumId].filter(Boolean).map(String)];
 return {album,artist,keys:keysFor(album,artist,ai),trackIds,store,item,ar,ext:same?ext:null};
}
function localVideoURL(value,base=globalThis.location?.href){
 if(typeof value!=='string'||!value||!base)return null;
 try{const u=new URL(value,base), origin=new URL(base).origin;
 if(u.origin!==origin)return null;
 if(u.protocol==='blob:'||u.protocol==='http:'||u.protocol==='https:')return u.href;
 }catch{}return null;
}
function nativeAssetURL(value,base=globalThis.location?.href){const u=localVideoURL(value,base);if(!u)return null;try{const p=new URL(u).pathname;return /^\/customizations\/assets\/[a-f0-9]{64}\/?$/i.test(p)?u:null;}catch{return null;}}
function metadataVideo(info){
 const s=info.store; if(!info.trackIds.length)return null;
 const owner=unref(s?.editorialVideoOwnerId);
 const list=[info.ar?.attributes?.editorialVideo,info.item?.attributes?.editorialVideo,info.ext?.attributes?.editorialVideo];
 if(owner!=null&&info.trackIds.includes(String(owner)))list.push(unref(s?.editorialVideo));
 for(const a of list)for(const k of ['motionDetailSquare','motionSquareVideo1x1','motionDetailTall','motionTallVideo3x4']){
 const u=localVideoURL(a?.[k]?.video); if(u&&!u.startsWith('blob:')&&!/\.m3u8(?:[?#]|$)/i.test(u))return u;
 }
 if(owner!=null&&info.trackIds.includes(String(owner))){const u=localVideoURL(unref(s?.currentVideoArtworkUrl));if(u&&(nativeAssetURL(u)||/\.mp4(?:[?#]|$)/i.test(u)||/\.webm(?:[?#]|$)/i.test(u)))return u;}
 return null;
}
function visible(el){try{const r=el.getBoundingClientRect();return el.isConnected&&r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden'&&getComputedStyle(el).display!=='none';}catch{return false;}}
function pageResource(el){
 
 const possible=[el.item,el.__vueParentComponent?.props?.item,el.__vueParentComponent?.parent?.props?.item,el.__vueParentComponent?.props?.album,el.__vueParentComponent?.parent?.props?.album];
 return possible.map(unref).find(v=>v&&typeof v==='object'&&/^(library-)?albums$/.test(v.type??'')&&v.attributes?.name)||null;
}
function albumHeader(el){
 
 if(el.closest('.immersive-artwork,.immersive-layer,.immersive-layer-host,[data-self-motion-overlay]'))return null;
 let node=el;
 for(let i=0;i<5&&node;i++,node=node.parentElement){
   const details=Array.from(node.children??[]).find(x=>x.classList?.contains('album-details'));
   if(details)return {root:node,details};
 }
 return null;
}
function sourceOf(video){return video.currentSrc||video.getAttribute('src')||video.src||video.querySelector('source[src]')?.getAttribute('src')||'';}


const albumIdentityHints=new Map();
function rememberIdentityHint(info){if(!info?.album||!info.artist)return;const k=norm(info.album), artist=norm(info.artist);let hints=albumIdentityHints.get(k);if(!hints)albumIdentityHints.set(k,hints=new Map());hints.set(artist,{album:info.album,artist:info.artist,keys:info.keys??[]});}
function observedAlbums(doc=document,playing=trackInfo(),manualArtist=''){
 const out=[]; const seen=new Set();
 for(const video of doc.querySelectorAll('video.animated-artwork-video, .animated video')){
   if(video.closest('[data-self-motion-overlay],.immersive-artwork,.player-modal'))continue;
   const animation=video.closest('.animated'); const el=video.closest('.artwork[alt]');
   if(!el||!animation||!el.isConnected)continue;
   const raw=sourceOf(video),url=nativeAssetURL(raw,doc.location.href)||localVideoURL(raw,doc.location.href);
   
   const header=albumHeader(el); if(!url||(!nativeAssetURL(raw,doc.location.href)&&!header))continue;
   const r=pageResource(el);const album=text(r?.attributes?.name)||text(el.getAttribute('alt'))||text(header?.details.querySelector('.title-text')?.textContent);
   if(!album)continue;
   const samePlaying=norm(playing?.album)===norm(album)&&!!playing?.artist;
   const hints=albumIdentityHints.get(norm(album));const hint=hints?.size===1?[...hints.values()][0]:null;
   const artist=text(r?.attributes?.artistName)||text(header?.details.querySelector('.artist-chips')?.textContent)||text(header?.details.querySelector('.artistLink')?.textContent)||text(manualArtist)||(samePlaying?playing.artist:'')||hint?.artist||'';
   const keys=keysFor(album,artist,albumIds(r));
   if(artist&&samePlaying&&norm(artist)===norm(playing.artist))keys.push(...(playing.keys??[]));
   if(artist&&hint&&norm(hint.artist)===norm(artist))keys.push(...hint.keys);
   const identity=norm(album)+'|'+norm(artist)+'|'+url;if(seen.has(identity))continue;seen.add(identity);
   const vid=animation.getAttribute('vid')||url;
   out.push({album,artist,keys:[...new Set(keys)],url,urls:[url],ready:video.readyState>=2,vid,element:el,video,protocol:new URL(url).protocol,hasSrcObject:!!video.srcObject,customAsset:!!nativeAssetURL(url,doc.location.href)});
 }
 return out;
}
let dbPromise;
function db(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
 const q=indexedDB.open(DB,1);q.onupgradeneeded=()=>q.result.createObjectStore('albums');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);q.onblocked=()=>reject(new Error('IndexedDB blocked'));
 }).catch(e=>{dbPromise=null;throw e;});return dbPromise;}
async function transact(mode,fn){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('albums',mode);let value;try{value=fn(tx.objectStore('albums'));}catch(e){reject(e);return;}tx.oncomplete=()=>resolve(value?.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('DB aborted'));});}
const read=k=>transact('readonly',s=>s.get(k));
const all=()=>transact('readonly',s=>s.getAll());
const write=(keys,record)=>transact('readwrite',s=>{for(const k of keys)s.put(record,k);});
const clear=()=>transact('readwrite',s=>s.clear());
async function fetchClip(url){
 if(!localVideoURL(url))throw new Error('Video source is not local to Cider.');
 const ctl=new AbortController();const timeout=setTimeout(()=>ctl.abort(),15000);
 try{
 const response=await fetch(url,{signal:ctl.signal,credentials:'same-origin',redirect:'error'});
 if(!response.ok)throw new Error('Video fetch HTTP '+response.status);
 const length=Number(response.headers.get('content-length'));if(length>MAX)throw new Error('Video too large');
 let blob;
 if(response.body?.getReader){const reader=response.body.getReader(), chunks=[];let total=0;try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX){await reader.cancel();throw new Error('Video too large');}chunks.push(value);}blob=new Blob(chunks);}finally{reader.releaseLock();}}
 else blob=await response.blob();
 if(!blob.size||blob.size>MAX)throw new Error('Invalid video size');
 const bytes=new Uint8Array(await blob.slice(0,32).arrayBuffer());
 const mp4=bytes.length>=12&&String.fromCharCode(...bytes.slice(4,8))==='ftyp';
 const webm=bytes[0]===0x1a&&bytes[1]===0x45&&bytes[2]===0xdf&&bytes[3]===0xa3;
 if(!mp4&&!webm)throw new Error('Not a complete MP4/WebM video (possibly a MediaSource URL)');
 return blob.slice(0,blob.size,mp4?'video/mp4':'video/webm');
 }finally{clearTimeout(timeout);}
}
let active=false,timer=null,observer=null,style=null,menuOff=[],generation=0,loadedKey='',loaded=null,objectURL=null,objectBlob=null,lastError='',lastSaved='',scheduled=false;
const attempts=new Map(),pending=new Set(),mounts=new Map();
const settings={enabled:true,autoLearn:true,previews:true,nativeAppBackground:true,nativeImmersiveBackground:true,fullAlbumBackground:true,previewLimit:0,previewLimitRevision:3,aacBadgeFallback:true,appleMotionFallback:true,localMotionEnabled:true,miniPlayerMotion:true,localStaticArtwork:true};
try{const old=JSON.parse(localStorage.getItem(DB+'.settings')||'{}');Object.assign(settings,old);if(old.previewLimitRevision!==3){settings.previewLimit=0;settings.previewLimitRevision=3;}}catch{}
settings.autoLearn=true; settings.previewLimit=0;
function previewLimit(){return 12;}

const displayNorm=v=>norm(v).replace(/[‘’‛`´]/g,"'").replace(/[“”]/g,'"').replace(/[‐‑‒–—−]/g,'-').replace(/\s*([:;,!?])\s*/g,'$1').replace(/\s*\.\s*\.\s*\./g,'...').replace(/\s*-\s*/g,'-');
function lpuEdition(album,artist){
 if(displayNorm(artist)!=='linkin park')return '';
 let a=displayNorm(album).replace(/^linkin park\s+/,'').trim();const hasUnderground=/^(?:lp\s+underground|underground|lpu(?:\s|\d|x))/i.test(a);a=a.replace(/^(?:lp\s+|lpu\s*)/,'').trim();
 if(/^(?:hybrid theory ep|hybrid theory \(ep\))$/.test(a))return '1';
 if(/^mmm\s*\.*\s*cookies(?:[\s:!\-].*)?$/.test(a))return '8';
 if(a==='a decade underground')return 'decade';if(a==='songs from the underground')return 'songs';
 if(!hasUnderground)return '';a=a.replace(/^underground\s*/,'').replace(/^v(?=\d)/,'').replace(/\s*:\s*demos$|\s+demos$/,'').replace(/\.0$/,'').trim();
 const map={x:'10',eleven:'11',xiii:'13',xiv:'14',sixteen:'16'};
 a=map[a]||a;return /^(?:[1-9]|1[0-6])$/.test(a)?a:'';
}
const aliasKey=(album,artist)=>album&&artist?'name:'+displayNorm(artist)+'\u001f'+displayNorm(album):'';
const equivalent=(a,b)=>{if(!a||!b)return false;const x=aliasKey(a.album,a.artist),y=aliasKey(b.album,b.artist);return !!x&&x===y||!!lpuEdition(a.album,a.artist)&&lpuEdition(a.album,a.artist)===lpuEdition(b.album,b.artist);};
const recordIdentity=r=>JSON.stringify([r.keys?.[0]??'',r.updated??0,r.blob?.size??0]);
function buildAliasIndex(rows){const out=new Map();for(const r of rows){if(!(r.blob instanceof Blob))continue;const edition=lpuEdition(r.album,r.artist);for(const k of [aliasKey(r.album,r.artist),...(edition?['lpu:'+edition]:[])]){if(!k)continue;const prev=out.get(k);if(!prev||Number(r.updated||0)>Number(prev.updated||0))out.set(k,r);}}return out;}

function saveSettings(){try{localStorage.setItem(DB+'.settings',JSON.stringify(settings));}catch{}}
function refresh(){if(!settings.appleMotionFallback)officialQueue.clear();if(active)syncNativeMotion(trackInfo());stopNative();nativePoster=null;nativeFailedKey='';nativeMeshError='';loadedKey='';generation++;loaded=null;reloadPreviewIndex();schedule();}
async function remember(candidate,force=false){
 if(!candidate.keys.length||!candidate.url)throw new Error('Album identity or local motion video is not exposed');
 const key=candidate.keys.join('|');if(pending.has(key))return false;
 const fingerprint=key+'|'+candidate.url;
 if(!force&&attempts.has(fingerprint)&&Date.now()-attempts.get(fingerprint)<60000)return false;
 attempts.set(fingerprint,Date.now());if(attempts.size>256)attempts.delete(attempts.keys().next().value);
 pending.add(key);
 try{
 const existing=await read(candidate.keys[0]);
 if(!force&&existing?.vid&&candidate.vid===existing.vid&&existing.assetURL===candidate.url){
   attempts.set(fingerprint,Infinity);
   // If a second identity (catalog vs library) was discovered, store it too.
   if(candidate.keys.some(k=>!existing.keys?.includes(k))){const merged=[...new Set([...(existing.keys??[]),...candidate.keys])];await write(merged,{...existing,keys:merged});reloadPreviewIndex();}
   return false;
 }
 let blob,err;for(const url of candidate.urls??[candidate.url]){try{blob=await fetchClip(url);break;}catch(e){err=e;}}if(!blob)throw err??new Error('No readable motion file');
 const record={album:candidate.album,artist:candidate.artist,keys:candidate.keys,vid:candidate.vid,assetURL:candidate.url,blob,updated:Date.now()};
 await write(candidate.keys,record);attempts.set(fingerprint,Infinity);lastSaved=candidate.artist+' / '+candidate.album;lastError='';console.info(PREFIX,'Saved album motion:',lastSaved,blob.size);const now=trackInfo();if(now.keys.some(k=>candidate.keys.includes(k))||aliasKey(now.album,now.artist)===aliasKey(candidate.album,candidate.artist)){loadedKey='';generation++;loaded=null;}reloadPreviewIndex();schedule();return true;
 }catch(e){lastError=String(e?.message||e);console.warn(PREFIX,'Could not save artwork:',candidate.album,lastError);throw e;}finally{pending.delete(key);}
}
function candidates(info){
 return observedAlbums(document,info).map(c=>{
   // Associate catalog/library IDs only when the page artist and album agree with playback.
   if(equivalent(c,info))c.keys=[...new Set([...c.keys,...info.keys])];
   return c;
 });
}
function loadAlbum(info){const key=info.keys.join('|');if(key===loadedKey)return;loadedKey=key;loaded=null;const g=++generation;
 if(!key)return;(async()=>{for(const k of info.keys){const r=await read(k);if(g!==generation)return;if(r?.blob instanceof Blob){loaded=r;schedule();return;}}})().catch(e=>{lastError=String(e?.message||e);});}
function mediaURL(blob){if(blob!==objectBlob){if(objectURL)URL.revokeObjectURL(objectURL);objectBlob=blob;objectURL=blob?URL.createObjectURL(blob):null;}return objectURL;}
function source(info){if(!settings.localMotionEnabled){mediaURL(null);return null;}const native=registryMotionURL(info,1080);if(native){mediaURL(null);return native;}const r=matchFor(info);if(r?.blob)return mediaURL(r.blob);if(loaded?.blob&&loadedKey===info.keys.join('|'))return mediaURL(loaded.blob);mediaURL(null);return metadataVideo(info)||candidates(info).find(c=>c.customAsset&&c.ready&&equivalent(c,info))?.url||null;}
// v3: previews and immersive backgrounds share the existing v2 cache.
const previewIndex=new Map(), previewURLs=new Map();let previewAliases=new Map();
let previewRevision=0, previewIndexLoaded=false;
async function reloadPreviewIndex(){
 const rev=++previewRevision;
 try{const rows=await all();if(!active||rev!==previewRevision)return;
 previewIndex.clear();for(const r of rows)if(r?.blob instanceof Blob)for(const key of new Set([...(r.keys??[]),...(r.bulkExact?[]:keysFor(r.album,r.artist))]))previewIndex.set(key,r);
 previewAliases=buildAliasIndex(rows.filter(r=>!r.bulkExact));previewIndexLoaded=true;schedule();}catch(e){lastError=String(e?.message||e);}
}
// Cider 4.1 RichAlbumGrid uses ri-shelf-item, not MediaItem's mediaitem-card.
const STANDARD_CARD='.mediaitem-card[item-type="albums"],.mediaitem-card[item-type="library-albums"]';
const RICH_CARD='.ri-shelf-item[sfc-name="RichAlbumGridItem"],.ri-shelf-item[data-v-3b34dd20],.rich-item-grid .ri-shelf-item,.ri-shelf .ri-shelf-item';
const CARD_SELECTOR=STANDARD_CARD+','+RICH_CARD;
function previewHosts(doc=document){
 // Inspect the actual artwork canvas and its album-card ancestor. No generic song tiles.
 return [...new Set([...doc.querySelectorAll(CARD_SELECTOR)].filter(card=>!card.closest('.player-modal,.immersive-layer,[data-self-motion-overlay]')).map(card=>card.querySelector('.amac')||card.querySelector('.shelf-artwork:has(img.amac__surface)')||card.querySelector('.artwork:has(img)')).filter(Boolean))];
}
function albumResourceForCard(card,host){
 const valid=r=>r&&/^(library-)?albums$/.test(r.type??'')&&r.attributes?.name;
 for(const el of [card,host]){const direct=[el?.item,el?.album].map(unref).find(valid);if(direct)return direct;let c=el?.__vueParentComponent;for(let i=0;c&&i<6;i++,c=c.parent){const r=[c.props?.item,c.props?.album].map(unref).find(valid);if(r)return r;}}
 return null;
}
function cardInfo(host){
 const card=host.closest(CARD_SELECTOR);if(!card)return null;
 let r=albumResourceForCard(card,host);const rich=card.matches(RICH_CARD);
 const album=text(r?.attributes?.name)||text(v52OriginalTitle(card.querySelector('.item-name .title-text .ellipsis')))||text(v52OriginalTitle(card.querySelector('.item-name .title-text')))||text(card.querySelector('.item-name')?.getAttribute('title'))||text(card.querySelector('.item-name')?.textContent);
 // The rich-grid artist row also contains a release-year badge. Read only the title node.
 const artist=text(r?.attributes?.artistName)||text(card.querySelector('.artistLink .title-text')?.getAttribute('title'))||text(card.querySelector('.artistLink .title-text')?.textContent)||text(card.querySelector('.artistLink')?.textContent).replace(/\s*·\s*\d{4}\s*$/,'').trim();
 const keys=keysFor(album,artist,[...albumIds(r),...(card.getAttribute('data-item-id')?[card.getAttribute('data-item-id')]:[])]);const year=Number(card.querySelector('.release-year-badge')?.textContent?.trim())||null;const info=enrichAlbum({album,artist,keys,year,card,resource:r,layout:rich?'rich-album-grid':'mediaitem-card'});rememberIdentityHint(info);return info;
}
function recordFor(keys,album='',artist=''){for(const k of keys){const r=previewIndex.get(k);if(r)return r;}const e=lpuEdition(album,artist);return previewAliases.get(aliasKey(album,artist))??(e?previewAliases.get('lpu:'+e):null)??null;}
function matchFor(info){return info?recordFor(info.keys,info.album,info.artist):null;}
function previewURL(record,used){const k=recordIdentity(record);used.add(k);let u=previewURLs.get(k);if(!u){u=URL.createObjectURL(record.blob);previewURLs.set(k,u);}return u;}
function inViewport(el){if(!visible(el))return false;let r=el.getBoundingClientRect();let left=Math.max(0,r.left),right=Math.min(innerWidth,r.right),top=Math.max(0,r.top),bottom=Math.min(innerHeight,r.bottom);for(let n=el.parentElement;n&&n!==document.body;n=n.parentElement){const css=getComputedStyle(n);if(/auto|scroll|hidden|clip/.test(css.overflowX)||/auto|scroll|hidden|clip/.test(css.overflowY)){const b=n.getBoundingClientRect();if(/auto|scroll|hidden|clip/.test(css.overflowX)){left=Math.max(left,b.left);right=Math.min(right,b.right);}if(/auto|scroll|hidden|clip/.test(css.overflowY)){top=Math.max(top,b.top);bottom=Math.min(bottom,b.bottom);}}}return right-left>1&&bottom-top>1;}
// Native background routing, inspected against original host build.
// ChromeArtworkBlurMap and ImmersiveLayout's Default use currentArtworkUrlHiRes.
// Simple artwork uses currentArtworkUrl; GradientMesh reads nowPlayingExtended.attributes.artwork.
// Do NOT replace native canvases, write config, or play a second background video.
const albumBackdropMarker = 'data-sm-album-backdrop'; const albumSurfaceMarker = 'data-sm-album-surface'; const albumBackdropCSS = ` .root-layout-container.browser-layer:has(> .top-blurmap[data-sm-album-backdrop]) { background-image: none !important; } .root-layout-container.browser-layer:has(> .top-blurmap[data-sm-album-backdrop])::before { background-image: none !important; background-color: transparent !important; }  [${albumBackdropMarker}], [${albumBackdropMarker}] :is(.blurmap-container,.blurmap-wrapper,.blurmap-gpu) { mask-image: none !important; -webkit-mask-image: none !important; clip-path: none !important; opacity: 1 !important; } [${albumSurfaceMarker}] { background-color: transparent !important; background-image: none !important; } [${albumSurfaceMarker}~="before"]::before, [${albumSurfaceMarker}~="after"]::after { background-color: transparent !important; background-image: none !important; } `; const albumBackground = {backdrop: null, header: null, surfaces: new Map(), checkedAt: -Infinity}; function clearAlbumBackground() { albumBackground.backdrop?.removeAttribute(albumBackdropMarker); for (const layer of albumBackground.surfaces.keys()) layer.removeAttribute(albumSurfaceMarker); albumBackground.surfaces.clear(); albumBackground.backdrop = null; albumBackground.header = null; albumBackground.checkedAt = -Infinity; } function fullAlbumBackgroundStatus() { return { enabled: settings.fullAlbumBackground !== false, active: !!albumBackground.backdrop?.isConnected, surfaces: [...albumBackground.surfaces.keys()].map(el => String(el.className || el.tagName)), }; } function albumBackdropContext() { const selector = '.root-layout-container.browser-layer'; const excluded = '.player-modal,.immersive-layer,.mini-player,.miniplayer,.oobe-wrapper,[inert],[hidden]'; for (const header of document.querySelectorAll('.album-details')) { if (header.closest(excluded) || !visible(header)) continue; const shell = header.closest(selector); const backdrop = shell?.querySelector(':scope > .top-blurmap'); const renderer = backdrop?.querySelector('.blurmap-container .blurmap'); if (!renderer || !visible(backdrop) || !visible(renderer)) continue; return {header, shell, backdrop}; } return null; } function syncFullAlbumBackground() { const context = settings.enabled && settings.fullAlbumBackground !== false && albumBackdropContext(); if (!context) { clearAlbumBackground(); return; } const {header, shell, backdrop} = context; if (albumBackground.header !== header || albumBackground.backdrop !== backdrop) { clearAlbumBackground(); albumBackground.header = header; albumBackground.backdrop = backdrop; backdrop.setAttribute(albumBackdropMarker, ''); } const now = performance.now(); if (now - albumBackground.checkedAt < 160) return; albumBackground.checkedAt = now; const path = []; for (let node = header.parentElement; node && node !== shell; node = node.parentElement) { path.push(node); } const frame = shell.getBoundingClientRect(); const wide = rect => rect.width >= frame.width * 0.68; const scrollport = path.find(node => { return wide(node.getBoundingClientRect()) && /^(auto|scroll|overlay)$/.test(getComputedStyle(node).overflowY) && node.scrollHeight > node.clientHeight + 4; }); const page = path.findLast(node => !node.contains(backdrop) && wide(node.getBoundingClientRect())); const wanted = new Map(); const checked = new Set(); function consider(node, onHeaderPath) { if (checked.has(node) || node === backdrop || node.contains(backdrop)) return; checked.add(node); if (node.matches('button,a,canvas,img,video,svg') || node.closest('.artwork,.mediaitem-card,.ri-shelf-item,[role="dialog"],.player-modal,.mini-player,.miniplayer')) return; const rect = node.getBoundingClientRect(); const minHeight = frame.height * (onHeaderPath ? 0.18 : 0.24); if (!wide(rect) || rect.height < minHeight) return; const flags = []; for (const pseudo of ['before', 'after']) { const current = getComputedStyle(node, '::' + pseudo); if (current.content !== 'none' && current.content !== 'normal' && /^(absolute|fixed)$/.test(current.position) && parseFloat(current.width) >= rect.width * 0.68 && parseFloat(current.height) >= minHeight) flags.push(pseudo); } const previous = albumBackground.surfaces.get(node) || ''; const css = getComputedStyle(node); if (albumBackground.surfaces.has(node) || flags.length || css.backgroundImage !== 'none' || !['transparent', 'rgba(0, 0, 0, 0)'].includes(css.backgroundColor)) { wanted.set(node, flags.join(' ')); if (!albumBackground.surfaces.has(node) || previous !== flags.join(' ')) { node.setAttribute(albumSurfaceMarker, flags.join(' ')); } } } for (const node of path) consider(node, true); const sampleRoot = scrollport || page; if (sampleRoot) { const rect = sampleRoot.getBoundingClientRect(); const left = Math.max(0, rect.left), right = Math.min(innerWidth, rect.right); const top = Math.max(0, rect.top), bottom = Math.min(innerHeight, rect.bottom); if (right > left && bottom > top) { for (const x of [0.15, 0.55, 0.85]) for (const y of [0.3, 0.7, 0.9]) { const hit = document.elementsFromPoint(left + (right-left)*x, top + (bottom-top)*y).find(node => sampleRoot.contains(node)); for (let node = hit; node && node !== sampleRoot; node = node.parentElement) consider(node, false); } } } for (const [node, flags] of albumBackground.surfaces) { if (wanted.has(node)) continue; if (sampleRoot?.contains(node) && node.isConnected && !path.includes(node)) wanted.set(node, flags); else node.removeAttribute(albumSurfaceMarker); } albumBackground.surfaces = wanted; } function backgroundTargets(doc=document){
 const app=[...doc.querySelectorAll('.blurmap-container[data-v-3995cd20],.top-blurmap .blurmap-container,.mobile-shell-top-blurmap .blurmap-container')].filter(el=>visible(el)&&!el.closest('.oobe-wrapper,.player-modal,.mini-player,.miniplayer'));
 const immersive=[...doc.querySelectorAll('.player-modal > .blurmap,.player-modal [data-v-1bff5247].blurmap,.player-modal [data-v-a9a74466].blurmap')].filter(el=>el.isConnected&&!el.parentElement?.closest('.player-modal .blurmap'));
 return [...new Set([...app,...immersive])];
}
function backgroundModes(doc=document){
 const targets=backgroundTargets(doc), app=targets.filter(el=>!el.closest('.player-modal')), imm=targets.filter(el=>el.closest('.player-modal'));
 const mesh=imm.filter(el=>el.querySelector('.gradient-mesh'));
 const simple=imm.filter(el=>el.querySelector('.simple-immersive-bg'));
 const standard=imm.filter(el=>!mesh.includes(el)&&!simple.includes(el)&&el.querySelector('.blurmap canvas, .blurmap-gpu canvas, canvas'));
 // A hidden source image is mounted before the actual default renderer is ready.
 const waitingDefault=[...doc.querySelectorAll('.player-modal > img[data-v-1bff5247],.player-modal > img[data-v-a9a74466]')].some(el=>el.isConnected&&visible(el.parentElement));
 return {app:app.length,immersive:imm.length,default:standard.length,mesh:mesh.length,simple:simple.length,waitingDefault};
}
let nativeOwner=null,nativeJob=null,nativePoster=null,nativeSerial=0,nativeFailure='',nativeFailedKey='',nativeMeshError='',nativeLastTarget=0;
const getField=(store,key)=>unref(store?.[key]);
function setField(store,key,value){if(!store||!(key in store))throw new Error('Native source unavailable: '+key);const f=store[key];if(f?.__v_isRef===true)f.value=value;else store[key]=value;if(getField(store,key)!==value)throw new Error('Native source is read-only: '+key);}


function originalArtworkURL(info){const raw=info.ext?.attributes?.artwork?.url||info.item?.attributes?.artwork?.url;return typeof raw==='string'?raw.replace(/\{[wh]\}/g,'512').replace(/\{f\}/g,'jpg').replace(/\{c\}/g,'bb'):'';}
function restoreField(owner,key,info){
 const saved=owner.fields.get(key);owner.fields.delete(key);if(!saved)return;
 try{if(getField(owner.store,key)!==owner.poster)return;const same=info.store===owner.store&&info.keys.some(k=>owner.keys.includes(k));const other=getField(owner.store,key==='currentArtworkUrlHiRes'?'currentArtworkUrl':'currentArtworkUrlHiRes');const fresh=other&&other!==owner.poster&&other!==saved.original?other:originalArtworkURL(info);setField(owner.store,key,same?saved.original:(fresh&&fresh!==owner.poster?fresh:''));}catch(e){nativeFailure=String(e?.message||e);}
}
function restoreMesh(owner){if(owner)owner.mesh=null;}
function restoreNative(info=trackInfo()){const o=nativeOwner;nativeOwner=null;if(!o)return;restoreMesh(o);for(const key of [...o.fields.keys()])restoreField(o,key,info);}
function stopNative(info=trackInfo()){nativeSerial++;nativeJob?.cancel();nativeJob=null;restoreNative(info);nativeLastTarget=0;}
function sampleColors(ctx,w,h){
 // Small, deterministic color quantization of the center-square motion artwork.
 const pixels=ctx.getImageData(0,0,w,h).data,bins=new Map();const stride=Math.max(1,Math.floor(w*h/4096));
 for(let i=0;i<w*h;i+=stride){const p=i*4,r=pixels[p],g=pixels[p+1],b=pixels[p+2],key=(r>>5)*64+(g>>5)*8+(b>>5);const v=bins.get(key)||[0,0,0,0];v[0]+=r;v[1]+=g;v[2]+=b;v[3]++;bins.set(key,v);}
 const palette=[...bins.values()].sort((a,b)=>b[3]-a[3]).map(v=>v.slice(0,3).map(c=>Math.round(c/v[3])));
 const unique=[];for(const c of palette){if(unique.every(x=>Math.hypot(...x.map((v,i)=>v-c[i]))>40))unique.push(c);if(unique.length===5)break;}
 if(!unique.length)unique.push([58,58,68]);while(unique.length<5)unique.push(unique[unique.length%Math.max(1,unique.length)]);
 return unique.map(c=>c.map(x=>x.toString(16).padStart(2,'0')).join(''));
}
function makePoster(url,frame=null){
 let video=document.createElement('video'),done=false,timer,resolve,reject;
 const promise=new Promise((a,b)=>{resolve=a;reject=b;});
 const clean=()=>{clearTimeout(timer);video.onloadeddata=null;video.onseeked=null;video.onerror=null;video.pause();video.removeAttribute('src');video.load();};
 const finish=(err,result)=>{if(done)return;done=true;clean();err?reject(err):resolve(result);};
 const sample=()=>{try{if(!video.videoWidth||!video.videoHeight)throw new Error('Missing video dimensions');const side=Math.min(video.videoWidth,video.videoHeight);const c=document.createElement('canvas');c.width=c.height=Math.min(512,side);const ctx=c.getContext('2d',{alpha:false,willReadFrequently:true});ctx.drawImage(video,(video.videoWidth-side)/2,(video.videoHeight-side)/2,side,side,0,0,c.width,c.height);finish(null,{poster:c.toDataURL('image/jpeg',.92),colors:sampleColors(ctx,c.width,c.height),size:c.width});}catch(e){finish(e);}};
 video.muted=true;video.preload='auto';video.playsInline=true;
 video.onloadeddata=()=>{const t=Number.isFinite(video.duration)?(frame===null?Math.min(1,video.duration*.2):Math.max(0,Math.min(video.duration-.05,video.duration*frame/100))):0;if(t>.05&&Math.abs(video.currentTime-t)>.05){video.onseeked=sample;try{video.currentTime=t;}catch{sample();}}else sample();};
 video.onerror=()=>finish(new Error('Cannot decode motion artwork for native background'));
 timer=setTimeout(()=>finish(new Error('Native artwork frame timed out')),10000);video.src=url;video.load();return {promise,cancel:()=>finish(new Error('cancelled'))};
}
function applyField(owner,key){const current=getField(owner.store,key);if(current===owner.poster)return;if(!owner.fields.has(key)||owner.fields.get(key).original!==current)owner.fields.set(key,{original:current});setField(owner.store,key,owner.poster);}
// Gradient Mesh reads track metadata; do not mutate it (prevents missing album/artist text).
function applyMesh(){nativeMeshError='Gradient Mesh requires internal track metadata; left untouched for safety. Use Default background.';}
function nativeBackground(info,url,posterOverride=null){
 const key=info.keys.join('|'),modes=backgroundModes();const app=settings.nativeAppBackground&&modes.app>0,imm=settings.nativeImmersiveBackground&&(modes.immersive>0||modes.waitingDefault);
 if(app||imm)nativeLastTarget=Date.now();
 // Keep the source during the native open/close transition; do not reset the shader between views.
 const transition=!app&&!imm&&!!nativeOwner&&(settings.nativeAppBackground||settings.nativeImmersiveBackground)&&Date.now()-nativeLastTarget<1600;
 const eligible=!!(settings.enabled&&(app||imm||transition)&&(url||posterOverride)&&key&&info.store&&!document.hidden);
 if(!eligible){if(nativeOwner||nativeJob)stopNative(info);return;}
 const targetKey=key+'|'+(posterOverride||url);
 if(nativeOwner&&(nativeOwner.key!==targetKey||nativeOwner.store!==info.store))restoreNative(info);
 if(nativeJob&&nativeJob.key!==targetKey){nativeSerial++;nativeJob.cancel();nativeJob=null;}
 if(posterOverride&&nativePoster?.key!==targetKey){nativePoster={key:targetKey,poster:posterOverride};nativeFailure='';}
 if(nativePoster?.key!==targetKey){if(nativeJob||nativeFailedKey===targetKey)return;const serial=++nativeSerial;const job=makePoster(url);nativeJob={...job,key:targetKey};job.promise.then(frame=>{if(!active||serial!==nativeSerial)return;nativePoster={key:targetKey,...frame};nativeFailure='';schedule();}).catch(e=>{if(serial===nativeSerial){nativeFailure=String(e?.message||e);nativeFailedKey=targetKey;console.warn(PREFIX,'Native background:',nativeFailure);}}).finally(()=>{if(serial===nativeSerial)nativeJob=null;});return;}
 if(nativeFailedKey===targetKey)return;
 try{
  const poster=nativePoster.poster;
  if(!nativeOwner)nativeOwner={store:info.store,key:targetKey,keys:[...info.keys],poster,fields:new Map(),mesh:null};
  const o=nativeOwner;
  if(app||(imm&&!modes.mesh)||transition)applyField(o,'currentArtworkUrlHiRes');else restoreField(o,'currentArtworkUrlHiRes',info);
  if(imm&&modes.simple)applyField(o,'currentArtworkUrl');else if(!transition)restoreField(o,'currentArtworkUrl',info);
  if(imm&&modes.mesh)applyMesh(o,info,nativePoster);else if(!transition)restoreMesh(o);
  nativeFailure='';
 }catch(e){nativeFailure=String(e?.message||e);nativeFailedKey=targetKey;restoreNative(info);console.warn(PREFIX,'Native background:',nativeFailure);}
}

// Apple Music fallback. Catalog requests use Cider's existing authenticated v3 client.
// Never put remote media in the local-upload database or overwrite track metadata.
const officialCache=new Map(), officialInflight=new Map(),officialPosters=new Map();
const MOTION_KEYS=['motionSquareVideo1x1','motionDetailSquare','motionWideVideo21x9','motionTallVideo3x4','motionDetailTall'];
function officialVideoURL(value){
 if(typeof value!=='string')return null;
 try{const u=new URL(value);const h=u.hostname.toLowerCase();
 if(u.protocol!=='https:'||u.username||u.password||u.port||!(h.endsWith('.itunes.apple.com')||h.endsWith('.mzstatic.com')||h.endsWith('.apple.com')))return null;
 if(!/\.(?:mp4|m3u8|webm|mov)$/i.test(u.pathname))return null;
 return u.href;}catch{return null;}
}
function pickOfficialVideo(...lists){for(const x of lists){const v=unref(x);if(!v||typeof v!=='object')continue;for(const k of new Set([...MOTION_KEYS,...Object.keys(v).filter(k=>/motion/i.test(k))])){const item=v[k];for(const raw of [item,item?.video,item?.video?.url,item?.url,item?.videoUrl,item?.hlsUrl]){const u=officialVideoURL(raw);if(u)return u;}}}return null;}
function rememberOfficialPoster(row){const id=String(row?.id??'');if(!/^\d+$/.test(id))return;const v=row?.attributes?.editorialVideo;for(const k of MOTION_KEYS){const raw=v?.[k]?.previewFrame?.url;try{const u=new URL(raw);if(u.protocol==='https:'&&!u.username&&!u.password&&u.hostname.endsWith('.mzstatic.com')){officialPosters.set(id,raw.replace(/\{[wh]\}/g,'600').replace(/\{f\}/g,'jpg').replace(/\{c\}/g,'bb'));return;}}catch{}}}
function exactAlbum(r,info){return displayNorm(r?.attributes?.name)===displayNorm(info.album)&&displayNorm(r?.attributes?.artistName)===displayNorm(info.artist);}
function catalogAlbumId(info){const r=info?.resource??info?.ar;const catalog=catalogResources(r);const candidates=[...catalog.map(x=>x.id),...catalogResources(info?.libraryResource).map(x=>x.id),info?.libraryResource?.attributes?.playParams?.catalogId,r?.attributes?.playParams?.catalogId,r?.type==='albums'?r?.id:null,...(info?.keys??[]).filter(k=>k.startsWith('id:')).map(k=>k.slice(3))];return candidates.map(String).find(v=>/^\d+$/.test(v))??null;}
function officialKey(info){const id=catalogAlbumId(info);return id?'catalog:'+id:info?.album&&info?.artist?'name:'+norm(info.artist)+'\u001f'+norm(info.album):'';}
function dataArray(response){const a=response?.data?.data??response?.data??response;return Array.isArray(a)?a:[];}
function catalogMapRows(response){const root=response?.data?.resources??response?.resources;const rows=root?.albums;return rows&&typeof rows==='object'?Object.entries(rows).map(([id,r])=>({id,type:'albums',...(r&&typeof r==='object'?r:{})})):[];}
// Same catalog mapping request as Cider's native getCatalogId helper. Exact library ID only.
async function lookupLibraryCatalog(info,v3,opts){const libraryId=(info.keys??[]).find(k=>/^id:l\.[\w.-]+$/.test(k))?.slice(3)??(info.libraryResource?.type==='library-albums'?String(info.libraryResource.id):null);if(!libraryId||!/^l\.[\w.-]+$/.test(libraryId))return null;
 const response=await v3(`/v1/me/library/albums/${encodeURIComponent(libraryId)}`,{include:'catalog',fields:'id,playParams','format[resources]':'map'},opts);
 const rel=dataArray(response).flatMap(catalogResources);const ids=[...new Set([...rel,...catalogMapRows(response)].map(x=>String(x.id)).filter(x=>/^\d+$/.test(x)))];return ids.length===1?ids[0]:null;}

async function lookupOfficialAlbum(info,v3=globalThis.CiderApp?.v3?.bind(globalThis.CiderApp)){
 if(typeof v3!=='function')throw new Error('Cider catalog client unavailable');
 info=enrichAlbum(info);const query={'extend[albums]':['editorialVideo','editorialArtwork'],'omit[resource]':'autos'};
 const opts={suppressServiceIssue:true,throwOnHTTPError:true};
 const id=catalogAlbumId(info);let r;
 if(id){const rows=dataArray(await v3(`/v1/catalog/$STOREFRONT/albums/${id}`,query,opts));r=rows.find(x=>String(x.id)===id&&x.type==='albums');}
 else{
 const lib=(info?.keys??[]).find(k=>/^id:l\.[\w.-]+$/.test(k))?.slice(3);
 if(lib){const rows=dataArray(await v3(`/v1/me/library/albums/${encodeURIComponent(lib)}`,{include:'catalog','extend[albums]':['editorialVideo']},opts));const cat=catalogResources(rows.find(x=>x.id===lib));if(cat.length===1&&/^\d+$/.test(String(cat[0].id))){const direct=pickOfficialVideo(cat[0]?.attributes?.editorialVideo);if(direct)return direct;const rows2=dataArray(await v3(`/v1/catalog/$STOREFRONT/albums/${cat[0].id}`,query,opts));r=rows2.find(x=>x.type==='albums'&&String(x.id)===String(cat[0].id));}}
 if(!r&&info.album&&info.artist){
 // Native Cider may return the catalog link in resources.albums instead of relationships.catalog.data.
 const mapped=await lookupLibraryCatalog(info,v3,opts).catch(e=>{if(/429|rate limit/i.test(String(e)))throw e;return null;});
 if(mapped){const rows=dataArray(await v3(`/v1/catalog/$STOREFRONT/albums/${mapped}`,query,opts));r=rows.find(x=>x.type==='albums'&&String(x.id)===mapped);if(r)return pickOfficialVideo(r.attributes?.editorialVideo);}
 // A library album may carry a catalog ID even when the Vapor grid does not expose props.
 try{const response=await v3('/v1/me/library/search',{term:info.album,types:['library-albums'],limit:25},opts);const libRows=response?.data?.results?.['library-albums']?.data??response?.results?.['library-albums']?.data??[];const hits=[...new Map(libRows.filter(x=>x.type==='library-albums'&&exactAlbum(x,info)).map(x=>[x.id,x])).values()];if(hits.length===1){const item=hits[0];const libraryId=String(item.id);const catId=catalogAlbumId({resource:item});if(catId){const rows=dataArray(await v3(`/v1/catalog/$STOREFRONT/albums/${catId}`,query,opts));r=rows.find(x=>x.type==='albums'&&String(x.id)===catId);if(r)return pickOfficialVideo(r.attributes?.editorialVideo);}else if(/^l\.[\w.-]+$/.test(libraryId)){const rows=dataArray(await v3(`/v1/me/library/albums/${encodeURIComponent(libraryId)}`,{include:'catalog'},opts));const cat=catalogResources(rows.find(x=>x.id===libraryId));if(cat.length===1&&/^\d+$/.test(String(cat[0].id))){const direct=pickOfficialVideo(cat[0].attributes?.editorialVideo);if(direct)return direct;const found=dataArray(await v3(`/v1/catalog/$STOREFRONT/albums/${cat[0].id}`,query,opts));r=found.find(x=>x.type==='albums'&&String(x.id)===String(cat[0].id));if(r)return pickOfficialVideo(r.attributes?.editorialVideo);}}}}catch(e){if(/429|rate limit/i.test(String(e)))throw e;}
 const response=await v3('/v1/catalog/$STOREFRONT/search',{term:info.artist+' '+info.album,types:['albums'],limit:25,'extend[albums]':['editorialVideo']},opts);const results=response?.data?.results?.albums?.data??response?.results?.albums?.data??[];const matches=[...new Map(results.filter(x=>x.type==='albums'&&exactAlbum(x,info)).map(x=>[x.id,x])).values()];if(matches.length!==1){const byYear=matches.filter(x=>info.year&&String(x.attributes?.releaseDate??'').startsWith(String(info.year)));if(byYear.length!==1)return null;matches.splice(0,matches.length,byYear[0]);}const item=matches[0];if(!/^\d+$/.test(String(item.id)))return null;const direct=pickOfficialVideo(item.attributes?.editorialVideo);if(direct)return direct;const rows=dataArray(await v3(`/v1/catalog/$STOREFRONT/albums/${item.id}`,query,opts));r=rows.find(x=>x.type==='albums'&&String(x.id)===String(item.id));}
 }
 rememberOfficialPoster(r);return pickOfficialVideo(r?.attributes?.editorialVideo);
}
const officialQueue=new Map();let officialBackoffUntil=0,officialRetryTimer=null;
let libraryMotionJob=null,libraryMotionScannedAt=0,libraryMotionEpoch=0;
const libraryMotionIds=new Set();
const libraryMotionReport={total:0,checked:0,found:0,missing:0,batches:0,pendingVerification:0,error:''};
function rememberOfficialResult(key,url,ttl=url?3600000:3600000){if(key)officialCache.set(key,{url,until:Date.now()+ttl,state:url?'available':'no-match'});}
async function lookupOfficialBatch(catalogIds,v3=globalThis.CiderApp?.v3?.bind(globalThis.CiderApp)){
 const ids=[...new Set(catalogIds.map(String).filter(x=>/^\d+$/.test(x)))];if(!ids.length)return new Map();if(typeof v3!=='function')throw Error('Cider catalog client unavailable');
 const query={ids:ids.join(','),'extend[albums]':['editorialVideo','editorialArtwork'],'omit[resource]':'autos'};
 const response=await v3('/v1/catalog/$STOREFRONT/albums',query,{suppressServiceIssue:true,throwOnHTTPError:true});
 const rows=[...dataArray(response),...catalogMapRows(response)];const wanted=new Set(ids),out=new Map();
 for(const row of rows)if(row?.type==='albums'&&wanted.has(String(row.id))){rememberOfficialPoster(row);out.set(String(row.id),pickOfficialVideo(row.attributes?.editorialVideo));}
 return out;
}
function libraryMotionCandidates(rows=libraryRows.values()){const result=new Map();for(const r of rows){const info={album:r.attributes?.name,artist:r.attributes?.artistName,resource:r,keys:keysFor(r.attributes?.name,r.attributes?.artistName,albumIds(r))};const id=catalogAlbumId(info);if(id)result.set(id,info);}return result;}
async function scanLibraryMotion(force=false){
 if(!active||!settings.enabled||!settings.appleMotionFallback)return {...libraryMotionReport};if(libraryMotionJob)return libraryMotionJob;
 if(!force&&Date.now()-libraryMotionScannedAt<180000)return {...libraryMotionReport};
 const epoch=libraryMotionEpoch;libraryMotionJob=(async()=>{await Promise.resolve();try{
  await loadLibraryIndex();if(epoch!==libraryMotionEpoch||!active||!settings.appleMotionFallback)return {...libraryMotionReport};
  const all=libraryMotionCandidates();libraryMotionIds.clear();for(const id of all.keys())libraryMotionIds.add(id);const todo=[...all.keys()].filter(id=>{const e=officialCache.get('catalog:'+id);return force||!e||e.until<=Date.now();});
  Object.assign(libraryMotionReport,{total:all.size,checked:all.size-todo.length,found:[...all.keys()].filter(id=>!!officialCache.get('catalog:'+id)?.url&&!todo.includes(id)).length,missing:[...all.keys()].filter(id=>!todo.includes(id)&&officialCache.get('catalog:'+id)?.state==='no-match').length,batches:0,pendingVerification:0,error:''});
  for(let i=0;i<todo.length;i+=20){if(epoch!==libraryMotionEpoch||!active||!settings.appleMotionFallback)break;const chunk=todo.slice(i,i+20);let results;
   try{results=await lookupOfficialBatch(chunk);libraryMotionReport.batches++;}catch(e){libraryMotionReport.error=String(e?.message||e).slice(0,200);if(/429|rate limit/i.test(libraryMotionReport.error)){officialBackoffUntil=Date.now()+30000;break;}results=new Map();}
   if(epoch!==libraryMotionEpoch||!active||!settings.appleMotionFallback)break;
   for(const id of chunk){const key='catalog:'+id,url=results.get(id),previous=officialCache.get(key);if(url){rememberOfficialResult(key,url);officialQueue.delete(key);libraryMotionReport.checked++;libraryMotionReport.found++;}else if(previous?.url&&previous.until>Date.now()){libraryMotionReport.checked++;libraryMotionReport.found++;}else if(previous?.state==='no-match'&&previous.until>Date.now()&&!force){libraryMotionReport.checked++;libraryMotionReport.missing++;}else if(!officialInflight.has(key)){officialCache.delete(key);officialQueue.set(key,all.get(id));libraryMotionReport.pendingVerification++;}}
   schedule();pumpOfficial();if(i+20<todo.length)await new Promise(r=>setTimeout(r,200));
  }
  // Library entries without a catalog relationship still get a normal identity lookup.
  for(const r of libraryRows.values()){if(epoch!==libraryMotionEpoch||!active||!settings.appleMotionFallback)break;const info={album:r.attributes?.name,artist:r.attributes?.artistName,resource:r,keys:keysFor(r.attributes?.name,r.attributes?.artistName,albumIds(r))};if(!catalogAlbumId(info))cachedOfficial(info,true);}
 }catch(e){libraryMotionReport.error=String(e?.message||e).slice(0,200);}finally{if(epoch===libraryMotionEpoch){libraryMotionScannedAt=Date.now();libraryMotionJob=null;schedule();}}return {...libraryMotionReport};})();return libraryMotionJob;
}
function pumpOfficial(){
 if(!active||!settings.enabled||!settings.appleMotionFallback){officialQueue.clear();return;}
 if(Date.now()<officialBackoffUntil){if(!officialRetryTimer)officialRetryTimer=setTimeout(()=>{officialRetryTimer=null;pumpOfficial();},Math.max(1,officialBackoffUntil-Date.now()));return;}
 while(officialInflight.size<3&&officialQueue.size){const [k,info]=officialQueue.entries().next().value;officialQueue.delete(k);const current=officialCache.get(k);if(current&&current.until>Date.now())continue;
 const promise=lookupOfficialAlbum(info).then(url=>{officialCache.set(k,{url,until:Date.now()+3600000,state:url?'available':'no-match'});}).catch(e=>{const message=String(e?.message||e);if(/429|rate limit/i.test(message))officialBackoffUntil=Date.now()+30000;officialCache.set(k,{url:null,until:Date.now()+30000,state:'error',error:message.slice(0,200)});}).finally(()=>{officialInflight.delete(k);schedule();pumpOfficial();});officialInflight.set(k,promise);
 }
}
function cachedOfficial(info,request=false){
 if(!settings.appleMotionFallback||!info)return null;
 const k=officialKey(info);if(!k)return null;
 const entry=officialCache.get(k);if(entry&&entry.until>Date.now())return entry.url;
 if(request&&active&&settings.enabled&&(!document.hidden||hasVisibleMiniPlayer())&&!(libraryMotionJob&&k.startsWith('catalog:')&&libraryMotionIds.has(k.slice(8)))&&!officialInflight.has(k)&&(!libraryJob||k.startsWith('catalog:')||libraryRows.size)){if(!officialQueue.has(k))officialQueue.set(k,info);pumpOfficial();}return null;
}
function officialCardVideo(info,request=false){if(!settings.appleMotionFallback||!info)return null;info=enrichAlbum(info);const r=info.resource;return pickOfficialVideo(r?.attributes?.editorialVideo,...catalogResources(r).map(x=>x?.attributes?.editorialVideo))||nativeCardAppleURL(info)||cachedOfficial(info,request);}
function officialTrackVideo(info,request=false,ignoreSetting=false){if((!settings.appleMotionFallback&&!ignoreSetting)||!info)return null;const s=info.store;const owner=unref(s?.editorialVideoOwnerId);const matches=owner!=null&&info.trackIds.includes(String(owner));return pickOfficialVideo(info.ar?.attributes?.editorialVideo,info.item?.attributes?.editorialVideo,info.ext?.attributes?.editorialVideo,matches?unref(s?.editorialVideo):null)|| (matches?officialVideoURL(unref(s?.currentVideoArtworkUrl)):null)||cachedOfficial(info,request);}
function appleMotionStatus(){return {nativeAssembler:{active:assemblerJobs.size,queued:assemblerQueue.length,workerAvailable:!!artworkWorkerPath()},libraryScan:{...libraryMotionReport,running:!!libraryMotionJob},playback:[...officialPlayback.values()],libraryIndex:{count:libraryRows.size,source:libraryOrigin,error:libraryError,loading:!!libraryJob},enabled:!!settings.appleMotionFallback,clientAvailable:typeof globalThis.CiderApp?.v3==='function',pending:officialInflight.size,queued:officialQueue.size,localEnabled:!!settings.localMotionEnabled,available:[...officialCache].filter(([,v])=>v.url).length,lookups:[...officialCache].map(([key,v])=>({key,state:v.state,error:v.error??null}))};}
// Reuse the HLS implementation bundled with the inspected Cider frontend.
// A missing/changed module or unsupported codec leaves the static image visible.
let hlsModulePromise;
function hlsModulePath(doc=globalThis.document,perf=globalThis.performance){const origin=doc?.location?.origin;if(!origin)return null;const sources=[...(perf?.getEntriesByType?.('resource')??[]).map(r=>r.name),...Array.from(doc.querySelectorAll?.('link[rel="modulepreload"][href],script[src]')??[]).map(x=>x.href||x.src)];for(const raw of sources){try{const u=new URL(raw,origin);if(u.origin===origin&&/^\/assets\/hls\.js-[\w-]+\.js$/.test(u.pathname))return u.href;}catch{}}return null;}
function hlsImportFromSource(source,base){const match=String(source).match(/['"](?:\.\/|\/assets\/)(hls\.js-[\w-]+\.js)['"]/);return match?new URL('/assets/'+match[1],base).href:null;}
async function discoverHlsModule(doc=document,perf=performance,fetcher=fetch){const loaded=hlsModulePath(doc,perf);if(loaded)return loaded;const origin=doc.location.origin;const raw=[...Array.from(doc.querySelectorAll('script[type=module][src]')).map(e=>e.src),...perf.getEntriesByType('resource').map(e=>e.name)];const candidates=[...new Set(raw)].filter(x=>{try{const u=new URL(x,origin);return u.origin===origin&&/^\/assets\/(?:index|bundle|main)[\w.-]*\.js$/.test(u.pathname);}catch{return false;}}).slice(0,6);for(const path of candidates){try{const res=await fetcher(path,{credentials:'same-origin'});if(!res.ok)continue;const source=await res.text();const found=hlsImportFromSource(source,origin);if(found)return found;}catch{}}throw Error('Cider HLS module not found in loaded frontend');}
async function loadHostHls(){if(!hlsModulePromise)hlsModulePromise=(async()=>{const path=await discoverHlsModule();const m=await import(path);try{if(typeof m.n==='function'&&!m.n.Events)m.n();}catch{}const H=[m.default,m.Hls,m.t,...Object.values(m)].find(v=>typeof v==='function'&&typeof v.isSupported==='function'&&v.Events);if(!H?.isSupported())throw Error('Host HLS unsupported');return H;})().catch(e=>{hlsModulePromise=null;throw e;});return hlsModulePromise;}
const officialPlayback=new Map();
function noteMotion(m,state,error=''){if(!officialVideoURL(m.url))return;const key=m.kind+'|'+m.url;const u=new URL(m.url);officialPlayback.set(key,{kind:m.kind,format:u.pathname.split('.').pop(),host:u.hostname,state,error:String(error).slice(0,200)});if(officialPlayback.size>300)officialPlayback.delete(officialPlayback.keys().next().value);}
function compatibleHlsLevels(levels,mediaSource=globalThis.MediaSource){return levels.map((level,index)=>({level,index})).filter(({level})=>{const codec=level.videoCodec;if(!codec||!mediaSource?.isTypeSupported)return true;try{return mediaSource.isTypeSupported('video/mp4; codecs="'+codec+'"');}catch{return false;}});}
function selectHlsLevel(levels,width,mediaSource=globalThis.MediaSource){const supported=compatibleHlsLevels(levels,mediaSource);if(!supported.length)return -1;const avc=supported.filter(({level})=>/^(avc1|avc3)/i.test(level.videoCodec||''));const pool=avc.length?avc:supported;pool.sort((a,b)=>{const aw=a.level.width||0,bw=b.level.width||0;return Math.abs(aw-width)-Math.abs(bw-width)||((a.level.bitrate||0)-(b.level.bitrate||0));});return pool[0].index;}

function hlsURL(url){try{return /\.m3u8$/i.test(new URL(url).pathname);}catch{return false;}}

// Native Cider artwork assembler (verified protocol in animatedArtwork.worker-CstisYBC.js).
// Bounded queue, cancellable on offscreen/unmount. No audio, no DRM handling, no persistent downloads.
function artworkWorkerPath(doc=globalThis.document,perf=globalThis.performance){const origin=doc?.location?.origin;if(!origin)return null;const sources=[...(perf?.getEntriesByType?.('resource')??[]).map(r=>r.name),...Array.from(doc.querySelectorAll?.('script[src]')??[]).map(e=>e.src)];for(const raw of sources){try{const u=new URL(raw,origin);if(u.origin!==origin)continue;if(/^\/assets\/animatedArtwork\.worker-[\w-]+\.js$/.test(u.pathname))return u.href;if(u.pathname==='/assets/bundle-DesuVZnu.js')return new URL('/assets/animatedArtwork.worker-CstisYBC.js',origin).href;}catch{}}return null;}
let artworkWorker=null,artworkWorkerId=0;const assemblerQueue=[],assemblerJobs=new Map();
function assemblePump(){if(!artworkWorker)return;while(assemblerJobs.size<3&&assemblerQueue.length){const j=assemblerQueue.shift();if(j.cancelled)continue;assemblerJobs.set(j.id,j);j.timer=setTimeout(()=>{if(!assemblerJobs.delete(j.id))return;try{artworkWorker?.postMessage({type:'cancel',id:j.id});}catch{}j.reject(Error('Native artwork assembler timeout'));assemblePump();},32000);try{artworkWorker.postMessage({type:'assemble',id:j.id,masterUrl:j.url,targetWidth:j.width,hevcAllowed:false});}catch(e){clearTimeout(j.timer);assemblerJobs.delete(j.id);j.reject(e);}}}
function stopAssembler(reason='Native artwork assembler stopped'){const old=artworkWorker;artworkWorker=null;try{old?.terminate();}catch{}for(const j of assemblerJobs.values()){clearTimeout(j.timer);j.reject(Error(reason));}assemblerJobs.clear();for(const j of assemblerQueue.splice(0))j.reject(Error(reason));}
function assembleArtwork(url,width){const path=artworkWorkerPath();if(!path||!hlsURL(url)||!officialVideoURL(url)||typeof Worker!=='function')return null;
 try{if(!artworkWorker){artworkWorker=new Worker(path,{type:'module'});artworkWorker.addEventListener('message',e=>{const data=e.data,j=assemblerJobs.get(data?.id);if(!j)return;assemblerJobs.delete(j.id);clearTimeout(j.timer);if(data.type==='success'&&data.blob instanceof Blob&&data.blob.size>0&&data.blob.size<=32_000_000)j.resolve(data.blob);else j.reject(Error(String(data.stage??'assemble')+': '+String(data.message??'Native worker could not assemble MP4')));assemblePump();});artworkWorker.addEventListener('error',()=>stopAssembler('Native artwork worker error'));}}catch{return null;}
 const j={id:++artworkWorkerId,url,width,cancelled:false};const promise=new Promise((resolve,reject)=>{j.resolve=resolve;j.reject=reject;});assemblerQueue.push(j);assemblePump();return {promise,cancel(){if(j.cancelled)return;j.cancelled=true;const i=assemblerQueue.indexOf(j);if(i>=0)assemblerQueue.splice(i,1);if(assemblerJobs.delete(j.id)){clearTimeout(j.timer);try{artworkWorker?.postMessage({type:'cancel',id:j.id});}catch{}}j.reject(Error('Artwork assembly cancelled'));assemblePump();}};
}
function attachMotion(el,m){
 if(!hlsURL(m.url)){attachMotionHls(el,m);return;}
 const width=Math.max(240,Math.min(m.kind==='preview'?720:1080,Math.round((el.clientWidth||300)*Math.min(globalThis.devicePixelRatio||1,2))));
 const job=assembleArtwork(m.url,width);if(!job){attachMotionHls(el,m);return;}
 m.assembly=job;noteMotion(m,'assembling native MP4');job.promise.then(blob=>{if(mounts.get(el)!==m)return;m.assembly=null;m.assembledURL=URL.createObjectURL(blob);m.video.src=m.assembledURL;m.video.play().catch(e=>noteMotion(m,'play rejected',e?.message||e));}).catch(e=>{if(mounts.get(el)!==m)return;m.assembly=null;noteMotion(m,'HLS fallback',e?.message||e);attachMotionHls(el,m);});
}

function attachMotionHls(el,m){const v=m.video;noteMotion(m,'loading');
 const fail=reason=>{if(mounts.get(el)!==m)return;m.failed=true;m.failedAt=Date.now();m.overlay.dataset.ready='false';lastError=String(reason);noteMotion(m,'failed',reason);if(m.hls){m.hls.destroy();m.hls=null;}};
 const native=()=>{v.src=m.url;v.play().catch(e=>noteMotion(m,'play rejected',e?.message||e));};
 if(!hlsURL(m.url)){native();return;}
 loadHostHls().then(H=>{if(mounts.get(el)!==m)return;const h=new H({autoStartLoad:false,enableWebVTT:false,enableCEA708Captions:false,backBufferLength:0,maxBufferLength:8,maxMaxBufferLength:16,capLevelToPlayerSize:false,emeEnabled:false,startLevel:-1});m.hls=h;
 h.on(H.Events.ERROR,(_,data)=>{if(data.fatal&&mounts.get(el)===m)fail(data.details||data.type||'HLS fatal error');});
 h.on(H.Events.MANIFEST_PARSED,()=>{if(mounts.get(el)!==m)return;const target=Math.max(240,Math.min(m.kind==='preview'?720:1080,Math.round((el.clientWidth||300)*Math.min(devicePixelRatio||1,2))));const level=selectHlsLevel(h.levels||[],target);if(level<0){fail('No supported HLS video codec');return;}h.startLevel=level;h.loadLevel=level;h.autoLevelCapping=level;h.startLoad(0);v.play().catch(e=>noteMotion(m,'play rejected',e?.message||e));});
 h.attachMedia(v);h.loadSource(m.url);
 }).catch(e=>{if(mounts.get(el)!==m)return;if(v.canPlayType?.('application/vnd.apple.mpegurl'))native();else fail(e?.message||e);});
}

function nativeCardAppleURL(info){for(const v of info?.card?.querySelectorAll('video')??[]){if(v.closest('[data-self-motion-overlay]'))continue;const u=officialVideoURL(sourceOf(v));if(u)return u;}return null;}
function directCardVideo(info){
 if(!info)return null;const native=registryMotionURL(info,600);if(native)return native;
 const catalog=catalogResources(info.resource);const lists=[info.resource?.attributes?.editorialVideo,...catalog.map(r=>r?.attributes?.editorialVideo)];
 for(const a of lists)for(const k of ['motionSquareVideo1x1','motionDetailSquare','motionWideVideo21x9','motionTallVideo3x4','motionDetailTall']){const u=localVideoURL(a?.[k]?.video);if(u&&!u.startsWith('blob:')&&!/\.m3u8(?:[?#]|$)/i.test(u))return u;}
 for(const v of info.card?.querySelectorAll('video')??[]){if(v.closest('[data-self-motion-overlay]'))continue;const u=localVideoURL(sourceOf(v));if(u&&!u.startsWith('blob:')&&!/\.m3u8(?:[?#]|$)/i.test(u))return u;}
 return null;
}
// Static native customization assets are kept separately from the existing motion IndexedDB.
const STATIC_KEY=DB+'.static-artwork.v1';
const staticIndex=new Map(),staticMounts=new Map(),staticFailed=new Map();
const staticBlobPaths=new Map(),staticBlobJobs=new Map(),staticProbeReport=new Map();let staticProbeEpoch=0;




function staticKeys(info){if(!info)return [];const a=aliasKey(info.album,info.artist);return [...new Set([...(info.keys??[]).filter(k=>typeof k==='string'&&k.startsWith('id:')), ...(a?[a]:[])])];}
function staticAsset(value,base=globalThis.location?.href){const u=nativeAssetURL(typeof value==='string'?value:value?.url,base);if(!u)return null;return new URL(u).pathname;}
function staticRecordFor(info){for(const key of staticKeys(info)){const r=staticIndex.get(key);if(r&&(!r.album||!info.album||!r.artist||!info.artist||equivalent(r,info)))return r;}return null;}
function persistStatic(){try{localStorage.setItem(STATIC_KEY,JSON.stringify([...new Set(staticIndex.values())]));}catch(e){lastError='Static artwork storage: '+String(e?.message||e);}}
function loadStatic(){try{const rows=JSON.parse(localStorage.getItem(STATIC_KEY)||'[]');if(!Array.isArray(rows))return;for(const r of rows){const path=staticAsset(r?.path);if(!path||!Array.isArray(r?.keys))continue;const record={album:text(r.album),artist:text(r.artist),keys:staticKeys(r),path};for(const k of record.keys)staticIndex.set(k,record);}}catch{}}
function saveStatic(info,path,base=globalThis.location?.href){path=staticAsset(path,base);const keys=staticKeys(info);if(!path||!keys.length)return false;const prev=staticRecordFor(info);if(prev?.path===path&&keys.every(k=>prev.keys.includes(k)))return false;const r={album:info.album,artist:info.artist,keys:[...new Set([...(prev?.path===path?prev.keys:[]),...keys])],path};for(const k of r.keys)staticIndex.set(k,r);staticFailed.delete(path);persistStatic();return true;}
function resourceStatic(r,base){return staticAsset(r?.attributes?.artwork,base)||staticAsset(r?.artwork,base)||catalogResources(r).map(x=>staticAsset(x.attributes?.artwork,base)).find(Boolean)||null;}
function imageStatic(el,base){if(!el||el.closest?.('[data-self-static-artwork],[data-self-motion-overlay]'))return null;const raw=el.currentSrc||el.getAttribute?.('src')||el.src;const p=staticAsset(raw,base)||staticBlobPaths.get(raw)||staticAsset(el.getAttribute?.('data-original-src'),base)||staticAsset(el.getAttribute?.('data-mfx'),base);return p&&el.complete&&el.naturalWidth>0&&el.naturalHeight>0?p:null;}
function artworkPropStatic(el,base){let c=el?.__vueParentComponent;for(let i=0;c&&i<5;i++,c=c.parent){for(const value of [c.props?.artwork,c.props?.url,c.props?.artworkOverride]){const p=staticAsset(unref(value),base);if(p)return p;}}return null;}
function cardStatic(info,host,base=host?.ownerDocument?.location?.href??globalThis.location?.href){if(!info)return null;const registered=registryArtwork(info,600);if(registered?.still)return registered.still;for(const img of host?.querySelectorAll('img')??[]){const p=imageStatic(img,base)||artworkPropStatic(img,base);if(p)return p;}return artworkPropStatic(host,base)||resourceStatic(info.resource,base)||resourceStatic(info.libraryResource,base);}
function observedStatic(doc=document,playing=trackInfo(),manualArtist=''){
 const out=[];const base=doc.location.href;
 // A native image on a real album page is proof of its association, not a generic network request.
 for(const el of doc.querySelectorAll('.artwork[alt]')){
  if(el.closest('.player-modal,.immersive-layer,.immersive-artwork,[data-self-motion-overlay],[data-self-static-artwork],'+CARD_SELECTOR))continue;
  const header=albumHeader(el);
  const r=pageResource(el);const album=text(r?.attributes?.name)||text(el.getAttribute('alt'));
  if(!album)continue;
  const hints=albumIdentityHints.get(norm(album));const hint=hints?.size===1?[...hints.values()][0]:null;
  const same=norm(playing?.album)===norm(album)&&!!playing?.artist;
  if(!header&&!r&&!el.closest('.album-artwork')&&!same&&!hint&&!manualArtist)continue;
  const artist=text(r?.attributes?.artistName)||text(header?.details.querySelector('.artist-chips')?.textContent)||text(header?.details.querySelector('.artistLink')?.textContent)||text(manualArtist)||(same?playing.artist:'')||hint?.artist||'';
  let keys=keysFor(album,artist,albumIds(r));if(same&&norm(artist)===norm(playing.artist))keys.push(...(playing.keys??[]));if(hint&&norm(hint.artist)===norm(artist))keys.push(...hint.keys);
  const info={album,artist,keys:[...new Set(keys)]};
  const images=[...el.querySelectorAll('img')];const path=images.map(img=>imageStatic(img,base)||artworkPropStatic(img,base)).find(Boolean)||artworkPropStatic(el,base)||resourceStatic(r,base)||resourceStatic(libraryMatch(info),base);
  if(path&&staticKeys(info).length)out.push({...info,path});
 }
 // Now-playing album attributes are read only. Never change currentArtworkUrl or album names.
 if(playing?.album&&staticKeys(playing).length){const path=resourceStatic(playing.ar,base);if(path)out.push({...playing,path});}
 return out;
}
function staticCardIdentity(info,host){
 if(!info||!host)return info;
 const card=info.card??host.closest?.(CARD_SELECTOR);if(!card)return info;
 const album=text(card.querySelector?.('.item-name .title-text .ellipsis')?.textContent)||text(card.querySelector?.('.item-name .title-text')?.textContent)||text(card.querySelector?.('.item-name')?.getAttribute?.('title'))||text(card.querySelector?.('.item-name')?.textContent);
 const artist=text(card.querySelector?.('.artistLink .title-text')?.getAttribute?.('title'))||text(card.querySelector?.('.artistLink .title-text')?.textContent)||text(card.querySelector?.('.artistLink')?.textContent).replace(/\s*·\s*\d{4}\s*$/,'').trim();
 if(!album)return info;
 // A real conflicting artist must never be treated as missing metadata.
 return {...info,album,artist:artist||info.artist||''};
}
function staticChoice(info,host,learn=true){info=staticCardIdentity(info,host);if(!settings.localStaticArtwork||!info)return null;const registered=registryArtwork(info,600);if(registered?.still){return registered.stillPaths.find(p=>!(staticFailed.get(p)>Date.now()))??null;}const imported=b53StillChoice(info);if(imported)return imported;const direct=cardStatic(info,host);if(direct){if(staticFailed.get(direct)>Date.now())return null;if(learn&&settings.autoLearn)saveStatic(info,direct);return direct;}if(registered)return null;const p=staticRecordFor(info)?.path;return p&&!(staticFailed.get(p)>Date.now())?p:null;}
const staticRenderErrors=new Map();
function staticDetach(host){const m=staticMounts.get(host);if(!m)return;staticMounts.delete(host);m.img.remove();if(m.positioned)host.removeAttribute('data-self-static-host');}
function staticMount(host,path){const old=staticMounts.get(host);if(old?.path===path&&old.img.parentElement===host)return;if(old)staticDetach(host);const img=host.ownerDocument.createElement('img');img.setAttribute('data-self-static-artwork','');img.alt='';img.setAttribute('aria-hidden','true');img.draggable=false;const positioned=(host.ownerDocument.defaultView||window).getComputedStyle(host).position==='static';if(positioned)host.setAttribute('data-self-static-host','');const m={img,path,positioned};staticMounts.set(host,m);img.addEventListener('load',()=>{if(staticMounts.get(host)===m&&img.naturalWidth>0){img.dataset.ready='true';staticRenderErrors.delete(path);}});img.addEventListener('error',()=>{if(staticMounts.get(host)!==m)return;staticFailed.set(path,Date.now()+300000);staticRenderErrors.set(path,'Image load failed; trying another registered size if available');staticDetach(host);schedule();});host.append(img);img.src=new URL(path,host.ownerDocument.location.href).href;}
function isStaticCoverHost(host){return !!host?.matches?.('.amac,.shelf-artwork,.artwork')&&!!host.querySelector?.('img:not([data-self-static-artwork])');}
function syncStaticPreviews(playing,immersiveOpen){
 const targets=new Map();
 if(settings.enabled&&(settings.localStaticArtwork||v5.localMotionStaticLibrary)&&!document.hidden){
  if(settings.localStaticArtwork&&settings.autoLearn&&unref(hostCustomizationStore()?.available)!==true)for(const r of observedStatic(document,playing))saveStatic(r,r.path);
  if(!immersiveOpen)for(const host of previewHosts(document)){if(!isStaticCoverHost(host))continue;const info=cardInfo(host);const path=localLibraryPoster(info,host)||staticChoice(info,host);if(path)targets.set(host,path);}
 }
 for(const host of staticMounts.keys())if(!targets.has(host))staticDetach(host);
 for(const [host,path] of targets)staticMount(host,path);
}








function staticArtworkStatus(){return {registry:registryDiagnostics(),libraryIndex:{count:libraryRows.size,source:libraryOrigin,error:libraryError},blobProbes:[...staticProbeReport.values()],pendingBlobProbes:staticBlobJobs.size,enabled:!!settings.localStaticArtwork,saved:[...new Set(staticIndex.values())].map(r=>({album:r.album,artist:r.artist,path:r.path})),active:staticMounts.size,ready:[...staticMounts.values()].filter(m=>m.img.dataset.ready==='true').length,observed:observedStatic().map(r=>({album:r.album,artist:r.artist,path:r.path})),albumImages:[...document.querySelectorAll('.artwork[alt] img')].filter(i=>!i.closest('[data-self-static-artwork],[data-self-motion-overlay]')).map(i=>({album:i.closest('.artwork[alt]')?.getAttribute('alt'),sourceType:(i.currentSrc||i.src||'').split(':')[0],asset:imageStatic(i,location.href),propAsset:artworkPropStatic(i,location.href),loaded:i.complete&&i.naturalWidth>0})),cards:previewHosts().map(host=>{const c=cardInfo(host);return {album:c?.album,artist:c?.artist,direct:cardStatic(c,host),cached:staticRecordFor(c)?.path??null,ready:staticMounts.get(host)?.img.dataset.ready==='true'};})};}

function eligiblePreviews(){return previewHosts().filter(inViewport).map(host=>({host,info:cardInfo(host)}));}
function learnDirect(info,url){if(!nativeAssetURL(url)||!settings.localMotionEnabled||!settings.autoLearn||!url||!info?.keys.length||matchFor(info)||pending.size>=2)return;remember({...info,url,urls:[url],vid:url,ready:true}).catch(()=>{});}

function previewTargets(used){
 const targets=new Map();if(!settings.previews||document.hidden)return targets;
 const limit=previewLimit();
 if(settings.appleMotionFallback)for(const host of previewHosts()){const c=cardInfo(host);if(c?.keys.length&&!(settings.localMotionEnabled&&(matchFor(c)||directCardVideo(c)))&&!staticChoice(c,host))officialCardVideo(c,true);}
 for(const {host,info} of eligiblePreviews()){
 if(!info?.keys.length||localLibrarySource(info,host))continue;
 const registered=settings.localMotionEnabled?registryMotionURL(info,600):null,record=settings.localMotionEnabled&&!registered?matchFor(info):null,direct=settings.localMotionEnabled&&!record?(registered||directCardVideo(info)):null,url=record?previewURL(record,used):direct||(staticChoice(info,host)?null:officialCardVideo(info,true));
 if(direct&&!registered)learnDirect(info,direct);
 const preferred=url;if(preferred&&targets.size<limit)targets.set(host,{url:preferred,kind:'preview'});
 }return targets;
}
function previewDiagnostics(){
 return previewHosts().map(host=>{const c=cardInfo(host),m=mounts.get(host),sm=staticMounts.get(host),visibleNow=inViewport(host),cached=!!(settings.localMotionEnabled&&matchFor(c)),direct=!!(settings.localMotionEnabled&&directCardVideo(c)),official=!!officialCardVideo(c),immersive=[...document.querySelectorAll('.player-modal')].some(visible);return {layout:c?.layout,album:c?.album,artist:c?.artist,keys:c?.keys,visible:visibleNow,hasCachedMotion:cached,hasDirectMotion:direct||official,hasAppleMusicMotion:official,hasLocalStatic:!!(settings.localStaticArtwork&&(cardStatic(c,host)||staticRecordFor(c))),staticMounted:!!sm,staticReady:sm?.img.dataset.ready==='true',appleLookup:officialInflight.has(officialKey(c))?'loading':officialQueue.has(officialKey(c))?'queued':officialCache.get(officialKey(c))?.state??null,mounted:!!m,ready:m?.overlay.dataset.ready==='true',playing:!!m&&!m.video.paused&&!m.failed,reason:!settings.enabled||!settings.previews?'disabled':!visibleNow?'outside viewport':!c?.keys.length?'album identity missing':!cached&&!direct&&!official?(sm?.img.dataset.ready==='true'?'local static cover':'no cached or direct video; check existing-upload recovery'):m?.failed?'video decode failed':m?(m.video.paused?'playback paused':m.overlay.dataset.ready==='true'?'playing':'loading'):immersive?'Immersive View open':previewLimit()!==Infinity?'limit or pending mount':'pending mount'};});
}


function detach(el){const m=mounts.get(el);if(!m)return;mounts.delete(el);if(m.frame!==undefined)m.video.cancelVideoFrameCallback?.(m.frame);m.assembly?.cancel();m.assembly=null;m.hls?.destroy();m.video.pause();m.video.removeAttribute('src');m.video.load();if(m.assembledURL)URL.revokeObjectURL(m.assembledURL);m.overlay.remove();if(m.changedPosition&&el.style.position==='relative')el.style.position=m.oldPosition;}
function mount(el,url,kind='immersive'){
 let m=mounts.get(el);if(m?.url===url&&m.kind===kind&&m.overlay.parentElement===el&&(!m.failed||!officialVideoURL(url)||Date.now()-(m.failedAt||0)<60000)){if(!m.failed&&!m.assembly&&m.video.readyState>=2&&m.video.paused&&!el.ownerDocument.hidden&&(!v5.smartPause||miniHostVisible(el))&&!v51MusicPaused())m.video.play().catch(()=>{});return m;}
 if(m)detach(el);const doc=el.ownerDocument,overlay=doc.createElement('div'),video=doc.createElement('video');overlay.setAttribute('data-self-motion-overlay','');overlay.dataset.kind=kind;video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true;video.autoplay=true;video.preload=kind==='library'?'metadata':'auto';video.disablePictureInPicture=true;video.setAttribute('aria-hidden','true');overlay.setAttribute('aria-hidden','true');
 overlay.append(video);
 const oldPosition=el.style.position,changedPosition=(doc.defaultView||window).getComputedStyle(el).position==='static';if(changedPosition)el.style.position='relative';m={overlay,video,url,kind,oldPosition,changedPosition,failed:false};mounts.set(el,m);
 const rendered=()=>{m.frame=undefined;if(mounts.get(el)===m&&!m.failed&&video.readyState>=2){overlay.dataset.ready='true';noteMotion(m,'ready');}};
const frame=()=>{if(mounts.get(el)!==m||m.frame!==undefined)return;if(typeof video.requestVideoFrameCallback==='function')m.frame=video.requestVideoFrameCallback(rendered);else rendered();};
video.addEventListener('loadeddata',frame);video.addEventListener('playing',frame);
 video.addEventListener('error',()=>{if(mounts.get(el)!==m)return;if(m.assembledURL){URL.revokeObjectURL(m.assembledURL);m.assembledURL=null;noteMotion(m,'HLS fallback','Native MP4 decode failed');attachMotionHls(el,m);return;}m.failed=true;m.failedAt=Date.now();overlay.dataset.ready='false';lastError=kind+' video failed to decode: '+(video.error?.message||video.error?.code||'unknown');noteMotion(m,'failed',lastError);console.warn(PREFIX,lastError);});
 el.append(overlay);attachMotion(el,m);return m;
}
// Cosmetic fallback for Cider's native unknown-quality badge. Never changes playback stores.
const AAC_FALLBACK_CLASS='self-motion-aac256-fallback';
function playbackQualityStore(doc=globalThis.document,plugins=globalThis.__PLUGINSYS__){
 const apple=plugins?.Stores?.appleMusicStore;
 const direct=plugins?.Stores?.playbackFacadeStore;
 if(direct?.player)return direct;
 const root=doc?.querySelector?.('#app')||doc?.querySelector?.('[data-v-app]');
 const pinia=root?.__vue_app__?.config?.globalProperties?.$pinia;
 for(const p of [apple?._p,pinia]){const store=p?._s?.get?.('playback-facade');if(store?.player)return store;}
 return null;
}
function unknown256Quality(player){
 const flavor=String(unref(player?.flavor)??'').trim().toLowerCase();
 return !!player&&Number(unref(player.bitrate))===256&&['','unk','unknown','unk_high'].includes(flavor);
}
function syncAacBadge(doc=globalThis.document,store=playbackQualityStore(doc),enabled=settings.enabled&&settings.aacBadgeFallback){
 if(!doc?.querySelectorAll)return 0;
 const allowed=enabled&&unknown256Quality(store?.player);
 let count=0;
 for(const el of doc.querySelectorAll('.quality-badge,.'+AAC_FALLBACK_CLASS)){
  const match=allowed&&el.matches('.badge-container .quality-badge:not(.quality-badge--svg)')&&el.textContent.trim()==='???';
  el.classList.toggle(AAC_FALLBACK_CLASS,!!match);
  if(match)count++;
 }
 return count;
}
// Cider's tooltip is teleported into the document body. Only relabel its exact unknown-256 text.
// This is an opt-in cosmetic assumption, not a codec detection or playback-store change.
const aacTooltipOriginals=new Map();
function syncAacTooltip(doc=globalThis.document,allowed=false){
 const label='High Quality (AAC 256kbps)';
 for(const [node,original] of aacTooltipOriginals){
  if(!node.isConnected){aacTooltipOriginals.delete(node);continue;}
  if(!allowed||node.nodeValue!==label){if(node.nodeValue===label)node.nodeValue=original;aacTooltipOriginals.delete(node);}
 }
 if(!allowed||!doc?.querySelectorAll)return 0;
 let count=0;
 for(const el of doc.querySelectorAll('.c-tooltip__content')){
  if(el.textContent.trim()===label&&[...el.childNodes].some(n=>aacTooltipOriginals.has(n))){count++;continue;}
  if(!/^Unknown High Quality\s*\(256\s*kbps\)$/i.test(el.textContent.trim()))continue;
  const nodes=[...el.childNodes].filter(n=>n.nodeType===3&&/^Unknown High Quality\s*\(256\s*kbps\)$/i.test(n.nodeValue.trim()));
  if(nodes.length!==1)continue;
  const n=nodes[0];aacTooltipOriginals.set(n,n.nodeValue);n.nodeValue=label;count++;
 }
 return count;
}
function aacBadgeStatus(){const p=playbackQualityStore()?.player;return {enabled:!!settings.aacBadgeFallback,storeAvailable:!!p,flavor:unref(p?.flavor)??null,bitrate:unref(p?.bitrate)??null,matched:document.querySelectorAll('.'+AAC_FALLBACK_CLASS).length,displayOnly:true};}


// Cider 4.1 MiniPlayer is an about:blank PopoutWindow created in the main
// renderer using window.open. Its Vue root shares the playback store with us.
// Track only the exact Mini Player popout, never other application windows.
const MINI_ROOT='[sfc-name="MiniPlayerLayout"]';
const MINI_ART=MINI_ROOT+' .square-artwork .mp-artwork-crossfade,'+MINI_ROOT+' .compact-artwork .mp-artwork-crossfade';
const MINI_STYLE='self-motion-mini-player-style';
const miniWindows=new Map();let miniOpenOriginal=null,miniOpenWrapper=null;
function isMiniPlayerOpenURL(raw){try{const u=new URL(String(raw),'http://localhost/');return u.protocol==='about:'&&u.pathname==='blank'&&new URLSearchParams(u.hash.split('?')[1]||'').get('title')==='Cider - Mini Player';}catch{return false;}}
function miniArtworkHosts(doc){return [...new Set(doc?.querySelectorAll?.(MINI_ART)||[])];}
function miniHostVisible(el){try{const doc=el.ownerDocument,win=doc.defaultView,r=el.getBoundingClientRect();if(!el.isConnected||doc.hidden||r.width<=0||r.height<=0||!win)return false;for(let n=el;n&&n!==doc.body;n=n.parentElement){const css=win.getComputedStyle(n);if(css.display==='none'||css.visibility==='hidden'||css.opacity==='0'||n.hasAttribute?.('inert'))return false;}return r.right>0&&r.bottom>0&&r.left<win.innerWidth&&r.top<win.innerHeight;}catch{return false;}}
function miniDocuments(){const docs=[document];for(const [w,state] of miniWindows){try{if(w.closed){untrackMiniWindow(w);continue;}const doc=w.document;if(doc?.body){if(state.doc!==doc){state.doc=doc;state.observer?.disconnect();state.observer=null;}if(!state.observer){state.observer=new MutationObserver(records=>{if(records.some(r=>!r.target.closest?.('[data-self-motion-overlay]')&&[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!n.matches?.('[data-self-motion-overlay]'))))schedule();});state.observer.observe(doc.body,{childList:true,subtree:true});}docs.push(doc);}}catch{untrackMiniWindow(w);}}return [...new Set(docs)];}
function hasVisibleMiniPlayer(){return miniDocuments().some(d=>miniArtworkHosts(d).some(miniHostVisible));}
function ensureMiniStyle(doc){if(doc.getElementById(MINI_STYLE))return;const st=doc.createElement('style');st.id=MINI_STYLE;st.textContent=`${MINI_ART} {isolation:isolate} [data-self-motion-overlay][data-kind="miniplayer"]{position:absolute!important;inset:0!important;z-index:2!important;pointer-events:none!important;overflow:hidden;border-radius:inherit;opacity:0;background:#000;transition:opacity .15s ease}[data-self-motion-overlay][data-kind="miniplayer"][data-ready="true"]{opacity:1}[data-self-motion-overlay][data-kind="miniplayer"]>video{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:cover!important;display:block!important;pointer-events:none!important}`;(doc.head||doc.documentElement).append(st);}
function miniPlayerTargets(targets,url,local,docs=miniDocuments()){
 if(!settings.enabled||!settings.miniPlayerMotion||!url)return targets;
 for(const doc of docs){for(const host of miniArtworkHosts(doc)){if(!miniHostVisible(host))continue;const native=[...host.querySelectorAll('video')].some(v=>!v.closest('[data-self-motion-overlay]')&&v.readyState>=2&&!v.paused&&!hiddenNativeMotion.has(v));if(!local&&native)continue;ensureMiniStyle(doc);targets.set(host,{url,kind:'miniplayer'});}}
 return targets;
}
function miniPlayerStatus(){const docs=miniDocuments();return {enabled:!!settings.miniPlayerMotion,popouts:miniWindows.size,hosts:docs.flatMap(d=>miniArtworkHosts(d).map(el=>{const m=mounts.get(el);return {layout:el.closest('.square-artwork')?'square':'compact',visible:miniHostVisible(el),mounted:!!m,ready:m?.overlay.dataset.ready==='true',playing:!!m&&!m.video.paused&&!m.failed};})),sourceAvailable:!!(settings.enabled&&trackInfo().keys.length&&((settings.localMotionEnabled&&(matchFor(trackInfo())||loaded?.blob||metadataVideo(trackInfo())))||officialTrackVideo(trackInfo())))};}
function untrackMiniWindow(w){const state=miniWindows.get(w);if(!state)return;miniWindows.delete(w);state.observer?.disconnect();try{w.clearInterval(state.timer);w.removeEventListener('beforeunload',state.close);w.removeEventListener('resize',schedule);w.document.removeEventListener('visibilitychange',schedule);w.document.getElementById(MINI_STYLE)?.remove();}catch{}for(const el of [...mounts.keys()])if(el.ownerDocument===state.doc)detach(el);}
function trackMiniWindow(w){if(!w||miniWindows.has(w))return;try{const state={doc:w.document,observer:null,timer:null,close:()=>untrackMiniWindow(w)};miniWindows.set(w,state);w.addEventListener('beforeunload',state.close,{once:true});w.addEventListener('resize',schedule);w.document.addEventListener('visibilitychange',schedule); // Popout timer keeps switching albums even when the main window is hidden.
 state.timer=w.setInterval(()=>{if(active&&document.hidden)tick();else if(active)schedule();},550);schedule();}catch{untrackMiniWindow(w);}}
function installMiniWindowHook(){if(miniOpenWrapper||typeof window.open!=='function')return;miniOpenOriginal=window.open;const original=miniOpenOriginal;miniOpenWrapper=function(...args){const result=Reflect.apply(original,this,args);if(active&&result&&isMiniPlayerOpenURL(args[0]))trackMiniWindow(result);return result;};try{window.open=miniOpenWrapper;}catch{miniOpenWrapper=null;miniOpenOriginal=null;}}
function removeMiniWindowHook(){if(window.open===miniOpenWrapper&&miniOpenOriginal)window.open=miniOpenOriginal;miniOpenOriginal=null;miniOpenWrapper=null;for(const w of [...miniWindows.keys()])untrackMiniWindow(w);document.getElementById(MINI_STYLE)?.remove();}

// Source toggles affect artwork only, not playback or music videos. Native video elements are restored on disable/teardown.
const hiddenNativeMotion=new Map();
function nativeMotionKind(v,info){
 const raw=sourceOf(v)||'';if(nativeAssetURL(raw))return 'local';if(officialVideoURL(raw))return 'apple';
 // HLS uses a blob URL. Resolve the actual source from the artwork component if exposed.
 for(let c=v.__vueParentComponent,i=0;c&&i<6;i++,c=c.parent){for(const value of [c.props?.url,c.props?.video]){const u=unref(value);if(typeof u!=='string')continue;if(nativeAssetURL(u))return 'local';if(officialVideoURL(u))return 'apple';}}
 if(typeof raw==='string'&&raw.startsWith('blob:')&&info){const local=metadataVideo(info),apple=officialTrackVideo(info,false,true);if(local&&!apple)return 'local';if(apple&&!local)return 'apple';}
 return 'unknown';
}
function shouldHideNative(kind,local,apple){return kind==='local'?!local:kind==='apple'?!apple:!local&&!apple;}
function restoreNativeMotion(){for(const [v,old] of hiddenNativeMotion){if(v.style.display==='none')v.style.display=old;if(v.paused&&!v.error&&miniHostVisible(v)&&!v51MusicPaused())v.play().catch(()=>{}); }hiddenNativeMotion.clear();}
function syncNativeMotion(info){
 if(!settings.enabled||(settings.localMotionEnabled&&settings.appleMotionFallback&&!v5.localMotionStaticLibrary)){restoreNativeMotion();return;}
 const seen=new Set();for(const doc of miniDocuments()){for(const v of doc.querySelectorAll('video.animated-artwork-video,.artwork .animated video,.immersive-artwork video,.mp-artwork-crossfade video')){if(v.closest('[data-self-motion-overlay]'))continue;seen.add(v);const playingRegion=v.closest('.immersive-artwork,.mp-artwork-crossfade');const kind=nativeMotionKind(v,playingRegion?info:null);const card=v.closest(CARD_SELECTOR);const host=card?.querySelector('.amac,.shelf-artwork,.artwork');const staticLocal=!!(host&&localLibrarySource(cardInfo(host),host));const albumInfo=nativeAlbumInfo(v,info);const preferStill=v5.priority==="static"&&settings.localStaticArtwork&&!!registryArtwork(albumInfo)?.still;const preferApple=v5.priority==="apple"&&kind==="local"&&!!(playingRegion?officialTrackVideo(info):officialCardVideo(albumInfo));const hide=staticLocal||preferStill||preferApple||shouldHideNative(kind,settings.localMotionEnabled,settings.appleMotionFallback);if(hide){if(!hiddenNativeMotion.has(v))hiddenNativeMotion.set(v,v.style.display);if(v.style.display!=='none')v.style.display='none';if(!v.paused)v.pause();}else if(hiddenNativeMotion.has(v)){const old=hiddenNativeMotion.get(v);hiddenNativeMotion.delete(v);if(v.style.display==='none')v.style.display=old;if(v.paused&&!v.error&&miniHostVisible(v)&&!v51MusicPaused())v.play().catch(()=>{});}}}
 for(const [v,old] of hiddenNativeMotion)if(!seen.has(v)){if(v.style.display==='none')v.style.display=old;hiddenNativeMotion.delete(v);}
}


function tick(){if(!active||(document.hidden&&!miniWindows.size))return;try{syncFullAlbumBackground();b53BoldTick();
 const aacCount=syncAacBadge();syncAacTooltip(document,aacCount>0);
 const info=trackInfo();rememberIdentityHint(info);if(settings.enabled&&settings.localStaticArtwork&&libraryLoadedAt)resolveUnindexedStillRecords().catch(()=>{});if(settings.enabled&&(settings.appleMotionFallback||settings.localStaticArtwork||settings.localMotionEnabled)&&(!libraryLoadedAt||Date.now()-libraryLoadedAt>120000))loadLibraryIndex().catch(()=>{});if(settings.enabled&&settings.appleMotionFallback&&(!libraryMotionScannedAt||Date.now()-libraryMotionScannedAt>180000))scanLibraryMotion().catch(()=>{});if(settings.enabled&&settings.localMotionEnabled&&settings.autoLearn&&!document.hidden){for(const c of candidates(info))if(c.customAsset&&!registryMotionURL(c)&&c.keys.length&&c.url&&(c.ready||/\.(?:mp4|webm)(?:[?#]|$)/i.test(c.url)))remember(c).catch(()=>{});}

 loadAlbum(info);const local=settings.enabled&&info.keys.length?source(info):null;const official=settings.enabled&&info.keys.length&&!local?officialTrackVideo(info,true):null;const url=local||official;
 if(settings.enabled&&settings.localMotionEnabled&&settings.autoLearn&&previewIndexLoaded&&!document.hidden&&!matchFor(info)){const direct=metadataVideo(info);if(direct)learnDirect(info,direct);}
 syncNativeMotion(info);const used=new Set(),targets=settings.enabled?previewTargets(used):new Map();
 const immersiveOpen=[...document.querySelectorAll('.player-modal')].some(visible);
 // No invisible library previews behind a full-screen immersive player.
 if(immersiveOpen)targets.clear();
 if(url&&!document.hidden){for(const el of document.querySelectorAll('.immersive-artwork'))if(visible(el)&&!el.parentElement?.closest('.immersive-artwork')){const native=[...el.querySelectorAll('video')].some(v=>!v.closest('[data-self-motion-overlay]')&&v.readyState>=2&&!v.paused&&!hiddenNativeMotion.has(v));if(local||!native)targets.set(el,{url,kind:'immersive'});}
 }
 miniPlayerTargets(targets,url,!!local);
 // Only the native Cider background receives a representative still; never mount a video behind the app.
 const registered=registryArtwork(info,1080);const registeredPoster=(settings.localMotionEnabled&&registered?.motion?registered.poster:null)||(settings.localStaticArtwork?registered?.still:null);const officialPoster=!local&&url&&settings.appleMotionFallback?officialPosters.get(catalogAlbumId(enrichAlbum(info))):null;nativeBackground(info,local,registeredPoster?new URL(registeredPoster,location.href).href:officialPoster||null);
 for(const el of mounts.keys())if(!targets.has(el))detach(el);
 syncStaticPreviews(info,immersiveOpen);
 for(const [el,t] of targets)mount(el,t.url,t.kind);v5MediaTick();if(Date.now()-v52Last>=900){v52Last=Date.now();v52NativeMenuProbe();if(Date.now()-lyricRecoveryAt>=2600){lyricRecoveryAt=Date.now();try{globalThis.CiderApp?.personalUploadNative?.recoverLyrics?.();}catch(e){console.debug(PREFIX,"Lyrics recovery",e);}}while(localPosterCache.size>80)localPosterCache.delete(localPosterCache.keys().next().value);}
 for(const [k,u] of previewURLs)if(![...mounts.values()].some(m=>m.url===u)){URL.revokeObjectURL(u);previewURLs.delete(k);}
 }catch(e){lastError=String(e?.message||e);console.warn(PREFIX,lastError);}}
function schedule(){if(!active||scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;tick();});}
function installStyle(){style=document.createElement('style');style.textContent=`${albumBackdropCSS}[data-self-static-host]{position:relative!important}[data-self-static-artwork]{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:cover!important;pointer-events:none!important;z-index:2!important;opacity:0;border-radius:inherit;display:block!important}[data-self-static-artwork][data-ready="true"]{opacity:1;background:var(--artworkPlaceholder,transparent)}[data-self-motion-overlay]{position:absolute!important;inset:0!important;z-index:5;pointer-events:none;overflow:hidden;border-radius:inherit;opacity:0;background:#000;transition:opacity .15s ease}[data-self-motion-overlay][data-ready="true"]{opacity:1}[data-self-motion-overlay]>video{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:cover!important;display:block!important;pointer-events:none}[data-self-motion-overlay][data-kind="preview"]{z-index:3!important;transition:opacity .15s ease;border-radius:inherit}.self-motion-dialog{color:inherit;background:var(--q-dark,#242424);border:1px solid #8886;border-radius:12px;padding:20px;max-width:min(660px,90vw);max-height:85vh;overflow:auto}.self-motion-dialog button{background:#8883;color:inherit;border:1px solid #8885;border-radius:6px;padding:7px 10px;cursor:pointer;margin:4px}.self-motion-dialog label{display:block;margin:10px 0}.self-motion-dialog pre{white-space:pre-wrap;overflow-wrap:anywhere} .quality-badge.self-motion-aac256-fallback{font-size:0!important;line-height:0!important;padding:0!important;width:22px!important;height:18px!important;opacity:1!important;display:inline-grid!important;place-items:center!important}.quality-badge.self-motion-aac256-fallback::after{content:"";display:block;width:22px;height:18px;background:url('/cider-assets/aac-256.svg') center/contain no-repeat;grid-area:1/1;pointer-events:none}body.body--light .quality-badge.self-motion-aac256-fallback::after{filter:invert(1)}body.body--light .player-modal .quality-badge.self-motion-aac256-fallback::after{filter:none}.c-metadata.badges-glass .quality-badge.self-motion-aac256-fallback{width:auto!important;padding:0 3px!important}.c-metadata.badges-glass .quality-badge.self-motion-aac256-fallback::after{width:20px;height:16px}`;(document.head||document.documentElement).append(style);}
async function status(){const info=trackInfo(),records=await all().catch(()=>[]);return {enabled:settings.enabled,autoLearn:settings.autoLearn,nowPlaying:{artist:info.artist,album:info.album,keys:info.keys},observed:candidates(info).map(c=>({artist:c.artist,album:c.album,hasVideoElement:!!c.video,hasLocalVideo:!!c.customAsset,sourceProtocol:c.protocol,hasSrcObject:c.hasSrcObject,ready:c.ready,vid:c.vid,keys:c.keys})),saved:[...new Map(records.map(r=>[r.keys?.[0],{album:r.album,artist:r.artist,bytes:r.blob?.size}])).values()],version:"5.6.1",staticArtwork:staticArtworkStatus(),appleMotion:appleMotionStatus(),miniPlayer:miniPlayerStatus(),aacBadge:aacBadgeStatus(),previewsEnabled:settings.previews,backgroundEnabled:settings.nativeAppBackground,nativeAppBackground:{enabled:settings.nativeAppBackground,targets:backgroundTargets().length,active:!!nativeOwner,mode:'native Cider renderer / artwork frame',modes:backgroundModes(),fields:nativeOwner?[...nativeOwner.fields.keys()]:[],meshActive:!!nativeOwner?.mesh,meshError:nativeMeshError,immersiveEnabled:settings.nativeImmersiveBackground,pending:!!nativeJob,error:nativeFailure},previewIndexLoaded,previewLimit:settings.previewLimit,activePreviews:[...mounts.values()].filter(m=>m.kind==="preview").length,activeImmersiveRegions:[...mounts.values()].filter(m=>m.kind==="immersive").length,activeBackgrounds:nativeOwner?1:0,readyPreviews:[...mounts.values()].filter(m=>m.kind==="preview"&&m.overlay.dataset.ready==="true").length,previewCards:previewDiagnostics(),renderedAlbumCards:document.querySelectorAll(CARD_SELECTOR).length,sourceAvailable:!!((settings.localMotionEnabled&&(matchFor(info)?.blob||loaded?.blob||metadataVideo(info)))||officialTrackVideo(info)),lastSaved,lastError};}


function showSettings(){if(document.querySelector('.self-motion-dialog'))return;const dialog=document.createElement('dialog');dialog.className='self-motion-dialog';const root=document.createElement('div');dialog.append(root);const close=document.createElement('button');close.textContent='Close settings';close.className='sm5-close';close.onclick=()=>dialog.close();dialog.prepend(close);dialog.addEventListener('close',()=>dialog.remove(),{once:true});document.body.append(dialog);settingsPanel(root);dialog.style.cssText='width:min(900px,94vw);max-width:94vw;max-height:90vh;padding:0;box-sizing:border-box;overflow:auto;border-radius:16px;';dialog.showModal();}



const SETTINGS_TAG='self-motion-art-settings';
function registerSettings(){if(!customElements.get(SETTINGS_TAG))customElements.define(SETTINGS_TAG,class extends HTMLElement{connectedCallback(){settingsPanel(this);}});}

function setup(){if(active)return;active=true;b53Load();v52Start();mergedSetup();startGhostFix();sm552DesktopStart();startLyricsCountdown();loadStatic();registerSettings();installStyle();installMiniWindowHook();const menu=globalThis.__PLUGINSYS__?.Components?.MainMenu; if(menu?.addMenuItem){const item={label:'Immersive Self-Uploaded Artwork',onClick:showSettings};const off=menu.addMenuItem(item);menuOff.push(typeof off==='function'?off:()=>menu.removeMenuItem?.(item));}
 const start=()=>{if(!active||observer||!document.body)return;observer=new MutationObserver(records=>{const sel='.artwork,.animated,.album-details,.immersive-artwork,.amac,.mediaitem-card,.ri-shelf-item,.rich-item-grid,.player-modal,.blurmap,.top-blurmap,.mobile-shell-top-blurmap,.blurmap-container,.c-tooltip,.c-tooltip__content';if(records.some(r=>{if(r.target.nodeType===1&&r.target.closest?.('[data-self-motion-overlay],[data-self-static-artwork]'))return false;if(r.type==='attributes')return !!r.target.closest?.(sel);if(r.target.closest?.('.c-tooltip__content'))return true;return [...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.(sel)||n.querySelector?.(sel)));}))schedule();});observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['src','alt','vid','data-item-id','title']});schedule();};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});timer=setInterval(tick,850);document.addEventListener('scroll',schedule,{capture:true,passive:true});window.addEventListener('resize',schedule);document.addEventListener('visibilitychange',schedule);reloadPreviewIndex();window.addEventListener('pagehide',teardown,{once:true});window.__SELF_MOTION_ART__={uploadedSoundFor:()=>undefined,watchUploadedSound:()=>()=>{},uploadedSoundTitleCandidate:()=>false,uploadedSoundTitleTarget:()=>null,uploadedSoundLoadTrack:async()=>null,renderSoundMeters:()=>{},lyricsRecoveryEnabled:()=>active&&settings.enabled,refresh,showSettings,status:()=>({version:'5.6.1',active,lastError,albumBackground:fullAlbumBackgroundStatus()})};console.info(PREFIX,'Ready v5.6.1; Mini Player + album previews + native backgrounds in both views; Apple Music fallback; no video background overlay.');tick();}
function teardown(){clearAlbumBackground();b53BoldClear();b53Stop();v52Stop();for(const doc of miniDocuments())for(const k of ["intensity","blur","glow","speed"])doc.documentElement?.style.removeProperty("--sm51-edm-"+k);mergedTeardown();window.__persistentGhostFix?.stop();window.__lyricsCountdown?.stop();sm552DesktopStop();restoreV5Media();clearLocalPosterJobs();localPosterCache.clear();orphanStillEpoch++;orphanStillJob=null;orphanStillAlbums.clear();orphanStillAttempts.clear();for(const el of [...mounts.keys()])detach(el);stopAssembler();officialPosters.clear();libraryMotionEpoch++;libraryMotionJob=null;libraryMotionScannedAt=0;libraryMotionIds.clear();officialPlayback.clear();libraryEpoch++;libraryJob=null;libraryLoadedAt=0;libraryRows.clear();libraryNames.clear();staticProbeEpoch++;staticBlobJobs.clear();staticBlobPaths.clear();staticProbeReport.clear();restoreNativeMotion();officialQueue.clear();clearTimeout(officialRetryTimer);officialRetryTimer=null;syncAacTooltip(globalThis.document,false);syncAacBadge(globalThis.document,null,false);active=false;for(const el of [...staticMounts.keys()])staticDetach(el);staticIndex.clear();staticFailed.clear();staticRenderErrors.clear();removeMiniWindowHook();stopNative();nativePoster=null;nativeFailedKey='';generation++;previewRevision++;previewIndexLoaded=false;previewIndex.clear();previewAliases.clear();clearInterval(timer);document.removeEventListener('scroll',schedule,true);window.removeEventListener('resize',schedule);observer?.disconnect();observer=null;document.removeEventListener('visibilitychange',schedule);window.removeEventListener('pagehide',teardown);for(const el of [...mounts.keys()])detach(el);mediaURL(null);for(const u of previewURLs.values())URL.revokeObjectURL(u);previewURLs.clear();for(const off of menuOff.splice(0))try{off();}catch{}style?.remove();document.querySelector('.self-motion-dialog')?.close();delete window.__SELF_MOTION_ART__;}
export default {name:'Immersive Self-Uploaded Artwork',identifier:ID,ce_prefix:'self-motion-art',version:'5.6.1',author:'Local',description:'Artwork, Custom EDM, lyrics countdown and targeted Cider fixes',pluginKitVersion:4,SettingsElement:SETTINGS_TAG,setup,teardown};





// BEGIN CIDER GHOST ALBUM FIX
function startGhostFix(){
  window.__ghostShift?.stop();
  window.__ghostGridFix?.stop();
  window.__ghostAlbumFilter?.stop();
  window.__ciderGhostFix?.stop();
  window.__persistentGhostFix?.stop();

  const blocked = /^(Tyranny of Souls$|Accident of Birth \(2026 Remix\)$|The Chemical Wedding(?:\s*\(|$))/i;

  let backups = new Map();
  let lastCards = [];
  let lastKey = "";
  let lastRoot = null;

  function restore() {
    for (const [el, props] of backups) {
      for (const [p, v, priority] of props) {
        if (v) el.style.setProperty(p, v, priority);
        else el.style.removeProperty(p);
      }
    }

    backups.clear();
  }

  function change(el, property, value) {
    if (!backups.has(el)) backups.set(el, []);

    backups.get(el).push([
      property,
      el.style.getPropertyValue(property),
      el.style.getPropertyPriority(property)
    ]);

    el.style.setProperty(property, value, "important");
  }

  const ghostKey="local.immersive-motion-artwork.ghostAlbumsEnabled";
 function autoGhost(){return false;} function update() { if(localStorage.getItem(ghostKey)==="false"){restore();lastKey="";lastRoot=null;lastCards=[];return;}
    const root = document.querySelector(
      ".albums-q-page .rich-item-grid"
    );

    if (!root || !root.clientWidth) {
      restore();
      lastRoot = null;
      lastKey = "";
      lastCards = [];
      return;
    }

    const cards = [...root.querySelectorAll(".ri-shelf-item")];

    const titles = cards.map(c =>
      c.querySelector(".item-name")?.textContent.trim() || ""
    );

    const key = JSON.stringify([localStorage.getItem("cider.autoGhostAlbums"),cards.map(autoGhost),
      root.clientWidth,
      root.clientHeight,
      cards.map(c => c.offsetWidth),
      titles
    ]);

    if (
      root === lastRoot &&
      key === lastKey &&
      cards.length === lastCards.length &&
      cards.every((c, i) => c === lastCards[i])
    ) return;

    restore();

    lastRoot = root;
    lastKey = key;
    lastCards = cards;

    const hidden = cards.filter((c, i) =>
      (blocked.test(titles[i]) || autoGhost(c))
    );

    if (!hidden.length) return;

    const wrappers = [...root.querySelectorAll(
      ".ri-shelf, .ri-shelf-row"
    )];

    if (wrappers.some(el =>
      getComputedStyle(el).overflow !== "visible"
    )) return;

    const slots = cards.map(c => c.getBoundingClientRect());
    const visible = cards.filter(c => !hidden.includes(c));

    visible.forEach((card, i) => {
      const from = slots[cards.indexOf(card)]; const rows = [...root.querySelectorAll(".ri-shelf-row")].map(r => [...r.querySelectorAll(".ri-shelf-item")]).filter(r => r.length); const cols = Math.max(...rows.map(r => r.length)); const ref = rows.find(r => r.length === cols); const ri = Math.floor(i / cols); const ci = i % cols; const count = Math.min(cols, visible.length - ri * cols); const a = slots[cards.indexOf(ref[0])]; const b = slots[cards.indexOf(ref.at(-1))]; const step = cols > 1 ? (b.left - a.left) / (cols - 1) : a.width; const center = (a.left + b.right) / 2; const to = {left: center + (ci - (count - 1) / 2) * step - from.width / 2, top: slots[cards.indexOf(rows[ri][0])].top}; const x = to.left - from.left;
      const y = to.top - from.top;

      if (x || y) {
        change(card, "translate", `${x}px ${y}px`);
      }
    });

    hidden.forEach(card => {
      change(card, "visibility", "hidden");
      change(card, "pointer-events", "none");
    });
  }

  const timer = setInterval(update, 750);

  function resize() {
    lastKey = "";
    update();
  }

  window.addEventListener("resize", resize);

  window.__persistentGhostFix = {
    stop() {
      clearInterval(timer);
      window.removeEventListener("resize", resize);
      restore();
    },
    status() {
      return {
        active: true,
        hidden: lastCards.filter(c =>
          blocked.test(
            c.querySelector(".item-name")?.textContent.trim() || ""
          )
        ).length
      };
    }
  };

  update();
  console.log("[Ghost Album Fix] Loaded");
}
// END CIDER GHOST ALBUM FIX



function startLyricsCountdown(){
 window.__lyricsCountdown?.stop();const key="cider.lyricsCountdown",sel=".clp-countdown-ext";const labels=new Map(); const syncs=new Map(),syncStyle=document.createElement("style"); syncStyle.textContent=`:is(.clp-main,.lyric-text):has(>.clp-countdown-ext[data-sm557-sync]){display:inline-flex!important;align-items:center!important;justify-content:center!important;white-space:nowrap!important} :is(.clp-main,.lyric-text):has(>.clp-countdown-ext[data-sm557-sync])>:is(.clp-dots,.lyric-dots){margin-inline:0!important;flex:none!important} .clp-countdown-ext[data-sm557-sync]{position:relative!important;left:auto!important;top:auto!important;display:inline-block!important;align-self:center!important;flex:0 0 5ch!important;inline-size:5ch!important;line-height:1!important;white-space:nowrap!important;letter-spacing:normal!important;text-align:left!important;font-variant-numeric:tabular-nums!important;transform-origin:left center!important;margin-inline-start:var(--sm557-gap,8px)!important;font-size:max(var(--sm557-size,15px),.3em)!important}`; (document.head||document.documentElement).append(syncStyle); function unbindImmersive(dots){const previous=syncs.get(dots);if(previous){previous.observer.disconnect();syncs.delete(dots)}} function syncImmersive(dots,label,cfg){ label.setAttribute("data-sm557-sync","");label.style.setProperty("--sm557-gap",cfg.gap+"px");label.style.setProperty("--sm557-size",cfg.size+"px"); const prior=syncs.get(dots);if(prior?.label===label)return;if(prior)unbindImmersive(dots); const apply=()=>{const t=dots.style.transform||"none",o=dots.style.opacity||"1";if(label.style.transform!==t)label.style.transform=t;if(label.style.opacity!==o)label.style.opacity=o}; const observer=new MutationObserver(apply);observer.observe(dots,{attributes:true,attributeFilter:["style"]});syncs.set(dots,{label,observer});apply(); } function resetImmersive(dots,label){if(!label.hasAttribute("data-sm557-sync"))return;unbindImmersive(dots);label.removeAttribute("data-sm557-sync");label.style.removeProperty("--sm557-gap");label.style.removeProperty("--sm557-size");label.style.opacity=".9"}
 function clear(){for(const dots of syncs.keys())unbindImmersive(dots);for(const label of labels.values())label.remove();labels.clear();document.querySelectorAll(sel).forEach(e=>e.remove());}
 function time(){const stores=window.__PLUGINSYS__?.Stores;const f=stores?.playbackFacadeStore;for(const player of [f?.player,f,stores?.appleMusicStore]){for(const t of [player?.currentPlaybackTime,player?.currentTime,player?.time?.currentTime,player?.playbackTime]){const n=typeof t==="object"?t?.value:t;if(typeof n==="number"&&Number.isFinite(n)&&n>=0)return n;}}return NaN;}
 function fallback(dots){const line=dots.closest('.clp-interlude[data-clp-start]');if(!line)return 0;const now=time(),start=Number(line.dataset.clpStart);if(!Number.isFinite(now)||!Number.isFinite(start)||now<start)return 0;const actual=sm555GapEnd(start);if(Number.isFinite(actual))return now<actual?Math.ceil(actual-now):0;let scope=line.parentElement,lines=[];for(let i=0;scope&&i<5;i++,scope=scope.parentElement){lines=[...scope.querySelectorAll('.clp-line[data-clp-start]:not(.clp-interlude)')];if(lines.length)break;}const next=Math.min(...lines.map(l=>Number(l.dataset.clpStart)).filter(t=>Number.isFinite(t)&&t>start));return Number.isFinite(next)&&now<next?Math.ceil(next-now):0;}
 function update(){sm556DesktopTick();sm555FocusSettings();if(!sm555On(key)&&!sm555On(SM555_IMM_KEY)){clear();return;}const wanted=new Set(),cfg=countdownConfig();for(const dots of document.querySelectorAll('.clp-dots,.lyric-dots')){const immersive=sm555IsImmersive(dots);if(!sm555On(immersive?SM555_IMM_KEY:key))continue;const native=dots.getAttribute('data-sm551-remaining');const seconds=native===null?(dots.classList.contains('lyric-dots')?sm556ClassicRemaining(dots,time()):fallback(dots)):Number(native);if(!Number.isFinite(seconds)||seconds<=0||!dots.parentElement)continue;wanted.add(dots);let label=labels.get(dots);if(!label||!label.isConnected){label=document.createElement('span');label.className='clp-countdown-ext';label.setAttribute('aria-hidden','true');label.style.cssText='position:absolute;margin:0;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;color:inherit;opacity:.9;pointer-events:none;align-self:center;';dots.after(label);labels.set(dots,label);}if(immersive){syncImmersive(dots,label,cfg);const value=Math.ceil(seconds)+' s';if(label.textContent!==value)label.textContent=value;continue;}resetImmersive(dots,label);label.style.fontSize=cfg.size+'px';const g=cfg.gap,dx=dots.offsetLeft,dy=dots.offsetTop,dw=dots.offsetWidth,dh=dots.offsetHeight;const positions={right:[dx+dw+g,dy+dh/2,'translateY(-50%)'],left:[dx-g,dy+dh/2,'translate(-100%,-50%)'],above:[dx+dw/2,dy-Math.max(0,g-3),'translate(-50%,-100%)'],below:[dx+dw/2,dy+dh+Math.max(0,g-3),'translateX(-50%)']};const pos=positions[cfg.position]||positions.right;label.style.left=pos[0]+'px';label.style.top=pos[1]+'px';label.style.transform=pos[2];const value=Math.ceil(seconds)+' s';if(label.textContent!==value)label.textContent=value;}
 for(const [dots,label] of labels)if(!wanted.has(dots)||!dots.isConnected){unbindImmersive(dots);label.remove();labels.delete(dots);}}
 const timer=setInterval(()=>{try{update()}catch(e){console.debug('[Lyrics Countdown]',e)}},100);window.__lyricsCountdown={stop(){clearInterval(timer);clear();syncStyle.remove();document.querySelectorAll('[data-sm555-immersive-toggle]').forEach(e=>e.remove());},status(){return{immersiveEnabled:sm555On(SM555_IMM_KEY),enabled:localStorage.getItem(key)!=='false',currentTime:time(),labels:labels.size};}};
}

// Version 5.4.3: extension controls, profile editor and artwork policies.
const V5_KEY=DB+'.v5', GHOST_KEY='local.immersive-motion-artwork.ghostAlbumsEnabled', COUNT_KEY='cider.lyricsCountdown.custom', PROFILES_KEY='cider.lyricsCountdown.profiles';
const COUNT_DEFAULTS={size:15,opacity:90,color:'#ffffff',position:'right',format:'seconds',gap:8,glow:0,weight:'600',fade:0};
function readJSON5(key,fallback){try{const v=JSON.parse(localStorage.getItem(key)||'null');return v&&typeof v==='object'&&!Array.isArray(v)?v:fallback;}catch{return fallback;}}
const v5={fallback:true,smartPause:true,localMotionStaticLibrary:!!readJSON5(V5_KEY,{}).localMotionStaticLibrary,albums:readJSON5(V5_KEY,{}).albums??[],priority:'local',frame:0,offset:0};
if(!Array.isArray(v5.albums))v5.albums=[];
function saveV5(){localStorage.setItem(V5_KEY,JSON.stringify(v5));if(!v5.localMotionStaticLibrary)clearLocalPosterJobs();schedule();}
function nativeAlbumInfo(video,playing){if(video.closest('.immersive-artwork,.mp-artwork-crossfade'))return playing;const card=video.closest(CARD_SELECTOR);if(card){const host=card.querySelector('.shelf-artwork,.artwork,.amac');if(host)return cardInfo(host);}const p=pageResource(video);if(p&&['albums','library-albums'].includes(p.type))return {album:p.attributes?.name,artist:p.attributes?.artistName,keys:keysFor(p.attributes?.name,p.attributes?.artistName,albumIds(p))};return null;}
const v5Paused=new Set(),v5FallbackImages=new Map();
function restoreV5Image(img,old){if(img.style.getPropertyValue('visibility')==='visible'&&img.style.getPropertyPriority('visibility')==='important'){if(old[0])img.style.setProperty('visibility',old[0],old[1]);else img.style.removeProperty('visibility');}}
function restoreV5Media(){for(const [i,old] of v5FallbackImages)restoreV5Image(i,old);v5FallbackImages.clear();for(const v of v5Paused)if(v.isConnected&&!hiddenNativeMotion.has(v)&&!v.error)v.play().catch(()=>{});v5Paused.clear();}
function v5MediaTick(){if(!settings.enabled){restoreV5Media();return;}const wanted=new Set(),videos=new Set();for(const [el,m] of mounts){videos.add(m.video);if(v5.fallback&&m.failed)wanted.add(el);}
 for(const doc of miniDocuments())for(const v of doc.querySelectorAll('video.animated-artwork-video,.artwork .animated video,.immersive-artwork video,.mp-artwork-crossfade video')){if(v.closest('[data-self-motion-overlay]'))continue;videos.add(v);if(v5.fallback&&v.error){const host=v.closest('.mp-artwork-crossfade,.immersive-artwork,.artwork');if(host&&!host.querySelector('[data-self-motion-overlay][data-ready="true"]'))wanted.add(host);}}
 const images=new Set();for(const host of wanted){if(host.closest('.square-artwork')&&localStorage.getItem('cider.miniArtworkFix')==='false')continue;for(const img of host.querySelectorAll('img')){if(!img.complete||!img.naturalWidth||img.closest('[data-self-motion-overlay]')||img.matches('.square-veil-image'))continue;images.add(img);if(!v5FallbackImages.has(img)&&img.ownerDocument.defaultView.getComputedStyle(img).visibility==='hidden'){v5FallbackImages.set(img,[img.style.getPropertyValue('visibility'),img.style.getPropertyPriority('visibility')]);img.style.setProperty('visibility','visible','important');}}}
 for(const [img,old] of v5FallbackImages)if(!images.has(img)){restoreV5Image(img,old);v5FallbackImages.delete(img);}
 for(const v of videos){const host=v.closest('[data-self-motion-overlay]')?.parentElement??v.closest('.artwork,.immersive-artwork,.mp-artwork-crossfade')??v;const shouldPause=(!miniHostVisible(host))&&!hiddenNativeMotion.has(v);if(shouldPause){if(!v.paused){v5Paused.add(v);v.pause();}}else if(v5Paused.delete(v)&&!hiddenNativeMotion.has(v)&&!v.error&&v.isConnected)v.play().catch(()=>{});}
 for(const v of v5Paused)if(!videos.has(v))v5Paused.delete(v);
}
function profileFor(dots){return dots.closest('.player-modal,.immersive-layer,[sfc-name="ImmersiveSingLyrics"],[sfc-name="ImmersiveSingAlong"],.immersive-artwork')?'immersive':'sidebar';}
function countdownConfig(){const old=readJSON5(COUNT_KEY,{});return {...COUNT_DEFAULTS,size:Math.max(8,Math.min(48,Number(old.size)||15)),gap:Math.max(0,Math.min(40,Number(old.gap??8)||0)),position:['right','left','above','below'].includes(old.position)?old.position:'right',color:'inherit',weight:'600',opacity:90,glow:0,fade:0,format:'seconds'};}



// Opt-in: local video artwork uses a still only on library album cards.
const localPosterCache=new Map(),localPosterJobs=new Map();
function libraryAlbumHost(host){const card=host?.closest?.(CARD_SELECTOR);return !!card&&!card.closest('.player-modal,.immersive-layer,.mp-artwork-crossfade')&&!!(card.closest('.albums-q-page,.albums-page,[sfc-name="LibraryAlbums"]')||card.matches('.mediaitem-card[item-type="library-albums"]'));}
function localLibrarySource(info,host){
 if(!settings.enabled||!v5.localMotionStaticLibrary||!info?.keys?.length||!libraryAlbumHost(host))return null;
 const registered=registryArtwork(info,600);
 if(registered?.motion)return {key:registered.motion,url:new URL(registered.motion,host.ownerDocument.location.href).href,poster:registered.poster};
 const record=matchFor(info);if(record?.blob instanceof Blob)return {key:'cached:'+recordIdentity(record),blob:record.blob};
 const direct=nativeAssetURL(directCardVideo(info));return direct?{key:direct,url:direct}:null;
}
function clearLocalPosterJobs(){for(const job of localPosterJobs.values()){job.cancel();}localPosterJobs.clear();}
function localLibraryPoster(info,host){
 const source=localLibrarySource(info,host);if(!source)return null;
 if(!v5.frame&&source.poster&&!(staticFailed.get(source.poster)>Date.now()))return source.poster;
 const cached=localPosterCache.get(source.key);if(cached?.poster)return cached.poster;
 if(cached?.retryAt>Date.now()||localPosterJobs.has(source.key)||localPosterJobs.size>=2||!inViewport(host))return null;
 let owned=null,job;try{const url=source.blob?(owned=URL.createObjectURL(source.blob)):source.url;job=makePoster(url,v5.frame||null);}catch{if(owned)URL.revokeObjectURL(owned);return null;}
 localPosterJobs.set(source.key,job);
 job.promise.then(result=>{if(localPosterJobs.get(source.key)!==job||!active||!v5.localMotionStaticLibrary)return;localPosterCache.set(source.key,{poster:result.poster});while(localPosterCache.size>64)localPosterCache.delete(localPosterCache.keys().next().value);}).catch(()=>{if(localPosterJobs.get(source.key)===job){localPosterCache.set(source.key,{retryAt:Date.now()+300000});while(localPosterCache.size>64)localPosterCache.delete(localPosterCache.keys().next().value);}}).finally(()=>{if(owned)URL.revokeObjectURL(owned);if(localPosterJobs.get(source.key)===job)localPosterJobs.delete(source.key);schedule();});return null;
}


// Integrated modules: same storage keys as the former standalone plugins.
const MERGE_EDM='local.custom-edm.enabled',MERGE_METEORA='local.meteora-artwork-fix.enabled',MERGE_VIEWPORT='local.viewport-menus.enabled';
const mergedErrors={};
const mergedEnabled=k=>{try{return localStorage.getItem(k)!=='false';}catch{return true;}};
const mergedSet=(k,v)=>localStorage.setItem(k,String(!!v));
const mergedEDM=(()=>{
const css = "[sfc-name=\"ImmersiveSingLyrics\"][data-custom-edm-plugin=\"active\"].lyricView.classic { filter: drop-shadow(0px 10px 20px rgb(0 0 0 / 30%)); }\n[sfc-name=\"ImmersiveSingLyrics\"][data-custom-edm-plugin=\"active\"].lyricView.classic .lyric_fade-enter-active { transition: opacity 0.5s var(--ease_smoothEase), transform 0.5s var(--ease_smoothEase), filter 0.2s var(--ease_smoothEase) !important; }\n[sfc-name=\"ImmersiveSingLyrics\"][data-custom-edm-plugin=\"active\"].lyricView.classic .lyric_fade-leave-active { transition: opacity 0.3s var(--ease_smoothEase), transform calc(var(--lyric-duration) / 3) var(--ease_smoothEase), filter 0.5s var(--ease_smoothEase) !important; }\n[sfc-name=\"ImmersiveSingLyrics\"][data-custom-edm-plugin=\"active\"].lyricView.classic .lyric_fade-enter-from { opacity: 0; transform: translateY(50%) perspective(500px) translateZ(-100px) translateX(calc(10% * var(--util-mod-2))) rotateX(20deg) !important; filter: blur(15px) brightness(1.5); }\n[sfc-name=\"ImmersiveSingLyrics\"][data-custom-edm-plugin=\"active\"].lyricView.classic .lyric_fade-leave-to { opacity: 0; transform: translateY(-30%) perspective(500px) translateZ(-300px) rotateX(-20deg) scale(0.8) !important; filter: blur(20px) brightness(0.5); }\n[sfc-name=\"ImmersiveSingLyrics\"][data-custom-edm-plugin=\"active\"].lyricView.classic .lyric-line.has-syllables { position: relative; --defaultColor: rgb(180 180 180 / 90%); --progressColor: rgb(255 255 255 / 100%); color: var(--defaultColor); }\n[sfc-name=\"ImmersiveSingLyrics\"][data-custom-edm-plugin=\"active\"].lyricView.classic .lyric-line.has-syllables::after { content: none !important; display: none !important; }\n[sfc-name=\"ImmersiveSingLyrics\"][data-custom-edm-plugin=\"active\"].lyricView.classic .lyric-line { animation: edm-breathe var(--lyric-duration) 1 var(--ease_smoothEase) forwards; }\n[sfc-name=\"ImmersiveSingLyrics\"][data-custom-edm-plugin=\"active\"].lyricView.classic .lyric-line-container[util-mod-2=\"true\"] .lyric-line { animation: edm-breathe2 var(--lyric-duration) 1 var(--ease_smoothEase) forwards; }\n@keyframes edm-breathe { 0% { transform: perspective(200px) skewY(-1deg) translateZ(-30px) scale(0.95); filter: hue-rotate(0deg); } 50% { transform: perspective(200px) skewY(0.5deg) translateZ(10px) scale(1.05); filter: hue-rotate(180deg); } 100% { transform: perspective(200px) skewY(0deg) translateZ(0px) scale(1); filter: hue-rotate(360deg); } }\n@keyframes edm-breathe2 { 0% { transform: perspective(200px) skewY(1deg) translateZ(-30px) scale(0.95); filter: hue-rotate(0deg); } 50% { transform: perspective(200px) skewY(-0.5deg) translateZ(10px) scale(1.05); filter: hue-rotate(-180deg); } 100% { transform: perspective(200px) skewY(0deg) translateZ(0px) scale(1); filter: hue-rotate(-360deg); } }";
const ID = 'local.custom-edm';
const KEY = ID + '.enabled';
const RECOVERY = ID + '.engineRecovery';
const ROOT = '[sfc-name="ImmersiveSingLyrics"].lyricView';
const STYLE = 'custom-edm-plugin-css';
const PANEL = '.sing-options-panel';
const styles = new Map();
let enabled = true, previous = null, scheduled = false, running = false;
let lastError = null, observer, timer, cfg;
const menu = [];
function read(k) { try { return localStorage.getItem(k); } catch { return null; } }
function write(k,v) { try { if(v===null) localStorage.removeItem(k); else localStorage.setItem(k,v); } catch {} }
function tree() { return cfg.getRef(); }
function documents() {
  const result = [document];
  // Same-origin embedded documents only. No external window inspection.
  for(const frame of document.querySelectorAll('iframe')) {
    try { if(frame.contentDocument?.body) result.push(frame.contentDocument); } catch {}
  }
  return result;
}
function save() { try { Promise.resolve(cfg.saveConfig()).catch(e=>console.warn('[Custom EDM] save',e)); } catch(e) { console.warn('[Custom EDM] save',e); } }
function repairLegacyStyle() {
  const conf = tree()?.components?.ImmersiveSingAlong;
  if(conf?.MotionStyle === 'custom-edm') { conf.MotionStyle='default'; save(); }
}
function restoreEngine() {
  if(previous===null) return;
  const lyrics = tree()?.lyrics;
  if(lyrics?.singEngine==='classic') lyrics.singEngine=previous;
  previous=null; write(RECOVERY,null);
}
function useClassic() {
  const lyrics=tree()?.lyrics;
  if(!lyrics || typeof lyrics.singEngine!=='string') return;
  if(previous===null && lyrics.singEngine!=='classic') {
    previous=lyrics.singEngine; write(RECOVERY,previous);
    lyrics.singEngine='classic';
  }
}
function addStyle(doc) {
  let node=styles.get(doc);
  if(!node || !node.isConnected) {
    node=doc.createElement('style'); node.id=STYLE; node.textContent=css.replaceAll("blur(15px)","blur(calc(15px * var(--sm51-edm-blur,1)))").replaceAll("blur(20px)","blur(calc(20px * var(--sm51-edm-blur,1)))").replaceAll("hue-rotate(180deg)","hue-rotate(calc(180deg * var(--sm51-edm-intensity,1)))").replaceAll("hue-rotate(-180deg)","hue-rotate(calc(-180deg * var(--sm51-edm-intensity,1)))").replaceAll("hue-rotate(360deg)","hue-rotate(calc(360deg * var(--sm51-edm-intensity,1)))").replaceAll("hue-rotate(-360deg)","hue-rotate(calc(-360deg * var(--sm51-edm-intensity,1)))").replaceAll("edm-breathe var(--lyric-duration)","edm-breathe calc(var(--lyric-duration) / var(--sm51-edm-speed,1))").replaceAll("edm-breathe2 var(--lyric-duration)","edm-breathe2 calc(var(--lyric-duration) / var(--sm51-edm-speed,1))")+`
[sfc-name="ImmersiveSingLyrics"][data-custom-edm-plugin="active"].lyricView.classic .lyric-line.has-syllables {text-shadow:0 0 var(--sm51-edm-glow,0px) currentColor;}`;
    (doc.head||doc.documentElement).append(node); styles.set(doc,node);
  }
  // Put the stylesheet after Cider's dynamically appended default transitions.
  // More-specific scoped selectors override those defaults without changing CSS values.
}
function clearRoot(root) {
  root.removeAttribute('data-custom-edm-plugin');
}
function panelButton(doc,panel) {
  let row=panel.querySelector('[data-custom-edm-control]');
  if(!row) {
    row=doc.createElement('div'); row.dataset.customEdmControl='1';
    row.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 24px;margin:6px 12px;border-top:1px solid rgba(255,255,255,.13)';
    const label=doc.createElement('div');
    const title=doc.createElement('div'); title.textContent='Custom EDM'; title.style.fontWeight='600';
    const note=doc.createElement('div'); note.textContent='Custom lyrics animation (plugin)'; note.style.cssText='font-size:12px;opacity:.65';
    label.append(title,note);
    const button=doc.createElement('button'); button.type='button';
    button.style.cssText='color:inherit;background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.15);border-radius:8px;padding:7px 14px;cursor:pointer';
    button.addEventListener('click',()=>setEnabled(!enabled));
    row.append(label,button); panel.append(row);
  }
  const button=row.querySelector('button'); const text=enabled?'On':'Off';
  if(button.textContent!==text) button.textContent=text;
  button.setAttribute('aria-pressed',String(enabled));
}
function sync() {
  if(!running) return;
  try {
    const docs=documents();
    const roots=docs.flatMap(d=>Array.from(d.querySelectorAll(ROOT)));
    if(enabled && roots.length) useClassic(); else restoreEngine();
    for(const doc of docs) {
      for(const panel of doc.querySelectorAll(PANEL)) panelButton(doc,panel);
      if(enabled && doc.querySelector(ROOT)) addStyle(doc);
      else { styles.get(doc)?.remove(); styles.delete(doc); }
      for(const root of doc.querySelectorAll(ROOT)) {
        if(enabled && root.classList.contains('classic')) {
          if(root.getAttribute('data-custom-edm-plugin')!=='active') root.setAttribute('data-custom-edm-plugin','active');
        } else if(root.hasAttribute('data-custom-edm-plugin')) clearRoot(root);
      }
    }
    lastError=null;
  } catch(e) { lastError=String(e); console.warn('[Custom EDM]',e); }
}
function schedule() { if(scheduled||!running) return; scheduled=true; queueMicrotask(()=>{ scheduled=false; sync(); }); }
function setEnabled(value) { enabled=!!value; write(KEY,String(enabled)); sync(); return status(); }
function status() {
  const doc=documents().find(d=>d.querySelector(ROOT))||document;
  const view=doc.querySelector(ROOT), line=view?.querySelector('.lyric-line.active')||view?.querySelector('.lyric-line');
  const cs=line?doc.defaultView.getComputedStyle(line):null;
  return {loaded:running,enabled,focusView:!!view,classicRenderer:!!view?.classList.contains('classic'),
    stylesheet:!!doc.getElementById(STYLE),engine:tree()?.lyrics?.singEngine,
    nativeMotionStyle:tree()?.components?.ImmersiveSingAlong?.MotionStyle,
    animation:cs?.animationName??null,duration:cs?.animationDuration??null,
    karaokeProgress:cs?.getPropertyValue('--lyric-duration-completion-rate')?.trim()||null,
    wordByWord:!!view?.querySelector('.lyric-word'),
    nativeWordCount:view?.querySelectorAll('.lyric-word').length??0,
    duplicateOverlay:line?doc.defaultView.getComputedStyle(line,'::after').content:null,
    error:lastError};
}
function stop() {
  running=false; observer?.disconnect(); clearInterval(timer); restoreEngine();
  for(const d of documents()) {
    for(const root of d.querySelectorAll(ROOT+'[data-custom-edm-plugin]')) clearRoot(root);
    for(const row of d.querySelectorAll('[data-custom-edm-control]')) row.remove();
  }
  for(const style of styles.values()) style.remove(); styles.clear();
  for(const remove of menu.splice(0)) remove();
  window.removeEventListener('pagehide',stop);
  delete window.CustomEDM;
}
const module = {
  name:'Custom EDM', identifier:ID, version:'1.0.1', author:'Local',
  description:'Custom immersive lyrics animation', pluginKitVersion:'4',
  setup() {
    if(window.CustomEDM?.stop) window.CustomEDM.stop();
    cfg=window.CiderApp?.config;
    if(typeof cfg?.getRef!=='function') throw new Error('Unsupported Cider config API');
    enabled=read(KEY)!=='false';
    // Recover the prior engine if a previous session stopped unexpectedly.
    const recover=read(RECOVERY);
    if(recover && tree()?.lyrics?.singEngine==='classic') tree().lyrics.singEngine=recover;
    write(RECOVERY,null); repairLegacyStyle();
    running=true;
    const api=window.__PLUGINSYS__?.Components;
    for(const name of ['ImmersiveMenu']) {
      const target=api?.[name]; if(!target?.addMenuItem) continue;
      const item={label:'Custom EDM – toggle',onClick:()=>setEnabled(!enabled)};
      const remove=target.addMenuItem(item);
      menu.push(typeof remove==='function'?remove:()=>target.removeMenuItem?.(item));
    }
    observer=new MutationObserver(schedule);
    observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class'],characterData:true});
    timer=setInterval(schedule,500);
    window.addEventListener('pagehide',stop,{once:true});
    window.CustomEDM={status,enable:()=>setEnabled(true),disable:()=>setEnabled(false),stop};
    sync(); console.info('[Custom EDM] Plugin loaded. Use CustomEDM.status() to verify.');
  }
};

return {setup:()=>module.setup(),stop,status,setEnabled};
})();
const mergedMeteora=(()=>{
/* Meteora Artwork Fix - local Cider plugin */
let stopped=false, runtimeStarted=false; const runtimeObservers=[], runtimeCleanup=[]; let hideStyle=null;
const trackObserver=fn=>{const o=new MutationObserver(fn);runtimeObservers.push(o);return o;};
const BASE = "https://is1-ssl.mzstatic.com/image/thumb/";
const OLD = "Music211/v4/fb/08/42/fb0842b6-da12-f856-2bc7-fe8029dc80c2/093624856634.jpg";
const NEW = "Video126/v4/c0/fb/8a/c0fb8ae5-df9f-303a-d5f6-509426bda11d/Joba261dc7b-4039-4c7f-9093-26960f0a4aad-143978922-PreviewImage_preview_image_nonvideo_sdr-Time1675288840199.png";
const NEW_URL = BASE + NEW + "/1000x1000bb.png";
// 3:4 version of the same artwork (motionDetailTall preview frame) for tall boxes like the taskbar miniplayer
const TALL = "Video116/v4/7a/ef/0e/7aef0e3a-7236-3f75-a64c-a61da5c52dd3/Job8099c899-4895-47d0-b145-3b531256018d-143978865-PreviewImage_preview_image_nonvideo_sdr-Time1675288771168.png";
const TALL_URL = BASE + TALL + "/1200x1600bb.png";
// for Windows (SMTC): exactly the same URL format Cider itself sends
//   Artwork:     .../600x600sr.png
//   HeroArtwork: .../840x1120SHT.AMTPPS01.jpeg?l=en-GB
const WIN_SQ_URL = BASE + NEW + "/600x600sr.png";
// whole square artwork letterboxed into 3:4 (mzstatic "bf" = fit + fill), nothing cropped
const WIN_TALL_URL = BASE + NEW + "/840x1120bf.jpeg?l=en-GB";
// Better 3:4 for the taskbar miniplayer: whole cover at the TOP, the rest filled with the cover's own
// bottom-edge color (#010201), so there is no bar at the top.
// The taskbar miniplayer only loads normal internet https links (data: and http://127.0.0.1 failed),
// so the composite is made by the free image proxy wsrv.nl straight from Apple's image:
//   fit=contain + a=top -> cover at the top, cbg -> fill color. Path ends ".jpeg" and query has
//   "l=en-GB" like every HeroArtwork URL that the miniplayer accepted.
// meteoraFixHero('proxy' | 'bf') switches it; 'bf' = Apple letterbox with black bars.
const HERO_MODE_KEY = "meteoraFixHero";
const heroMode = () => "bf";
const heroUrl = () => WIN_TALL_URL;
const TALL_RATIO = 1.15; // height / width above this -> use the tall version
const Bcol = { bgColor: "#010a09", textColor1: "#72d1ea", textColor2: "#13b7d4", textColor3: "#5ba9bd", textColor4: "#1094ab" };
const KEY = "meteoraFixRefs";
const LIMIT = 30;

/* ---------- shared state ---------- */
let debug = false;
let refA = null, blobB = null, blobTall = null, extra = [];
let playerBad = false;      // decided from the player artwork in the DOM
let sessionBad = null;      // decided from mediaSession (null = Cider does not use it)
const mine = new Set(), seen = new Map();

const log = (...a) => console.log("[meteora-fix]", ...a);
const fixStr = s => s.split(OLD).join(NEW);
const hasOld = s => typeof s === "string" && s.includes(OLD);

try { extra = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { extra = []; }
const saveExtra = () => { try { localStorage.setItem(KEY, JSON.stringify(extra)); } catch (e) {} };

const fp = async src => {
  const i = new Image(); i.src = src; await i.decode();
  const c = document.createElement("canvas"); c.width = c.height = 16;
  const x = c.getContext("2d"); x.drawImage(i, 0, 0, 16, 16);
  const d = x.getImageData(0, 0, 16, 16).data, v = [];
  for (let k = 0; k < d.length; k += 4) v.push((d[k] + d[k + 1] + d[k + 2]) / 3);
  return v;
};
const dist = (v, r) => v.reduce((a, x, k) => a + Math.abs(x - r[k]), 0) / v.length;
const minDist = v => Math.min(dist(v, refA), ...extra.map(r => dist(v, r)));
const distOf = async s => {
  let d = seen.get(s);
  if (d === undefined) {
    if (!refA) return 999;
    try { d = minDist(await fp(s)); } catch (e) { d = 999; }
    seen.set(s, d);
  }
  return d;
};
const isBad = async s => (await distOf(s)) < LIMIT;
const isTall = el => { try { const r = el.getBoundingClientRect(); return r.width > 0 && r.height / r.width > TALL_RATIO; } catch (e) { return false; } };
const freshBlob = el => { const u = URL.createObjectURL(blobTall && el && isTall(el) ? blobTall : blobB); mine.add(u); return u; };

/* ---------- 1) host hooks: run immediately, before Cider sends now-playing data ----------
   Windows media flyout / Fluent Flyout / taskbar get artwork from the native side of Cider.
   Two possible routes from the web part: navigator.mediaSession and chrome.webview.postMessage. */

const patchArtworkList = list => (list || []).map(a => ({ ...a, src: hasOld(a.src) ? fixStr(a.src) : a.src }));

function hookMediaSession() {
  if (!("mediaSession" in navigator) || typeof MediaMetadata === "undefined") return;
  const Orig = MediaMetadata;
  try {
    window.MediaMetadata = class extends Orig {
      constructor(init) {
        if (init && Array.isArray(init.artwork) && init.artwork.some(a => hasOld(a.src))) {
          init = { ...init, artwork: patchArtworkList(init.artwork) };
          if (debug) log("MediaMetadata patched");
        }
        super(init);
      }
    };
  } catch (e) {}
  const wrappedMetadata=window.MediaMetadata;runtimeCleanup.push(()=>{if(window.MediaMetadata===wrappedMetadata)window.MediaMetadata=Orig;});

  const desc = Object.getOwnPropertyDescriptor(MediaSession.prototype, "metadata");
  if (!desc || !desc.set) return;
  Object.defineProperty(MediaSession.prototype, "metadata", {
    configurable: true, enumerable: desc.enumerable,
    get() { return desc.get.call(this); },
    set(m) {
      const self = this;
      if (m && m.artwork && m.artwork.length) {
        const srcs = m.artwork.map(a => a.src);
        if (srcs.some(hasOld)) {
          m = new Orig({ title: m.title, artist: m.artist, album: m.album, artwork: patchArtworkList(m.artwork) });
          sessionBad = true; syncColors();
          if (debug) log("mediaSession artwork patched (url)");
        } else {
          sessionBad = false;
          const blobSrc = srcs.find(s => typeof s === "string" && s.startsWith("blob:") && !mine.has(s));
          if (blobSrc) {
            const meta = m;
            isBad(blobSrc).then(bad => {
              if (stopped || !bad || desc.get.call(self) !== meta) return;
              sessionBad = true; syncColors();
              desc.set.call(self, new Orig({ title: meta.title, artist: meta.artist, album: meta.album,
                artwork: [{ src: WIN_SQ_URL, sizes: "600x600", type: "image/png" }] }));
              if (debug) log("mediaSession artwork patched (blob)");
            });
          }
          syncColors();
        }
      }
      desc.set.call(this, m);
    },
  });
  const wrappedDesc=Object.getOwnPropertyDescriptor(MediaSession.prototype,"metadata");runtimeCleanup.push(()=>{if(Object.getOwnPropertyDescriptor(MediaSession.prototype,"metadata")?.set===wrappedDesc?.set)Object.defineProperty(MediaSession.prototype,"metadata",desc);});
}

// Cider sends now-playing to Windows as
// {"t":"ps.nowPlaying","v":"{\"Title\":..,\"Artwork\":\"<square>\",\"HeroArtwork\":\"<tall 840x1120 SHT>\",..}"}
// Artwork     -> square  (Fluent Flyout / Windows media flyout)
// HeroArtwork -> 3:4     (taskbar miniplayer)
const HERO_KEY = /hero|tall/i;
const ART_KEY = /art|image|thumb|cover/i;
const replaceArtFields = obj => {
  let n = 0;
  for (const k of Object.keys(obj)) {
    const v = obj[k];
    if (typeof v === "string" && (/^https?:\/\//.test(v) || v.startsWith("data:image"))) {
      if (HERO_KEY.test(k)) { const h = heroUrl(); if (v !== h) { obj[k] = h; n++; } }
      else if (ART_KEY.test(k) && !v.includes(NEW) && !v.includes(TALL)) { obj[k] = WIN_SQ_URL; n++; }
    } else if (v && typeof v === "object") n += replaceArtFields(v);
  }
  return n;
};

function patchNowPlaying(obj) {
  // obj = parsed outer message; returns true if changed
  if (!obj || obj.t !== "ps.nowPlaying") return false;
  const raw = typeof obj.v === "string" ? obj.v : JSON.stringify(obj.v || {});
  // the message itself contains the bad mzstatic path -> sure; otherwise only if the player shows the bad art AND it is Meteora
  const bad = hasOld(raw) || ((playerBad || sessionBad === true) && /meteora/i.test(raw));
  if (!bad) return false;
  let inner;
  try { inner = JSON.parse(raw); } catch (e) { return false; }
  const n = replaceArtFields(inner);                 // first by field (hero -> tall, artwork -> square)
  inner = JSON.parse(fixStr(JSON.stringify(inner))); // then any leftover bad path
  obj.v = typeof obj.v === "string" ? JSON.stringify(inner) : inner;
  if (debug) log("nowPlaying artwork for Windows replaced (" + n + " field(s))");
  return true;
}

function hookWebViewHost() {
  const wv = window.chrome && window.chrome.webview;
  if (!wv) return;
  const patchMsg = msg => {
    try {
      const isStr = typeof msg === "string";
      const s = isStr ? msg : (msg && typeof msg === "object" ? JSON.stringify(msg) : null);
      if (s === null) return msg;
      if (debug && /artwork|mzstatic/i.test(s)) log("host msg:", s.slice(0, 1500));
      let obj = null;
      try { obj = JSON.parse(s); } catch (e) {}
      if (obj && typeof obj === "object" && patchNowPlaying(obj)) return isStr ? JSON.stringify(obj) : obj;
      if (hasOld(s)) { if (debug) log("host msg patched"); return isStr ? fixStr(s) : JSON.parse(fixStr(s)); }
    } catch (e) {}
    return msg;
  };
  for (const fn of ["postMessage", "postMessageWithAdditionalObjects"]) {
    const orig = wv[fn];
    if (typeof orig !== "function") continue;
    const wrapped = function (msg, ...rest) { return orig.call(this, patchMsg(msg), ...rest); };
    try { wv[fn] = wrapped; } catch (e) {}
    if (wv[fn] !== wrapped) { try { Object.defineProperty(wv, fn, { value: wrapped, configurable: true, writable: true }); } catch (e) {} }
    runtimeCleanup.push(()=>{if(wv[fn]===wrapped){try{wv[fn]=orig;}catch{}if(wv[fn]===wrapped)try{Object.defineProperty(wv,fn,{value:orig,configurable:true,writable:true});}catch{}}});
  }
}

/* ---------- 2) colors for plugins (Adaptive Colors reads --nowPlaying-*) ---------- */
function syncColors() {
  const bad = sessionBad === null ? playerBad : (sessionBad || playerBad);
  if (!bad) return;
  document.querySelectorAll('[style*="--nowPlaying-bgColor"]').forEach(el => {
    for (const k in Bcol) {
      if (el.style.getPropertyValue("--nowPlaying-" + k).trim().toLowerCase() !== Bcol[k])
        el.style.setProperty("--nowPlaying-" + k, Bcol[k]);
    }
  });
}

/* ---------- 3) DOM: <img>, srcset and inline style url(...) (miniplayer etc.) ---------- */
const URL_RE = /url\((['"]?)(.*?)\1\)/g;

async function checkImg(img) {
  if(stopped||img.matches("[data-self-static-artwork]")||img.closest("[data-self-motion-overlay]"))return;
  const s = img.src;
  if (!s.startsWith("blob:")) return;
  if (img.dataset.mfx === s) return;
  const inPlayer = !!img.closest(".player-artwork, [class*='mini'] [class*='artwork'], [class*='artwork'][class*='mini']");
  if (mine.has(s)) { img.dataset.mfx = s; if (inPlayer) { playerBad = true; syncColors(); } return; }
  const bad = await isBad(s);
  if (stopped || img.src !== s) return;
  if (inPlayer) { playerBad = bad; syncColors(); }
  if (bad) { const u = freshBlob(img); img.dataset.mfx = u; img.src = u; }
  else img.dataset.mfx = s;
}

// plain http(s) artwork urls (src, srcset, inline style) -> swap synchronously, before paint
function quickFix(el) {
  for (const a of ["src", "srcset", "style"]) {
    const v = el.getAttribute(a);
    if (hasOld(v)) el.setAttribute(a, fixStr(v));
  }
}
function quickScan(root) {
  if (root.nodeType !== 1) return;
  quickFix(root);
  root.querySelectorAll("img, source, [style]").forEach(quickFix);
}

function handleImg(img) {
  quickFix(img);
  if (img.dataset.mfx && img.dataset.mfx !== img.src) delete img.dataset.mfx;
  checkImg(img);
}

// blob: urls inside inline style (background-image, custom properties)
async function checkStyle(el, retry = true) {
  const st = el.getAttribute("style");
  if (!st || !st.includes("blob:")) return;
  const blobs = [...st.matchAll(URL_RE)].map(m => m[2]).filter(u => u.startsWith("blob:") && !mine.has(u));
  if (!blobs.length) return;
  let out = st, changed = false;
  for (const u of blobs) { if (await isBad(u)) { out = out.split(u).join(freshBlob(el)); changed = true; } }
  if (stopped || !changed) return;
  if (el.getAttribute("style") === st) el.setAttribute("style", out);
  else if (retry) checkStyle(el, false);
}

function scan(root) {
  if (root.nodeType !== 1) return;
  quickScan(root);
  if (root.tagName === "IMG") handleImg(root);
  else root.querySelectorAll("img").forEach(handleImg);
  if (root.hasAttribute("style")) checkStyle(root);
  root.querySelectorAll("[style]").forEach(el => checkStyle(el));
}

/* ---------- start ---------- */
async function start() {
  if (stopped || runtimeStarted || window.__meteoraFix) return;
  runtimeStarted=true;
  window.__meteoraFix = true;

  // hide every blob <img> until checked -> the wrong one never paints
  const style = hideStyle = document.createElement("style");
  style.textContent = 'img[src^="blob:"]:not([data-mfx]):not(.square-artwork img):not([data-self-static-artwork]):not([data-self-motion-overlay] img){visibility:hidden !important}';
  (document.head || document.documentElement).appendChild(style);

  trackObserver(syncColors).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["style"] });

  // url-based swaps work right away, no download needed
  trackObserver(recs => {
    for (const r of recs) {
      if (r.type === "attributes") quickFix(r.target);
      else for (const n of r.addedNodes) quickScan(n);
    }
  }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["src", "srcset", "style"] });
  quickScan(document.body);

  const getBlob = async u => { const r = await fetch(u); if (!r.ok) throw r.status; return r.blob(); };
  for (let tries = 0; !stopped; tries++) {
    try {
      const a = URL.createObjectURL(await getBlob(BASE + OLD + "/64x64bb.jpg"));
      refA = await fp(a); URL.revokeObjectURL(a);
      blobB = await getBlob(NEW_URL);
      try { blobTall = await getBlob(TALL_URL); } catch (e) { blobTall = null; console.warn("[meteora-fix] tall artwork not loaded, using square", e); }
      break;
    } catch (e) {
      if (tries >= 10) { style.remove(); console.warn("[meteora-fix] download failed, image swap disabled", e); return; }
      await new Promise(r => setTimeout(r, 3000));
    }
  }

  if(stopped)return;
  trackObserver(recs => {
    for (const r of recs) {
      if (r.type === "attributes") {
        if (r.target.tagName === "IMG") handleImg(r.target);
        else if (r.attributeName === "style") checkStyle(r.target);
        continue;
      }
      for (const n of r.addedNodes) scan(n);
    }
  }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["src", "srcset", "style"] });

  const recheckAll = () => {
    seen.clear();
    document.querySelectorAll('img[src^="blob:"]').forEach(img => { if (!mine.has(img.src)) delete img.dataset.mfx; checkImg(img); });
    document.querySelectorAll("[style]").forEach(el => checkStyle(el));
  };

  // Alt+Shift+click on any artwork = mark it as wrong (kept across restarts)
  const learnClick=async e => {
    if (!(e.altKey && e.shiftKey)) return;
    const q = "img[src^='blob:']";
    const tg = e.target;
    const img = tg.tagName === "IMG" ? tg : (tg.querySelector?.(q) || tg.parentElement?.querySelector?.(q));
    if (!img || !img.src.startsWith("blob:") || mine.has(img.src)) return;
    e.preventDefault(); e.stopPropagation();
    try { extra.push(await fp(img.src)); saveExtra(); recheckAll(); log("new reference saved (" + extra.length + ")"); }
    catch (err) { console.warn("[meteora-fix] could not read image", err); }
  };
  document.addEventListener("click",learnClick,true);runtimeCleanup.push(()=>document.removeEventListener("click",learnClick,true));

  // Console helpers
  window.meteoraFixReset = () => { extra = []; saveExtra(); log("learned references cleared, restart Cider"); };

  scan(document.body);
  log("running, learned refs: " + extra.length + ", hero: " + heroMode() + ", mediaSession: " + ("mediaSession" in navigator) + ", webview host: " + !!(window.chrome && window.chrome.webview));
}

function boot() {
  stopped=false;
  if (window.__meteoraHooks !== true) {
    window.__meteoraHooks = true;
    window.meteoraFixDebug = (on = true) => { debug = !!on; log("debug " + (debug ? "on" : "off")); };
    window.meteoraFixHero = mode => {
      if (mode !== "proxy" && mode !== "bf") { log("use meteoraFixHero('proxy') or meteoraFixHero('bf'), now: " + heroMode()); return; }
      try { localStorage.setItem(HERO_MODE_KEY, mode); } catch (e) {}
      log("taskbar miniplayer artwork: " + mode + " (switch song to apply)");
    };
    try { hookMediaSession(); } catch (e) { console.warn("[meteora-fix] mediaSession hook failed", e); }
    try { hookWebViewHost(); } catch (e) { console.warn("[meteora-fix] webview hook failed", e); }
  }
  if (document.body) start();
  else {document.addEventListener("DOMContentLoaded", start,{once:true});runtimeCleanup.push(()=>document.removeEventListener("DOMContentLoaded",start));}
}


const meta = {
  name: "Meteora Artwork Fix",
  identifier: "local.meteora-artwork-fix",
  description: "Replaces the wrong Meteora (20th Anniversary Edition) artwork everywhere, incl. miniplayer and Windows media flyout.",
  version: "1.8.0",
  author: "Maty",
  repo: "https://github.com/",
  ce_prefix: "mtrfix4k8q2x7m1z9c3r5t6w",
  pluginKitVersion: "4.0.0",
  setup() {
    boot();
    log("setup called");
  },
};

const plugin = { ...meta, plugin: meta };



function stop(){stopped=true;runtimeStarted=false;for(const o of runtimeObservers.splice(0))o.disconnect();for(const fn of runtimeCleanup.splice(0).reverse())try{fn();}catch{}hideStyle?.remove();hideStyle=null;window.__miniArtworkSwitch?.stop();delete window.__miniArtworkSwitch;delete window.__meteoraFix;delete window.__meteoraHooks;delete window.meteoraFixDebug;delete window.meteoraFixHero;delete window.meteoraFixReset;}
function startModule(){boot();;(()=>{window.__miniArtworkSwitch?.stop();function sync(){let s=document.getElementById("cider-mini-toggle-off");if(document.querySelector(".square-artwork")&&localStorage.getItem("cider.miniArtworkFix")==="false"){if(!s){s=document.createElement("style");s.id="cider-mini-toggle-off";s.textContent=".square-artwork img[src^=\"blob:\"]:not([data-mfx]):not([data-self-static-artwork]):not([data-self-motion-overlay] img){visibility:hidden!important}";document.head.appendChild(s);}}else{s?.remove();}}const timer=setInterval(sync,500);window.addEventListener("storage",sync);window.__miniArtworkSwitch={stop(){clearInterval(timer);window.removeEventListener("storage",sync);document.getElementById("cider-mini-toggle-off")?.remove();}};sync();})();}
return {start:startModule,stop,status:()=>({running:runtimeStarted,hero:heroMode(),learnedReferences:extra.length,referenceReady:!!refA}),hero:mode=>window.meteoraFixHero?.(mode),reset:()=>window.meteoraFixReset?.()};
})();
let mergedMeteoraStarted=false,mergedViewportStarted=false,viewportPrevious=null;
function mergedTry(name,fn){try{const r=fn();delete mergedErrors[name];return r;}catch(e){mergedErrors[name]=String(e?.message||e);console.warn(PREFIX,name,e);}}
function mergedEarly(){if(typeof window==='undefined'||typeof document==='undefined')return;
 if(mergedEnabled(MERGE_METEORA)&&!mergedMeteoraStarted)mergedTry('meteora',()=>{mergedMeteora.start();mergedMeteoraStarted=true;});
 if(!mergedViewportStarted)mergedTry('viewport',()=>{viewportPrevious=sessionStorage.getItem('viewport-ctx-menus');if(mergedEnabled(MERGE_VIEWPORT)){sessionStorage.setItem('viewport-ctx-menus','true');mergedViewportStarted=true;}else if(viewportPrevious==='true'){sessionStorage.removeItem('viewport-ctx-menus');}});
}
function mergedSetup(){mergedEarly();mergedTry('edm',()=>mergedEDM.setup());}
function mergedTeardown(){mergedTry('edm',()=>mergedEDM.stop());if(mergedMeteoraStarted)mergedTry('meteora',()=>mergedMeteora.stop());mergedMeteoraStarted=false;if(mergedViewportStarted)mergedTry('viewport',()=>{if(viewportPrevious===null)sessionStorage.removeItem('viewport-ctx-menus');else sessionStorage.setItem('viewport-ctx-menus',viewportPrevious);});mergedViewportStarted=false;}



function mergedSubgroup(parent,title,description){const box=document.createElement('div');box.className='sm5-subgroup';const h=document.createElement('h3');h.textContent=title;const p=document.createElement('p');box.append(h);if(description){p.textContent=description;box.append(p);}parent.append(box);return box;}
function mergedRestartNote(parent){let p=parent.querySelector('.sm5-restart');if(!p){p=document.createElement('p');p.className='sm5-restart';p.setAttribute('role','status');parent.append(p);}p.textContent='Saved — restart Cider to apply.';}
function enhanceMergedSettings(root,groups,head,intro){
 head.textContent='Immersive Self-Uploaded Artwork';intro.textContent='Motion artwork, lyrics, player and interface — unified settings.';
 const header=document.createElement('div');header.className='sm5-header';const version=document.createElement('span');version.className='sm5-version';version.textContent='5.6.1';const label=document.createElement('div');label.append(head,intro);header.append(label,version);root.prepend(header);
 const toolbar=document.createElement('div');toolbar.className='sm5-toolbar';const search=document.createElement('input');search.type='search';search.placeholder='Find a setting…';search.setAttribute('aria-label','Search plugin settings');const all=document.createElement('button');all.type='button';all.textContent='Expand all';const collapse=document.createElement('button');collapse.type='button';collapse.textContent='Collapse all';toolbar.append(search,all,collapse);header.after(toolbar);
 const uiKey=DB+'.settingsSections';const prefs=readJSON5(uiKey,{});const descriptions={'Artwork':'Sources, local covers & animation display','Lyrics':'Countdown, Custom EDM & provider fixes','Library fixes':'Ghost albums, alignment & song text','Interface':'Mini Player, AAC badge, Meteora & web menus','Backup & settings':'Manual backup and settings export'};
 const sections=Object.entries(groups).map(([name,body])=>{const d=body.parentElement,summary=d.querySelector('summary');const nameEl=document.createElement('span');nameEl.textContent=name;const desc=document.createElement('small');desc.textContent=descriptions[name]||'';const chevron=document.createElement('span');chevron.className='sm5-chevron';chevron.textContent='›';summary.replaceChildren(nameEl,desc,chevron);if(typeof prefs[name]==='boolean')d.open=prefs[name];d.addEventListener('toggle',()=>{if(!search.value.trim()){prefs[name]=d.open;try{localStorage.setItem(uiKey,JSON.stringify(prefs));}catch{}}});return {name,body,d};});
 all.onclick=()=>sections.forEach(({d})=>d.open=true);collapse.onclick=()=>sections.forEach(({d})=>d.open=false);
 const empty=document.createElement('p');empty.className='sm5-empty';empty.textContent='No matching settings.';empty.hidden=true;root.append(empty);let savedOpen=null;search.oninput=()=>{const q=search.value.trim().toLowerCase();if(q&&!savedOpen)savedOpen=sections.map(x=>x.d.open);root.classList.toggle('sm5-searching',!!q);const terms=q.split(/\s+/u).filter(Boolean);let matches=0;for(const [i,{name,body,d}] of sections.entries()){const text=(name+' '+body.textContent).toLowerCase();const match=terms.every(term=>text.includes(term));d.hidden=!match;if(match){matches++;if(q)d.open=true;else if(savedOpen)d.open=savedOpen[i];}}if(!q)savedOpen=null;empty.hidden=matches!==0;};
 const css=document.createElement('style');css.textContent=`
.sm5-settings{--sm-border:color-mix(in srgb,currentColor 15%,transparent);--sm-soft:color-mix(in srgb,currentColor 5%,transparent);--sm-accent:var(--q-primary,#d9c79e);font-size:13px;line-height:1.45;min-width:0;}
.sm5-settings *{box-sizing:border-box}.sm5-header{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;margin:0 0 20px}.sm5-header h2{font-size:23px!important;line-height:1.2;margin:0 0 7px!important;font-weight:650;letter-spacing:-.5px}.sm5-header p{opacity:.65;margin:0;font-size:12px}.sm5-version{font-size:11px;font-weight:600;border:1px solid var(--sm-border);background:var(--sm-soft);border-radius:20px;padding:5px 9px;white-space:nowrap}.sm5-toolbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 15px}.sm5-toolbar input{flex:1;min-width:140px}.sm5-settings button{font:inherit!important;color:inherit!important;background:var(--sm-soft)!important;border:1px solid var(--sm-border)!important;border-radius:8px!important;padding:8px 12px!important;margin:4px 5px 4px 0!important;cursor:pointer;min-height:34px;white-space:normal;transition:background .15s}.sm5-settings button:hover{background:color-mix(in srgb,currentColor 12%,transparent)!important}.sm5-toolbar button{margin:0!important}.sm5-settings button:disabled{opacity:.5;cursor:default}.sm5-settings :is(button,input,select,summary):focus-visible{outline:2px solid var(--sm-accent);outline-offset:2px}.sm5-settings .sm5-section{border:1px solid var(--sm-border);border-radius:12px;margin:0 0 10px;overflow:hidden;background:var(--sm-soft)}.sm5-settings .sm5-section[hidden],.sm5-settings [hidden]{display:none!important}.sm5-settings .sm5-section>summary{list-style:none;display:grid;grid-template-columns:1fr auto;gap:2px 12px;align-items:center;cursor:pointer;background:transparent;padding:15px 16px;font-weight:650;font-size:14px}.sm5-settings summary::-webkit-details-marker{display:none}.sm5-settings summary small{grid-row:2;grid-column:1;opacity:.62;font-size:11px;font-weight:400}.sm5-chevron{grid-column:2;grid-row:1/3;font-size:24px;line-height:1;opacity:.65;transition:transform .15s}.sm5-section[open] .sm5-chevron{transform:rotate(90deg)}.sm5-settings .sm5-body{border-top:1px solid var(--sm-border);padding:5px 16px 15px;min-width:0}.sm5-settings .sm5-body>p,.sm5-subgroup>p{font-size:12px;opacity:.72;margin:8px 0}.sm5-settings .sm5-body label:has(>input[type=checkbox]){display:flex!important;flex-direction:row-reverse;justify-content:space-between;align-items:center;gap:16px!important;padding:12px 0!important;margin:0!important;min-height:44px;border-bottom:1px solid var(--sm-border)!important;font-size:13px;cursor:pointer}.sm5-settings input[type=checkbox]{appearance:none!important;display:inline-block!important;position:relative!important;flex:0 0 35px;width:35px!important;height:20px!important;min-width:35px;margin:0!important;border-radius:12px!important;border:1px solid #8886!important;background:#8885!important;cursor:pointer;vertical-align:middle}.sm5-settings input[type=checkbox]::before{content:'';position:absolute;left:2px;top:2px;width:14px;height:14px;border-radius:50%;background:#f8f8f8;box-shadow:0 1px 3px #0004;transition:transform .15s}.sm5-settings input[type=checkbox]:checked{background:var(--sm-accent)!important;border-color:transparent!important}.sm5-settings input[type=checkbox]:checked::before{transform:translateX(15px)}.sm5-settings .sm5-field{display:grid!important;grid-template-columns:minmax(125px,1fr) minmax(100px,1fr);gap:14px;padding:10px 0!important;margin:0!important;border-bottom:1px solid var(--sm-border);align-items:center;min-width:0}.sm5-settings :is(select,input[type=search],input[type=number],.sm5-field input[type=text]){font:inherit!important;color:inherit!important;background:color-mix(in srgb,currentColor 7%,transparent)!important;border:1px solid var(--sm-border)!important;border-radius:7px!important;padding:8px 10px!important;min-height:34px;max-width:100%;width:100%;color-scheme:light dark}.sm5-settings select option{color:CanvasText!important;background:Canvas!important}.sm5-settings input[type=range]{accent-color:var(--sm-accent);margin:0!important;width:100%!important}.sm5-settings input[type=color]{width:46px!important;height:28px!important;padding:2px!important;border:1px solid var(--sm-border);border-radius:6px;justify-self:end;cursor:pointer}.sm5-settings .sm5-preview{background:radial-gradient(ellipse at 20% 20%,#97664d,#45271f 65%,#201919);min-height:116px;border:1px solid #ffffff16;border-radius:12px}.sm5-subgroup{border:1px solid var(--sm-border);border-radius:10px;padding:12px;margin:14px 0 4px;background:var(--sm-soft)}.sm5-subgroup h3{font-size:14px;margin:0 0 5px;font-weight:650}.sm5-settings .sm5-restart{opacity:1;color:inherit;border-left:2px solid var(--sm-accent);padding-left:8px}.sm5-settings pre{background:var(--sm-soft);border-radius:8px;padding:10px;font:11px/1.5 monospace;max-height:350px;overflow:auto}.sm5-settings pre:empty{display:none}.self-motion-dialog>.sm5-close{display:block;margin:12px 16px 0 auto!important}.sm5-empty{padding:16px;text-align:center;opacity:.65}@media(max-width:450px){.sm5-settings{padding:12px!important}.sm5-settings .sm5-body{padding:4px 10px 12px}.sm5-settings .sm5-field{grid-template-columns:1fr;gap:6px}.sm5-header h2{font-size:18px!important}.sm5-toolbar input{flex-basis:100%}}
`;root.append(css);
}

// Preserve early host hooks, as in the original standalone modules.
mergedEarly();


// 5.1: optional artwork, lyrics and recovery tools. No playback rate or transition changes.
function v51MusicPaused(){return false;}

function v51Download(blob,name){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
const v51Keys=["sm56.auto","sm56.tie","sm56.retry","sm56.desktop",SM552_DESKTOP_KEY,GHOST_KEY,'cider.miniArtworkFix','cider.lyricsCountdown',COUNT_KEY,V5_KEY,DB+'.settings',MERGE_EDM,MERGE_METEORA,MERGE_VIEWPORT,'meteoraFixRefs',DB+'.settingsSections',DB+'.boldLibrary'];
function v51Snapshot(){return Object.fromEntries(v51Keys.map(k=>[k,localStorage.getItem(k)]));}
function v51Restore(values,validateOnly=false){if(!values||typeof values!=='object')throw Error('Invalid settings');for(const k of v51Keys){if(!Object.hasOwn(values,k))continue;const v=values[k];if(v!==null&&(typeof v!=='string'||v.length>2e6))throw Error('Invalid setting: '+k);if(v!==null&&[COUNT_KEY,V5_KEY,DB+'.settings',DB+'.settingsSections','meteoraFixRefs'].includes(k))JSON.parse(v);}if(validateOnly)return;for(const k of v51Keys)if(Object.hasOwn(values,k)){const v=values[k];v===null?localStorage.removeItem(k):localStorage.setItem(k,v);}}
function v51Unique(rows){return [...new Map(rows.filter(r=>r.blob instanceof Blob).map(r=>[recordIdentity(r),r])).values()];}
async function v51Backup(){const rows=v51Unique(await all());const encoder=new TextEncoder(),parts=[],metadata=[];let total=0;for(const r of rows){const {blob,...rest}=r;metadata.push({...rest,bytes:blob.size,mime:blob.type});parts.push(blob);total+=blob.size;}const manifest=encoder.encode(JSON.stringify({version:1,values:v51Snapshot(),records:metadata}));const size=new Uint8Array(4);new DataView(size.buffer).setUint32(0,manifest.length,true);v51Download(new Blob(['CIDER51\n',size,manifest,...parts],{type:'application/octet-stream'}),'cider-plugin-5.5.0-backup.ciderbackup');return {records:rows.length,bytes:total};}
async function v51ImportBackup(file){if(!file||file.size<12)throw Error('Invalid file');const h=await file.slice(0,12).arrayBuffer();if(new TextDecoder().decode(h.slice(0,8))!=='CIDER51\n')throw Error('Invalid backup signature');const len=new DataView(h).getUint32(8,true);if(len<2||len>16e6||12+len>file.size)throw Error('Invalid manifest');const j=JSON.parse(await file.slice(12,12+len).text());if(j.version!==1||!Array.isArray(j.records)||j.records.length>10000)throw Error('Invalid records');let pos=12+len;const pending=[];for(const r of j.records){if(!Array.isArray(r.keys)||!r.keys.length||!r.keys.every(k=>typeof k==='string'&&k.length<1000&&/^(id:|name:|lpu:)/.test(k))||typeof r.album!=='string'||typeof r.artist!=='string'||!Number.isSafeInteger(r.bytes)||r.bytes<1||pos+r.bytes>file.size)throw Error('Invalid record');const {bytes,mime,...rest}=r;pending.push({...rest,blob:file.slice(pos,pos+bytes,typeof mime==='string'?mime:'video/mp4')});pos+=bytes;}if(pos!==file.size)throw Error('Unexpected trailing data');v51Restore(j.values,true);if(!confirm('Restore plugin settings and merge cached artwork? Existing records with the same keys will be replaced.'))return;await transact('readwrite',st=>{for(const r of pending)for(const k of r.keys)st.put(r,k);});v51Restore(j.values);alert('Restored. Restart Cider.');}



// 5.2 additions: scoped, reversible changes; no modification of the host bundle.
const v52Styles=new Map();let lyricRecoveryAt=0,v52Last=0,v52Error='',v52Click=null,v52Provider=null,v52MenuState='Open the native lyrics menu once to identify its trigger.',v52Observer=null,v52ProviderFrame=0;
function v52NativeMenuProbe(){const pane=document.querySelector('.lyrics-platter-panel__surface');if(pane&&v52Click&&performance.now()-v52Click.at<1500&&v52Click.el.isConnected&&!pane.contains(v52Click.el)){v52Provider=v52Click.el;v52Click=null;}const el=v52Provider;if(!el){return;}if(!el.isConnected){v52MenuState='Native trigger unmounted by Cider. A host-renderer change is required.';return;}const cs=getComputedStyle(el);v52MenuState=cs.display==='none'||cs.visibility==='hidden'||el.hidden?'Native trigger mounted but hidden.':el.disabled||el.getAttribute('aria-disabled')==='true'?'Native trigger disabled by Cider.':'Native trigger mounted.';if(el.parentElement&&visible(el.parentElement)&&!el.disabled&&el.getAttribute('aria-disabled')!=='true'&&el.getAttribute('aria-haspopup')&&!el.hidden){el.classList.toggle('sm52-native-lyrics-trigger',cs.display==='none'||cs.visibility==='hidden'||el.classList.contains('sm52-native-lyrics-trigger'));}else el.classList.remove('sm52-native-lyrics-trigger');}
function v52ClickCapture(e){const el=e.target?.closest?.('button,[role="button"]');if(el&&!document.querySelector('.lyrics-platter-panel__surface')&&!el.closest('.sm5-settings')&&(/^(Apple Music|Community|Musixmatch|LRCLIB|Genius|Spotify|NetEase|Local|No lyrics|Lyrics)(?:\s|$)/i.test(el.textContent.trim())||el.getAttribute('aria-haspopup')==='menu'))v52Click={el,at:performance.now()};}
function v52Start(){const css=document.createElement('style');css.textContent='.sm52-native-lyrics-trigger{display:inline-flex!important;visibility:visible!important}';(document.head||document.documentElement).append(css);v52Styles.set(document,css);document.addEventListener('click',v52ClickCapture,true);if(document.body){v52Observer=new MutationObserver(records=>{if(v52Provider||v52Click){if(v52ProviderFrame)return;v52ProviderFrame=requestAnimationFrame(()=>{v52ProviderFrame=0;try{v52NativeMenuProbe();}catch(e){v52Error=String(e);}});}});v52Observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class','disabled','aria-disabled']});}}
function v52Stop(){v52Observer?.disconnect();v52Observer=null;cancelAnimationFrame(v52ProviderFrame);v52ProviderFrame=0;document.removeEventListener('click',v52ClickCapture,true);v52Provider?.classList.remove('sm52-native-lyrics-trigger');v52Provider=null;v52Click=null;for(const s of v52Styles.values())s.remove();v52Styles.clear();}
function v52OriginalTitle(el){return el?.textContent;}

let b53StillDB=null,b53StillIndex=new Map(),b53StillURLs=new Map(),b53Epoch=0;
function b53DB(){if(!b53StillDB)b53StillDB=new Promise((resolve,reject)=>{const q=indexedDB.open(DB+'.bulk-still',1);q.onupgradeneeded=()=>q.result.createObjectStore('still');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);q.onblocked=()=>reject(Error('Still store blocked'));}).catch(e=>{b53StillDB=null;throw e;});return b53StillDB;}
async function b53Txn(mode,fn){const db=await b53DB();return new Promise((resolve,reject)=>{const t=db.transaction('still',mode);let q;try{q=fn(t.objectStore('still'));}catch(e){reject(e);return;}t.oncomplete=()=>resolve(q?.result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error('Still transaction aborted'));});}
async function b53Load(){const epoch=++b53Epoch;try{const rows=await b53Txn('readonly',s=>s.getAll());if(epoch!==b53Epoch||!active)return;for(const u of b53StillURLs.values())URL.revokeObjectURL(u);b53StillURLs.clear();b53StillIndex=new Map(rows.map(r=>[r.id,r]));schedule();}catch(e){lastError=String(e);}}
function b53Imported(info){for(const k of info?.keys??[]){if(k.startsWith('id:')&&b53StillIndex.has(k.slice(3)))return b53StillIndex.get(k.slice(3));}return null;}
function b53StillChoice(info){const r=b53Imported(info);if(!r||registryArtwork(info,600)?.still)return null;if(!b53StillURLs.has(r.id))b53StillURLs.set(r.id,URL.createObjectURL(r.blob));const u=b53StillURLs.get(r.id);return staticFailed.get(u)>Date.now()?null:u;}
function b53Stop(){b53Epoch++;for(const u of b53StillURLs.values())URL.revokeObjectURL(u);b53StillURLs.clear();b53StillIndex.clear();}
let b53Bold=new Map(),b53BoldLast=0,b53BoldCount={tracks:0,durations:0,albums:0};const B53_BOLD_KEY=DB+'.boldLibrary';
function b53BoldEnabled(){return localStorage.getItem(B53_BOLD_KEY)!=='false';}
function b53RestoreBold(el,old){b54RestoreTypography(el,old);}
function b53BoldClear(){for(const [el,old] of b53Bold)b53RestoreBold(el,old);b53Bold.clear();}
function b53BoldTick(force=false){if(!b53BoldEnabled()){b53BoldClear();return;}if(!force&&Date.now()-b53BoldLast<900)return;b53BoldLast=Date.now();const targets=new Set();const counts={tracks:0,durations:0,albums:0};const add=(el,kind)=>{if(!el||targets.has(el)||el.closest('.sm5-settings,[data-self-motion-overlay],.player-modal,.clp-line')||!el.textContent.trim())return;targets.add(el);counts[kind]++;if(b53Bold.has(el))return;const snapshot=b54Typography(el,kind,{});if(Object.keys(snapshot).length)b53Bold.set(el,snapshot);};for(const row of document.querySelectorAll('.c-listitem[data-item-type="songs"],.c-listitem[data-item-type="library-songs"],.c-listitem[data-item-type="local-songs"],.ri-list-item:has(.time),.c-listitem:has(.time),[role="row"]:has(.time),tr:has(.time)')){const duration=row.querySelector('.time');const time=duration?.textContent.trim()??'';
 const owner='.c-listitem,.ri-list-item,[role="row"],tr';
 const skip='button,svg,[aria-hidden="true"],.title-badges,.title-edition,.artist,.album,.subtitle,.time,.duration,.track-number,[data-column="artist"],[data-column="album"]';
 const findTitle=selector=>[...row.querySelectorAll(selector)].find(x=>x.closest(owner)===row&&!x.closest(skip)&&x.textContent.trim());
 const primary=findTitle('.title-with-badges .title-text,.content .title-text,.song-title,.track-title,.song-name,.track-name');
 const title=primary||findTitle('.title-text,.title-with-badges,.content .title,.title,[data-column="title"],[data-column="name"],[data-column="song"],[data-field="name"],[data-field="title"]');
 if(title){
   const walker=document.createTreeWalker(title,NodeFilter.SHOW_TEXT);
   for(let n=walker.nextNode();n;n=walker.nextNode()){
     const el=n.parentElement;
     if(!n.data.trim()||el.closest(skip))continue;
     add(el,'tracks');
     if(!primary)break;
   }
 }
 if(!duration||!/^(?:\d{1,2}:)?\d{1,3}:\d{2}$/.test(time))continue;const timeLeaves=[...duration.querySelectorAll('span,div')].filter(x=>x.childElementCount===0&&/^(?:\d{1,2}:)?\d{1,3}:\d{2}$/.test(x.textContent.trim()));if(timeLeaves.length)for(const leaf of timeLeaves)add(leaf,'durations');else add(duration,'durations');}/*SM561_PLAYLIST_BOLD*/for(const el of document.querySelectorAll('.track-list .ri-list-item:is([data-item-type="library-songs"],[data-item-type="songs"],[data-item-type="local-songs"]) .title-section.marquee-group .title-with-badges .c-marquee.title-text > span.c-marquee__track')){if(!el.textContent.trim())continue;add(el,'tracks');if(getComputedStyle(el).fontWeight!=='700'){if(!b53Bold.has(el))b53Bold.set(el,{value:el.style.getPropertyValue('font-weight'),priority:el.style.getPropertyPriority('font-weight'),applied:'700'});el.style.setProperty('font-weight','700','important');}}for(const [el,old] of b53Bold)if(!targets.has(el)||!el.isConnected){b53RestoreBold(el,old);b53Bold.delete(el);}b53BoldCount=counts;}

// Targeted, reversible song typography.
function b54Typography(el,kind,old){const w=Number(getComputedStyle(el).fontWeight);if(Number.isFinite(w)&&w<(kind==='tracks'?700:600)){old.value=el.style.getPropertyValue('font-weight');old.priority=el.style.getPropertyPriority('font-weight');old.applied='700';el.style.setProperty('font-weight','700','important');}return old;}
function b54RestoreTypography(el,old){for(const [p,ap,v,pr] of [['font-weight','applied','value','priority'],['font-size','appliedSize','size','sizePriority'],['line-height','appliedLH','lh','lhPriority']])if(old[ap]&&el.style.getPropertyValue(p)===old[ap]&&el.style.getPropertyPriority(p)==='important'){if(old[v])el.style.setProperty(p,old[v],old[pr]);else el.style.removeProperty(p);}}
function settingsPanel(root){
  root.replaceChildren();root.classList.add('sm5-settings');root.style.cssText='display:block;width:100%;max-width:880px;padding:20px;box-sizing:border-box;color:inherit';
  const head=document.createElement('h2'),intro=document.createElement('p');root.append(head,intro);
  const css=document.createElement('style');css.textContent=`.sm5-section{border:1px solid #8884;border-radius:9px;margin:10px 0;overflow:hidden}.sm5-section>summary{padding:13px;cursor:pointer;font-weight:600;background:#8881}.sm5-body{padding:8px 12px}.sm5-field{display:grid;grid-template-columns:minmax(100px,1fr) minmax(90px,1fr);gap:12px;align-items:center;padding:8px 0;font-size:13px}.sm5-body select,.sm5-body input[type=number]{background:Canvas;color:CanvasText;border:1px solid #8886;border-radius:5px;padding:6px;min-width:0;width:100%;box-sizing:border-box}.sm5-body input[type=range]{width:100%;min-width:0}.sm5-body button{color:inherit;background:#8882;border:1px solid #8886;border-radius:6px;padding:8px 10px;cursor:pointer;margin:4px}.sm5-body pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:420px;overflow:auto}.sm5-body label{display:block;margin:7px 0}.sm5-body input[type=search]{width:100%;box-sizing:border-box;padding:8px}`;root.append(css);
  const groups={};function section(name,open=false){const d=document.createElement('details'),sum=document.createElement('summary'),body=document.createElement('div');d.className='sm5-section';sum.textContent=name;body.className='sm5-body';d.open=open;d.append(sum,body);root.append(d);groups[name]=body;return body;}
  const art=section('Artwork',true),lyrics=section('Lyrics'),lib=section('Library fixes'),fix=section('Interface'),backup=section('Backup & settings');
  function check(parent,label,value,fn){const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.checked=!!value;i.onchange=()=>fn(i.checked);l.append(i,document.createTextNode(' '+label));parent.append(l);return i;}
  function button(parent,name,fn){const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=fn;parent.append(b);return b;}
  function storageToggle(parent,label,key){return check(parent,label,localStorage.getItem(key)!=='false',v=>localStorage.setItem(key,String(v)));}
  const gen=mergedSubgroup(art,'Artwork sources','Native uploads take priority. Official artwork is used when no local animation is available.');
  for(const [key,label] of [['enabled','Enable plugin artwork and library extensions'],['previews','Animate album previews'],['localMotionEnabled','Animate local / self-uploaded artwork'],['localStaticArtwork','Show local / self-uploaded static album covers'],['appleMotionFallback','Animate official Apple Music artwork'],['miniPlayerMotion','Animate artwork in Mini Player'],['nativeAppBackground','Use artwork for native app background'],['nativeImmersiveBackground','Use artwork for native Immersive background']])check(gen,label,settings[key],v=>{settings[key]=v;saveSettings();refresh();});
check(gen,'Keep Immersive Background across album pages',settings.fullAlbumBackground!==false,v=>{settings.fullAlbumBackground=v;saveSettings();syncFullAlbumBackground();}); check(gen,'Show local animated artwork as static covers in library',v5.localMotionStaticLibrary,v=>{v5.localMotionStaticLibrary=v;saveV5();});
  const edm=mergedSubgroup(lyrics,'Custom EDM','Original classic-renderer animation style.');check(edm,'Enable Custom EDM',mergedEnabled(MERGE_EDM),v=>{mergedSet(MERGE_EDM,v);mergedTry('edmToggle',()=>mergedEDM.setEnabled(v));});
  const lsPanel=mergedSubgroup(lyrics,"Lyrics source priority","In Auto, prefer Apple Music word timing. Use Lyric Sources when it offers better timing.");for(const [k,label] of [["auto","Automatically switch lyrics sources"],["tie","Keep Apple Music when both sources are line by line"],["retry","Retry when lyrics are missing"],["desktop","Use Lyric Sources timing on desktop"]])check(lsPanel,label,sm555On("sm56."+k),v=>{localStorage.setItem("sm56."+k,String(v));sm559Job="";sm559Seen="";window.__CLS52__?.applyPriority?.();sm552DesktopReplay()});const count=mergedSubgroup(lyrics,'Instrumental countdown','Shows whole seconds next to instrumental dots.');storageToggle(count,'Show lyrics countdown','cider.lyricsCountdown');const desktop=mergedSubgroup(lyrics,'Desktop Lyrics','Instrumental indicators for the Windows desktop overlay.');check(desktop,'Show instrumental dots',sm552DesktopEnabled(),v=>{localStorage.setItem(SM552_DESKTOP_KEY,String(v));sm552DesktopReplay();});check(desktop,'Show instrumental countdown',sm555On(SM555_DESK_COUNT),v=>{localStorage.setItem(SM555_DESK_COUNT,String(v));sm552DesktopReplay();});const immersive=mergedSubgroup(lyrics,'Immersive Lyrics','Countdown beside the native instrumental dots.');storageToggle(immersive,'Show instrumental countdown',SM555_IMM_KEY);
  const cfg=countdownConfig();const save=()=>localStorage.setItem(COUNT_KEY,JSON.stringify({size:cfg.size,gap:cfg.gap,position:cfg.position}));
  for(const [k,label,min,max] of [['size','Text size (px)',8,48],['gap','Distance from dots (px)',0,40]]){const l=document.createElement('label'),i=document.createElement('input'),t=document.createElement('span');i.type='range';i.min=min;i.max=max;i.value=cfg[k];const update=()=>t.textContent=label+': '+i.value;i.oninput=()=>{cfg[k]=Number(i.value);save();update();};update();l.className='sm5-field';l.append(t,i);count.append(l);}
  const pos=document.createElement('select');for(const v of ['right','left','above','below']){const o=document.createElement('option');o.value=v;o.textContent=v;pos.append(o);}pos.value=cfg.position;pos.onchange=()=>{cfg.position=pos.value;save();};const posLabel=document.createElement('label');posLabel.className='sm5-field';posLabel.append(document.createTextNode('Position'),pos);count.append(posLabel);
  storageToggle(lib,'Hide ghost albums',GHOST_KEY);check(lib,'Bold song names and durations (opt-out)',b53BoldEnabled(),v=>{localStorage.setItem(B53_BOLD_KEY,String(v));if(v)b53BoldTick(true);else b53BoldClear();});
  storageToggle(fix,'Fix Square Mini Player artwork','cider.miniArtworkFix');check(fix,'Show AAC 256 badge for unknown 256 kbps (assumed, display only)',settings.aacBadgeFallback,v=>{settings.aacBadgeFallback=v;saveSettings();schedule();});
  check(fix,'Meteora artwork fix (restart required)',mergedEnabled(MERGE_METEORA),v=>{mergedSet(MERGE_METEORA,v);mergedRestartNote(fix);});check(fix,'Viewport context menus (restart required)',mergedEnabled(MERGE_VIEWPORT),v=>{mergedSet(MERGE_VIEWPORT,v);mergedRestartNote(fix);});
  button(backup,'Export plugin artwork & settings backup',async()=>{try{const r=await v51Backup();alert('Exported '+r.records+' cached videos and settings.');}catch(e){alert(e.message);}});
  button(backup,'Restore plugin backup',()=>{const i=document.createElement('input');i.type='file';i.accept='.ciderbackup';i.onchange=()=>v51ImportBackup(i.files[0]).catch(e=>alert(e.message));i.click();});
  button(backup,'Export settings',()=>v51Download(new Blob([JSON.stringify({schema:1,values:v51Snapshot()},null,2)],{type:'application/json'}),'cider-plugin-settings-5.6.1.json'));
  button(backup,'Import settings',()=>{const i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=async()=>{try{const f=i.files[0];if(!f||f.size>4e6)throw Error('Invalid settings file');const pkg=JSON.parse(await f.text());if(pkg.schema!==1&&pkg.version!==1)throw Error('Unsupported settings');v51Restore(pkg.values,true);if(confirm('Import settings? Restart Cider afterwards.'))v51Restore(pkg.values);}catch(e){alert(e.message);}};i.click();});
  enhanceMergedSettings(root,groups,head,intro);
}
