// JOY2 V45: strongly consistent per-session revocation, no PII stored.
export class Joy2SessionRevocations {
 constructor(state){this.storage=state.storage;}
 async fetch(request){
  const path=new URL(request.url).pathname;
  if(request.method==='GET'&&path==='/status')return new Response(null,{status:(await this.storage.get('revoked'))?410:204});
  if(request.method==='POST'&&path==='/revoke'){
   const exp=Number(await request.text());
   if(!Number.isSafeInteger(exp)||exp<=Math.floor(Date.now()/1000)||exp>Math.floor(Date.now()/1000)+28800)return new Response(null,{status:400});
   await this.storage.put('revoked',true);await this.storage.setAlarm(exp*1000+60000);return new Response(null,{status:204});
  }
  return new Response(null,{status:404});
 }
 async alarm(){await this.storage.deleteAll();}
}
function stub(env,id){const ns=env.JOY2_SESSION_REVOCATIONS;if(!ns)throw Error('Session revocation binding missing');return ns.get(ns.idFromName(id));}
export async function sessionActive(env,id){try{return (await stub(env,id).fetch('https://session.internal/status')).status===204;}catch{return false;}}
export async function revokeSession(env,id,exp){return (await stub(env,id).fetch('https://session.internal/revoke',{method:'POST',body:String(exp)})).status===204;}
