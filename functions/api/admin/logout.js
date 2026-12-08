// JOY2_V45_SESSION_LOGOUT
import {clearSessionCookie,verifySession} from '../../_auth.js';
import {revokeSession} from '../../_session-v45.js';
export async function onRequestPost({request,env}){const session=await verifySession(request,env,{checkActive:false});if(session){try{if(!await revokeSession(env,session.id,session.exp))throw Error('Revoke failed');}catch{return new Response(JSON.stringify({error:'Unable to revoke session; retry logout'}),{status:503,headers:{'content-type':'application/json','cache-control':'no-store'}});}}return new Response(JSON.stringify({ok:true}),{status:200,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','set-cookie':clearSessionCookie()}});}
