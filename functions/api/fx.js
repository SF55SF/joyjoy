// JOY2_V47_FINANCE_CORE: daily FX snapshot with completed per-isolate cache and optional KV.
const key='joyjoy:fx:usd-uzs:five-years';
let memory=null;
const valid=x=>Number.isFinite(x?.usdUzs)&&x.usdUzs>0&&Number.isFinite(x?.annualDevaluation)&&x.annualDevaluation>-100&&x.annualDevaluation<=100;
const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':status!==200?'no-store':value.stale?'public, max-age=60':'public, max-age=3600'}});
function tashkentDate(){const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tashkent',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const x=Object.fromEntries(p.map(v=>[v.type,v.value]));return x.year+'-'+x.month+'-'+x.day;}
function anniversary(today,yearsBack){const [y,m,d]=today.split('-').map(Number);const last=new Date(Date.UTC(y-yearsBack,m,0)).getUTCDate();return [y-yearsBack,String(m).padStart(2,'0'),String(Math.min(d,last)).padStart(2,'0')].join('-');}
async function rate(requestDate,signal){const url='https://cbu.uz/ru/arkhiv-kursov-valyut/json/USD/'+(requestDate?requestDate+'/':'');const r=await fetch(url,{signal,headers:{Accept:'application/json'}});if(!r.ok)throw Error('CBU '+r.status);const data=await r.json();const item=Array.isArray(data)?data.find(x=>x.Ccy==='USD'):null;const n=Number(String(item?.Rate??'').replace(',','.'))/Number(item?.Nominal||1);if(!Number.isFinite(n)||n<1000||n>1000000)throw Error('Invalid CBU rate');return {value:n,date:item.Date||requestDate||''};}
async function snapshot(env,today){
 let old=valid(memory)?memory:null;try{const saved=await env.JOYJOY_FX_KV?.get(key,'json');if(valid(saved)&&(!old||String(saved.day)>=String(old.day)))old=saved;}catch{}
 if(old?.day===today){memory=old;return {body:{...old,stale:false},status:200};}
 const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),9000);
 try{const dates=Array.from({length:6},(_,i)=>anniversary(today,i));const [latest,...years]=await Promise.all([rate(null,ctl.signal),...dates.map(d=>rate(d,ctl.signal))]);const rates=years.map(x=>x.value),annualRates=Array.from({length:5},(_,i)=>(rates[i]/rates[i+1]-1)*100);const annualDevaluation=annualRates.reduce((a,b)=>a+b,0)/5;if(!Number.isFinite(annualDevaluation)||annualDevaluation<=-100||annualDevaluation>100)throw Error('Invalid historical devaluation');const fresh={usdUzs:latest.value,rateDate:latest.date,annualDevaluation,annualRates,observationDates:dates,day:today,calculatedAt:new Date().toISOString(),source:'CBU Uzbekistan'};memory=fresh;try{await env.JOYJOY_FX_KV?.put(key,JSON.stringify(fresh));}catch{}return {body:{...fresh,stale:false},status:200};}catch{if(old){memory=old;return {body:{...old,stale:true},status:200};}return {body:{error:'CBU unavailable; no previously saved exchange rate'},status:503};}finally{clearTimeout(timeout);}
}
export async function onRequestGet({env}){
 const today=tashkentDate();if(valid(memory)&&memory.day===today)return json({...memory,stale:false});
 const result=await snapshot(env,today);return json(result.body,result.status);
}
