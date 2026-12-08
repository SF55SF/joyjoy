// JOY2_V51_PRODUCTION_STABILITY
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
const steps=[['npm',['run','security:check']],['npm',['run','finance:check']],['node',['scripts/joy2-performance-v46.mjs']],['node',['scripts/joy2-marketing-check-v491.mjs']],['node',['scripts/joy2-marketing-check-v492.mjs']],['npm',['run','build']],['node',['scripts/joy2-performance-agent-v52.mjs']],['npm',['run','release:check']],['npm',['run','seo:check']]];
if(!fs.readFileSync('scripts/joy2-seo-check.mjs','utf8').includes('joy2-seo-check-v50.mjs'))throw Error('Install V50 before V51');
for(const [cmd,args] of steps){console.log('V51 > '+cmd+' '+args.join(' '));execFileSync(cmd,args,{stdio:'inherit',timeout:180000});}
console.log('JOY2 V51 RELEASE CHECK OK');
