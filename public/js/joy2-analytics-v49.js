/* JOY2_V49_1_METRICA — Google + Yandex; shared opt-in.
 * JOY2_V49_MARKETING: optional consent-based analytics; no personal form fields sent. */
(()=>{
 const script=document.currentScript;
 const lang=document.documentElement.lang.slice(0,2);
 const ga=/^G-[A-Z0-9]{4,20}$/.test(script?.dataset.ga4||'')?script.dataset.ga4:'';
 const ads=/^AW-\d{5,20}$/.test(script?.dataset.ads||'')&&/^[A-Za-z0-9_-]{1,100}$/.test(script?.dataset.label||'')?script.dataset.ads:'';
 const label=script?.dataset.label||'';
 const ymId=/^[1-9]\d{4,11}$/.test(script?.dataset.metrica||'')?Number(script.dataset.metrica):0;
 const keys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
 const cleanTag=value=>{if(typeof value!=='string')return '';const s=value.normalize('NFKC').trim();return s&&s.length<=64&&/^[-\p{L}\p{N}_. +/]+$/u.test(s)&&!/\d(?:[ .+-]*\d){6,}/.test(s)&&!/https?:|www\./i.test(s)?s:'';};
 const cleanEntry=value=>typeof value==='string'&&value.length<=200&&/^\/(?:[a-z0-9-]+\/)*$/.test(value)&&!/^\/(?:admin|admin-login|api)(?:\/|$)/.test(value)?value:'';
 const entry=cleanEntry(location.pathname.endsWith('/')?location.pathname:location.pathname+'/');
 const current={entry};const params=new URLSearchParams(location.search);
 for(const k of keys){const v=cleanTag(params.get(k));if(v)current[k]=v;}
 // A newly added provider requires fresh consent; old Google-only consent is not enough.
 const consentKey=ymId?'joy2-measurement-consent-v491-yandex':'joy2-measurement-consent-v49',attributionKey='joy2-attribution-v49';
 let consent=false,started=false;try{consent=localStorage.getItem(consentKey)==='yes';}catch{}
 function attribution(){
  let saved={};if(consent){try{saved=JSON.parse(sessionStorage.getItem(attributionKey)||'{}')||{};}catch{}}
  const fresh=keys.some(k=>current[k]);const source=fresh||!cleanEntry(saved.entry)?current:saved;
  const safe={entry:cleanEntry(source.entry)||entry};for(const k of keys){const v=cleanTag(source[k]);if(v)safe[k]=v;}
  if(consent){try{sessionStorage.setItem(attributionKey,JSON.stringify(safe));}catch{}}
  return safe;
 }
 window.joy2LeadAttribution=attribution;
 const slugFromPath=()=>/^\/(?:en\/|uz\/)?listing\/([a-z0-9-]+)\/?$/i.exec(location.pathname)?.[1]||'';
 const slugSafe=v=>typeof v==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,159}$/.test(v)?v:'';
 const goals=new Set(['view_property','view_investment','open_pdf','click_phone','click_telegram','lead_form_start','generate_lead','lead_error']);
 function event(name,slug,extra={}){
  if(!consent||!started)return;
  const safe=slugSafe(slug),payload={...(safe?{property_slug:safe}:{}),language:lang,...extra};
  if(ga)window.gtag('event',name,{...payload,send_to:ga});
  if(ymId&&goals.has(name))window.ym(ymId,'reachGoal',name,payload);
 }
 function startMetrica(){
  if(!ymId)return;
  window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments);};
  window.ym.l=Date.now();
  window.ym(ymId,'init',{defer:true,clickmap:false,trackLinks:false,accurateTrackBounce:false,webvisor:false,ecommerce:false,disableYtm:true,sendTitle:false,trackHash:false});
  const url=new URL(location.origin+(entry||'/'));
  for(const key of keys){if(current[key])url.searchParams.set(key,current[key]);}
  const yclid=params.get('yclid');if(typeof yclid==='string'&&/^\d{8,32}$/.test(yclid))url.searchParams.set('yclid',yclid);
  let ref='';try{const u=new URL(document.referrer);if(['http:','https:'].includes(u.protocol))ref=u.origin+'/';}catch{}
  window.ym(ymId,'hit',url.href,{referer:ref});
  const tag=document.createElement('script');tag.async=true;tag.src='https://mc.yandex.ru/metrika/tag.js';document.head.append(tag);
 }
 function start(){
  if(!consent||started||(!ga&&!ads&&!ymId))return;started=true;attribution();
  startMetrica();
  if(ga||ads){
  window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
  window.gtag('consent','default',{analytics_storage:ga?'granted':'denied',ad_storage:ads?'granted':'denied',ad_user_data:ads?'granted':'denied',ad_personalization:'denied'});
  window.gtag('set',{page_location:location.origin+(entry||'/'),page_referrer:'',allow_google_signals:false,allow_ad_personalization_signals:false});
  window.gtag('js',new Date());
  if(ga){window.gtag('config',ga,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});event('page_view','');}
  if(ads)window.gtag('config',ads,{send_page_view:false,allow_ad_personalization_signals:false});
  const tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(ga||ads);document.head.append(tag);
  }
  if(slugFromPath())event('view_property',slugFromPath());
 }
 const seen=new WeakSet();
 document.addEventListener('focusin',e=>{const form=e.target.closest?.('.joy2-lead-form');if(consent&&started&&form&&!seen.has(form)){seen.add(form);event('lead_form_start',form.closest('[data-slug]')?.dataset.slug);}});
 document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');const slug=slugSafe(e.target.closest?.('[data-slug]')?.dataset.slug)||slugFromPath();if(e.target.closest?.('[data-j2sp-open]'))event('view_investment',slug);if(e.target.closest?.('[data-jj-investment-print]'))event('open_pdf',slug);if(a){if(a.protocol==='tel:')event('click_phone',slug);else if(a.protocol==='https:'&&['t.me','telegram.me','www.t.me','www.telegram.me'].includes(a.hostname))event('click_telegram',slug);}},true);
 window.addEventListener('joy2:lead-result',e=>{const d=e.detail||{};if(d.ok===true){event('generate_lead',d.slug);if(consent&&started&&ads)window.gtag('event','conversion',{send_to:ads+'/'+label});}else if(d.ok===false){event('lead_error',d.slug,{error_code:/^(?:LEAD_[A-Z_]{1,50}|HTTP_\d{3})$/.test(d.code||'')?d.code:'LEAD_CLIENT_NETWORK'});}});
 // No consent prompt or third-party scripts until a valid measurement ID is configured.
 if(ga||ads||ymId){
  const copy={ru:['Разрешить аналитику и измерение рекламы Google','Отключить аналитику и измерение рекламы Google'],uz:['Google tahlili va reklama o‘lchoviga ruxsat berish','Google tahlili va reklama o‘lchovini o‘chirish'],en:['Allow Google analytics and ad measurement','Disable Google analytics and ad measurement']}[lang]||['Allow Google analytics and ad measurement','Disable Google analytics and ad measurement'];
  const providers=[...(ga||ads?['Google']:[]),...(ymId?['Яндекс / Yandex']:[])].join(' + ');
  const labels=ymId?({ru:['Разрешить аналитику и измерение рекламы: '+providers,'Отключить аналитику и измерение рекламы: '+providers],uz:['Tahlil va reklama o‘lchoviga ruxsat: '+providers,'Tahlil va reklama o‘lchovini o‘chirish: '+providers],en:['Allow analytics and ad measurement: '+providers,'Disable analytics and ad measurement: '+providers]}[lang]||['Allow analytics: '+providers,'Disable analytics: '+providers]):copy;
  const btn=document.createElement('button');btn.type='button';btn.className='joy2-measurement-consent';btn.style.cssText='font:inherit;font-size:12px;background:none;border:0;color:inherit;text-decoration:underline;cursor:pointer;padding:8px;';
  const sync=()=>{btn.textContent=labels[consent?1:0];btn.setAttribute('aria-pressed',String(consent));};sync();
  btn.addEventListener('click',()=>{consent=!consent;try{localStorage.setItem(consentKey,consent?'yes':'no');if(!consent)sessionStorage.removeItem(attributionKey);}catch{}sync();if(consent)start();else{if(started){if(ga||ads)window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});location.reload();}}});
  (document.querySelector('footer')||document.body).append(btn);start();
 }
})();
