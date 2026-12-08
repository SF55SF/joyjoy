import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {boundedAdminRequest,secureResponse} from '../functions/_security-v44.js';import {cleanOutput} from './joy2-security-assets-v44.mjs';
const url='https://joyjoy.uz/api/admin/login', origin='https://joyjoy.uz';
const req=(body,headers={})=>new Request(url,{method:'POST',headers:{origin,'content-type':'application/json',...headers},body});
let a=await boundedAdminRequest(req('{"username":"test"}'),'/api/admin/login');assert.equal((await a.request.json()).username,'test');
for(const [r,status] of [[req('{}',{origin:'https://example.org'}),403],[req('{}',{'content-type':'text/plain'}),415],[req('{}',{'content-length':'9000'}),413],[req('x'.repeat(8193)),413]]){a=await boundedAdminRequest(r,'/api/admin/login');assert.equal(a.response.status,status);}
let r=new Request(url,{method:'POST',headers:{'content-type':'application/json'},body:'{}'});assert.equal((await boundedAdminRequest(r,'/api/admin/login')).response.status,403);
const logout=new Request(origin+'/api/admin/logout',{method:'POST',headers:{origin}});assert.ok((await boundedAdminRequest(logout,'/api/admin/logout')).request);
const res=secureResponse(new Response('ok',{headers:{'content-type':'text/html','set-cookie':'test=1'}}),{admin:true});assert.equal(res.headers.get('cache-control'),'no-store');assert.ok(res.headers.has('content-security-policy-report-only'));assert.equal(res.headers.get('set-cookie'),'test=1');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'joy44-assets-'));try{for(const f of ['index.html','app.js','app.js.backup-v149','a.bak','app.js.map','photo.jpg','_headers','.env'])fs.writeFileSync(path.join(dir,f),'test');assert.equal(cleanOutput(dir),4);assert.deepEqual(fs.readdirSync(dir).sort(),['_headers','app.js','index.html','photo.jpg'].sort());}finally{fs.rmSync(dir,{recursive:true,force:true});}
console.log('JOY2 V44 security checks OK');
