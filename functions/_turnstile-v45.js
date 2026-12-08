// JOY2 V45: optional, explicit enforcement. Never send the secret to the browser.
export function turnstileConfig(env){const enabled=env.JOY2_TURNSTILE_MODE==='enforce';return {enabled,sitekey:enabled?String(env.JOY2_TURNSTILE_SITEKEY||''):''};}
export async function verifyLeadChallenge(data,request,env,fetcher=fetch){
 const config=turnstileConfig(env);if(!config.enabled)return 'ok';
 if(!config.sitekey||!env.JOY2_TURNSTILE_SECRET)return 'unavailable';
 const token=data?.turnstileToken;if(typeof token!=='string'||!token||token.length>2048)return 'invalid';
 const body=new URLSearchParams({secret:env.JOY2_TURNSTILE_SECRET,response:token});const ip=request.headers.get('cf-connecting-ip');if(ip)body.set('remoteip',ip);
 try{const r=await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body,signal:AbortSignal.timeout(8000)});if(!r.ok)return 'unavailable';const v=await r.json();return v.success===true&&v.hostname===new URL(request.url).hostname&&v.action==='joy2_lead'?'ok':'invalid';}catch{return 'unavailable';}
}
