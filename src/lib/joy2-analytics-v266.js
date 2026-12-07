// JOY2 V266 — pure aggregation, shared between SSR and client-side filters.
export const TYPES=['office','retail','warehouse','land'];
const positive=n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
const mean=a=>a.length?a.reduce((s,n)=>s+n,0)/a.length:null;
const median=a=>{const s=[...a].sort((x,y)=>x-y);return s.length?(s[Math.floor((s.length-1)/2)]+s[Math.floor(s.length/2)])/2:null;};
const min=a=>a.length?Math.min(...a):null;
const max=a=>a.length?Math.max(...a):null;
export function analyticsStats(input,filters={}){
 const objects=input.filter(p=>(!filters.city||p.city===filters.city)&&(!filters.type||p.type===filters.type)&&(!filters.status||p.status===filters.status)).map(p=>({...p,lots:p.lots.filter(l=>!filters.investment||l.investment)})).filter(p=>p.lots.length);
 const summarize=ps=>{const lots=ps.flatMap(p=>p.lots),rates=lots.map(l=>l.rate).filter(positive),areas=lots.map(l=>l.area).filter(positive),paybacks=lots.map(l=>l.payback).filter(positive),irrs=lots.map(l=>l.irr).filter(n=>typeof n==='number'&&Number.isFinite(n));return {objects:ps.length,lots:lots.length,pricedLots:rates.length,meanUsdSqm:mean(rates),medianUsdSqm:median(rates),minUsdSqm:min(rates),maxUsdSqm:max(rates),minArea:min(areas),maxArea:max(areas),area:areas.length?areas.reduce((s,a)=>s+a,0):null,investmentObjects:ps.filter(p=>p.lots.some(l=>l.investment)).length,investmentLots:lots.filter(l=>l.investment).length,payback:mean(paybacks),paybackCount:paybacks.length,irr:mean(irrs)};};
 return {...summarize(objects),rows:TYPES.map(type=>({type,...summarize(objects.filter(p=>p.type===type))}))};
}
export function sortedRows(rows,key){return [...rows].sort((a,b)=>(b[key]??-1)-(a[key]??-1)||TYPES.indexOf(a.type)-TYPES.indexOf(b.type));}
export function formatNumber(n,locale,digits=0){return n==null||!Number.isFinite(n)?'—':new Intl.NumberFormat(locale,{minimumFractionDigits:digits,maximumFractionDigits:digits}).format(n);}
export function rangeText(a,b,locale){return a==null||b==null?'—':a===b?formatNumber(a,locale):formatNumber(a,locale)+' – '+formatNumber(b,locale);}
export function percent(value,maximum){return value==null||!maximum?0:Math.max(0,Math.min(100,100*value/maximum));}
