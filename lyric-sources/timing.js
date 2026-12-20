export function timeMs(raw){
  if(typeof raw!=='string'||!raw.trim())return null;
  const s=raw.trim();
  const offset=/^(\d+(?:\.\d+)?)(ms|s|m|h)?$/.exec(s);
  if(offset)return Number(offset[1])*({ms:1,s:1000,m:60000,h:3600000}[offset[2]]??1000);
  if(!/^\d{1,3}(?::\d{2}){1,2}(?:\.\d+)?$/.test(s))return null;
  const parts=s.split(':').map(Number);
  return parts.slice(1).some(value=>value>=60)?null:parts.reduce((n,v)=>n*60+v,0)*1000;
}
const normalized=text=>String(text).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const role=node=>node.getAttributeNS('http://www.w3.org/ns/ttml#metadata','role')??node.getAttribute('ttm:role');
const agent=node=>node.getAttributeNS('http://www.w3.org/ns/ttml#metadata','agent')??node.getAttribute('ttm:agent')??'main';
const by=(node,tag)=>[...node.getElementsByTagNameNS('*',tag)];
const timingAttributes=['begin','end','dur'];
const timing=(node)=>{
  const begin=timeMs(node.getAttribute('begin')), end=timeMs(node.getAttribute('end')), dur=timeMs(node.getAttribute('dur'));
  const invalid=timingAttributes.some(name=>node.hasAttribute(name)&&timeMs(node.getAttribute(name))==null)||
    (node.hasAttribute('end')&&node.hasAttribute('dur')&&begin!=null&&end!=null&&dur!=null&&Math.abs(end-begin-dur)>20);
  return {begin,end:end??(begin!=null&&dur!=null?begin+dur:null),invalid};
};

export function validateTTML(ttml,duration=0){
  if(typeof ttml!=='string'||!ttml.trim()||ttml.length>4_000_000||/<!DOCTYPE/i.test(ttml))return null;
  const document=new DOMParser().parseFromString(ttml,'application/xml');
  if(document.querySelector('parsererror')||document.documentElement?.localName!=='tt')return null;
  const lines=by(document,'p').filter(p=>normalized(p.textContent));
  if(!lines.length)return null;
  const issues=[], anchors=[], last=new Map();let timed=0,words=0;
  for(const p of lines){
    const {begin,end,invalid}=timing(p), voice=agent(p);
    if(invalid||(begin==null&&end!=null))issues.push('Invalid line times');
    if(begin!=null){
      timed++;
      if((end!=null&&end<=begin)||begin<(last.get(voice)??0)||(duration&&(begin>duration+700||(end!=null&&end>duration+1000))))issues.push('Invalid line times');
      last.set(voice,begin);if(!role(p))anchors.push({text:normalized(p.textContent),begin});
    }
    const spans=by(p,'span').filter(s=>!role(s)&&!role(s.parentElement)&&!by(s,'span').some(x=>x.hasAttribute('begin'))&&normalized(s.textContent));
    const candidates=spans.filter(x=>timingAttributes.some(name=>x.hasAttribute(name)));
    let previous=-Infinity,previousBegin=-Infinity,correct=0,bad=0;
    for (const word of candidates){
      const {begin:start,end:finish,invalid}=timing(word);
      if(invalid||start==null||finish==null||finish<=start||start<previousBegin||start<previous-130||
        (begin!=null&&start<begin-250)||(end!=null&&finish>end+280)||(duration&&finish>duration+700)){bad++;continue;}
      previous=finish;previousBegin=start;correct++;
    }
    if(bad)issues.push('Invalid, missing or overlapping word times');
    if(correct>=2&&bad===0)words++;
  }
  const forcedNone=document.documentElement.getAttribute('itunes:timing')==='None';
  const syncType=!forcedNone&&!issues.length&&words>=Math.min(3,lines.length)&&words>=Math.ceil(timed*.55)?'syllable':timed>0&&!forcedNone&&!issues.includes('Invalid line times')?'line':'none';
  return {ttml,document,syncType,issues:[...new Set(issues)],lineCount:lines.length,anchors,
    language:document.documentElement.getAttribute('xml:lang')||'en'};
}

