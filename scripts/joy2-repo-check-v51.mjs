// JOY2_V51_PRODUCTION_STABILITY
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
function isJunk(p){return /^(?:dist|\.astro|\.joy2-backups)\//.test(p)||/^\.joy2-[A-Za-z0-9._-]+\.(?:log|pid)$/.test(p)||((/^(?:src|public|scripts|worker)\//.test(p)||/^(?:astro\.config\.mjs|wrangler\.jsonc)\./.test(p))&&/(?:\.bak(?:$|\.)|\.backup-[A-Za-z0-9._-]+$|\.(?:joy2-)?v\d+(?:-[A-Za-z0-9]+)*-backup$)/i.test(p));}
const tracked=execFileSync('git',['ls-files'],{encoding:'utf8',timeout:45000,maxBuffer:16*1024*1024}).split(/\r?\n/).filter(Boolean);
assert.ok(tracked.includes('package.json'),'git ls-files did not return a file list');
const junk=tracked.filter(isJunk);if(junk.length){const message='V51 legacy tracked artifacts: '+junk.length+' (cleanup pending in standard Git)';if(!process.argv.includes('--report-only'))throw Error(message+'\n'+junk.join('\n'));console.warn(message);for(const p of junk.slice(0,10))console.warn('  '+p);process.exit(0);}
console.log('JOY2 V51 REPOSITORY CHECK OK:',tracked.length,'tracked files');
