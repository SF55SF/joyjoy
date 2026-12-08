/* JOY2 V240 SEO verification: run after npm run build */
import fs from 'node:fs';
const must=(condition,message)=>{if(!condition)throw Error('JOY2 SEO CHECK FAILED: '+message)};
const file=p=>fs.readFileSync(p,'utf8');
must(fs.existsSync('dist/index.html'),'missing home page');
must(fs.existsSync('dist/robots.txt'),'missing robots.txt');
must(fs.existsSync('dist/sitemap-index.xml'),'missing sitemap index');
const robots=file('dist/robots.txt'),map=file('dist/sitemap-index.xml'),home=file('dist/index.html');
must(!/^Disallow:\s*\/\s*$/m.test(robots),'site-wide disallow');
must(robots.includes('Sitemap: https://joyjoy.uz/sitemap-index.xml'),'wrong robots sitemap');
must(map.includes('joyjoy.uz')&&!map.includes('trilliant.uz'),'wrong sitemap domain');
must(/rel=["']canonical["'][^>]*joyjoy\.uz|joyjoy\.uz[^>]*rel=["']canonical["']/.test(home),'canonical missing');
must(!/<meta[^>]*name=["']robots["'][^>]*content=["']noindex/i.test(home),'homepage noindex');
must(!fs.existsSync('dist/sitemap.xml'),'stale sitemap.xml');
for(const p of ['dist/en/index.html','dist/uz/index.html'])must(fs.existsSync(p),'missing localized page '+p);
console.log('JOY2 SEO V240 CHECK OK');

/* JOY2 V260 public data checks */
for(const p of ['dist/llms.txt','dist/llms-full.txt','dist/data/properties.json'])must(fs.existsSync(p),'missing '+p);
const publicData=JSON.parse(file('dist/data/properties.json'));
must(Array.isArray(publicData.properties),'invalid public properties feed');
for(const p of publicData.properties){must(!('investment' in p)&&!('contacts' in p)&&!('published' in p),'unexpected private fields');for(const lang of ['ru','uz','en'])must(p.languages?.[lang]?.url?.startsWith('https://joyjoy.uz/'),'invalid property link');}
console.log('JOY2 V260 PUBLIC CATALOG CHECK OK');

// JOY2_V50_SEO
await import('./joy2-seo-check-v50.mjs');
