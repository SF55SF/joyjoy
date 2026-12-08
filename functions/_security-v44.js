// JOY2_V44_SECURITY_CORE — bounded JSON requests and shared security headers.
export const CSP_REPORT_ONLY="default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob: https:; font-src 'self' https:; connect-src 'self' https:; media-src 'self' blob:; worker-src 'self' blob:; frame-src 'self' https:";
export const securityHeaders={"X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"strict-origin-when-cross-origin","Strict-Transport-Security":"max-age=15552000","Permissions-Policy":"camera=(), microphone=(), payment=(), usb=()"};
export const adminLimits={"/api/admin/login":8192,"/api/admin/logout":1024,"/api/admin/properties":1024*1024,"/api/admin/property-media":6600000,"/api/admin/translate":512*1024};
export function failure(status,error){return new Response(JSON.stringify({error}),{status,headers:{...securityHeaders,"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});}
export async function boundedAdminRequest(request,path){
 const limit=adminLimits[path]; if(!limit||request.method==='GET'||request.method==='HEAD')return {request};
 const url=new URL(request.url);if(request.headers.get('origin')!==url.origin)return {response:failure(403,'Origin mismatch')};
 const media=(request.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();
 if(path!=='/api/admin/logout'&&media!=='application/json')return {response:failure(415,'Expected application/json')};
 const declared=request.headers.get('content-length');
 if(declared!==null&&(!/^\d+$/.test(declared)||Number(declared)>limit))return {response:failure(413,'Request too large')};
 if(!request.body)return {request};
 const reader=request.body.getReader();let length=0;const chunks=[];
 try{while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>limit){reader.cancel().catch(()=>{});return {response:failure(413,'Request too large')};}chunks.push(value);}}
 catch{return {response:failure(400,'Unable to read request')};}finally{reader.releaseLock();}
 const body=new Uint8Array(length);let offset=0;for(const chunk of chunks){body.set(chunk,offset);offset+=chunk.byteLength;}
 const headers=new Headers(request.headers);headers.delete('content-length');
 return {request:new Request(request.url,{method:request.method,headers,body,signal:request.signal})};
}
export function secureResponse(response,{admin=false}={}){const headers=new Headers(response.headers);for(const [key,value] of Object.entries(securityHeaders))headers.set(key,value);if(admin){headers.set('Cache-Control','no-store');headers.set('X-Robots-Tag','noindex, nofollow, noarchive');if((headers.get('Content-Type')||'').includes('text/html'))headers.set('Content-Security-Policy-Report-Only',CSP_REPORT_ONLY);}return new Response(response.body,{status:response.status,statusText:response.statusText,headers});}