const median=values=>[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];
const fit=(points,scale)=>{
  const offset=median(points.map(([source,target])=>target-source*scale));
  const errors=points.map(([source,target])=>Math.abs(target-(source*scale+offset)));
  const sorted=[...errors].sort((a,b)=>a-b);
  return {scale,offset,errors,median:median(sorted),p85:sorted[Math.floor(.85*(sorted.length-1))]};
};
export function proposeTiming(original,reference,duration){
  if(!Number.isFinite(duration)||duration<1000)return {reason:'A reliable recording duration is required.'};
  if(original===reference)return {reason:'The original and reference timing already agree.'};
  const a=validateTTML(original,duration),b=validateTTML(reference,duration);
  if(!a||!b||a.syncType==='none'||b.syncType==='none'||a.issues.length||b.issues.length)return {reason:'Two valid timed texts are required.'};
  const unique=list=>{const counts=new Map();for(const line of list){const key=line.text;counts.set(key,counts.has(key)?null:line.begin);}return counts;};
  const x=unique(a.anchors),y=unique(b.anchors);
  const points=[...x].filter(([key,start])=>key.length>=8&&start!=null&&y.get(key)!=null).map(([key,start])=>[start,y.get(key)]).sort((a,b)=>a[0]-b[0]);
  const span=(points.at(-1)?.[0]??0)-(points[0]?.[0]??0);
  if(points.length<6||points.length<.55*Math.max(a.anchors.length,b.anchors.length)||span<Math.max(12000,duration*.45)||points.some((p,i)=>i&&(p[1]<=points[i-1][1]||p[0]<=points[i-1][0])))return {reason:'The texts lack consistent, widely spaced matching anchors.'};
  const spread=points.filter((_,i)=>i===points.length-1||i%Math.ceil(points.length/40)===0), slopes=[];
  for(let i=0;i<spread.length;i++)for(let j=i+1;j<spread.length;j++)if(spread[j][0]-spread[i][0]>10000)slopes.push((spread[j][1]-spread[i][1])/(spread[j][0]-spread[i][0]));
  const slope=median(slopes);
  if(!Number.isFinite(slope)||Math.abs(slope-1)>.035)return {reason:'The timing suggests a different recording or edit.'};
  const constant=fit(points,1), drift=fit(points,slope);
  const model=Math.abs(slope-1)*span>=230&&drift.p85+90<constant.p85&&drift.median+35<constant.median?drift:constant;
  const {scale,offset}=model;
  if(Math.abs(offset)>6500||model.p85>290||model.errors.some((error,i)=>error>800&&(i===0||i===points.length-1||model.errors[i-1]>500)))return {reason:'Timing differences suggest inconsistent edits or an incorrect reference.'};
  if(Math.abs(offset)<210&&scale===1)return {reason:'The timing already agrees within the review threshold.'};
  const root=a.document.documentElement;
  const apple=root.hasAttribute('itunes:timing')||Array.from(root.attributes).some(attr=>attr.value==='http://music.apple.com/lyric-ttml-internal');
  if(!apple&&a.document.querySelector('body[begin],body[end],div[begin],div[end],[timeContainer="seq"]'))return {reason:'Relative container timing needs manual review.'};
  for(const element of a.document.querySelectorAll('body[begin],body[end],body[dur],div[begin],div[end],div[dur],p,span'))for(const attribute of timingAttributes){
    if(!element.hasAttribute(attribute))continue;
    const value=timeMs(element.getAttribute(attribute));if(value==null)return {reason:'An unsupported timing format needs manual editing.'};
    const next=value*scale+(attribute==='dur'?0:offset);
    if(next< -80||(duration&&next>duration+500))return {reason:'The proposed correction moves timing outside the recording.'};
    element.setAttribute(attribute,`${(Math.max(0,next)/1000).toFixed(3)}s`);
  }
  const ttml=new XMLSerializer().serializeToString(a.document), result=validateTTML(ttml,duration);
  if(!result||result.issues.length||result.syncType!==a.syncType)return {reason:'The proposal did not preserve the original timing structure.'};
  const lines=a.anchors.slice(0,160).map((line,i)=>({text:line.text,before:line.begin,after:result.anchors[i]?.begin??Math.max(0,line.begin*scale+offset),reference:y.get(line.text)??null}));
  return {ttml,original,kind:scale===1?'offset':'drift',offsetMs:Math.round(offset),driftPerMinuteMs:Math.round((scale-1)*60000),anchors:points.length,medianErrorMs:Math.round(model.median),lines};
}
