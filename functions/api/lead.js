// JOY2_V45_TURNSTILE
import {verifyLeadChallenge} from '../_turnstile-v45.js';
// JOY2_V49_MARKETING
import {attributionLines} from '../joy2-attribution-v49.js';

/* JOY2_FEATURED_LEAD_V1 */
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
export async function onRequestPost({request,env}){
 const url=new URL(request.url);
 if(request.headers.get('origin')!==url.origin||!['joyjoy.uz','localhost','127.0.0.1'].includes(url.hostname))return reply({ok:false},403);
 if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')||''))return reply({ok:false},415);
 if(!env.TELEGRAM_BOT_TOKEN)return reply({ok:false,code:'LEAD_TOKEN_MISSING'},503);
 if(!env.TELEGRAM_CHAT_ID)return reply({ok:false,code:'LEAD_CHAT_MISSING'},503);
 if(typeof env.LEAD_LIMITER?.limit!=='function')return reply({ok:false,code:'LEAD_LIMITER_MISSING'},503);
 try{const d=await env.LEAD_LIMITER.limit({key:'joy2-lead:'+String(request.headers.get('cf-connecting-ip')||'unknown')});if(!d.success)return reply({ok:false,code:'LEAD_RATE_LIMIT'},429);}catch{return reply({ok:false,code:'LEAD_LIMITER_FAILED'},503);}
 let data;try{const reader=request.body?.getReader();if(!reader)return reply({ok:false},400);let size=0;const chunks=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>4096){await reader.cancel();return reply({ok:false},413);}chunks.push(value);}const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{return reply({ok:false},400);}
 if(!data||typeof data!=='object'||Array.isArray(data)||data.website!==''||data.consent!=='joy2-lead-v1')return reply({ok:false},400);
 const name=typeof data.name==='string'?data.name.trim():'',phone=typeof data.phone==='string'?data.phone.trim():'',slug=typeof data.slug==='string'?data.slug:'',lang=data.lang;
 if(name.length<2||name.length>100||/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/u.test(name)||!/^\+?[1-9]\d{7,14}$/.test(phone)||!/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,159}$/.test(slug)||!['ru','uz','en'].includes(lang))return reply({ok:false},400);
 const challenge=await verifyLeadChallenge(data,request,env);if(challenge!=='ok')return reply({ok:false,code:challenge==='invalid'?'LEAD_CHALLENGE_INVALID':'LEAD_CHALLENGE_UNAVAILABLE'},challenge==='invalid'?403:503);
 const path=(lang==='ru'?'':'/'+lang)+'/listing/'+encodeURIComponent(slug)+'/';
 try{const property=await env.ASSETS.fetch(new Request(new URL(path,url),{method:'HEAD',redirect:'manual'}));if(!property.ok)return reply({ok:false,code:'LEAD_PROPERTY_NOT_FOUND'},400);}catch{return reply({ok:false,code:'LEAD_ASSET_FAILED'},503);}
 const token=String(env.TELEGRAM_BOT_TOKEN).trim(),chat=String(env.TELEGRAM_CHAT_ID).trim();if(!/^\d+:[A-Za-z0-9_-]+$/.test(token))return reply({ok:false,code:'LEAD_TOKEN_FORMAT'},503);
 if(!/^-[1-9]\d+$/.test(chat))return reply({ok:false,code:'LEAD_CHAT_FORMAT'},503);
 const stamp=new Date().toISOString();const message=['JOY² — новая заявка','Объект: '+slug,'https://joyjoy.uz'+path,'Имя: '+name,'Телефон: '+phone,'Язык: '+lang,'Согласие: joy2-lead-v1','Дата (UTC): '+stamp,...attributionLines(data.attribution)].join('\n');
 try{const response=await fetch('https://api.telegram.org/bot'+token+'/sendMessage',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({chat_id:chat,text:message,link_preview_options:{is_disabled:true}}),signal:AbortSignal.timeout(10000)});const result=await response.json();if(!response.ok||result.ok!==true){const code=({400:'LEAD_TELEGRAM_BAD_REQUEST',401:'LEAD_TELEGRAM_AUTH',403:'LEAD_TELEGRAM_FORBIDDEN',404:'LEAD_TELEGRAM_AUTH',429:'LEAD_TELEGRAM_LIMIT'})[result?.error_code]||'LEAD_TELEGRAM_REJECTED';return reply({ok:false,code},502);}return reply({ok:true});}catch{return reply({ok:false,code:'LEAD_TELEGRAM_NETWORK'},502);}
}
