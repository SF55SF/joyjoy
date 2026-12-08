/* JOY2_V49_MARKETING: optional consent-based analytics; no personal form fields sent. */
(()=>{
 const script=document.currentScript;
 const lang=document.documentElement.lang.slice(0,2);
 const ga=/^G-[A-Z0-9]{4,20}$/.test(script?.dataset.ga4||'')?script.dataset.ga4:'';
 const ads=/^AW-\d{5,20}$/.test(script?.dataset.ads||'')&&/^[A-Za-z0-9_-]{1,100}$/.test(script?.dataset.label||'')?script.dataset.ads:'';
 const label=script?.dataset.label||'';
 const keys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
 const cleanTag=value=>{if(typeof value!=='string')return '';const s=value.normalize('NFKC').trim();return s&&s.length<=64&&/^[-\p{L}\p{N}_. +/]+$/u.test(s)&&!/\d(?:[ .+-]*\d){6,}/.test(s)&&!/https?:|www\./i.test(s)?s:'';};
 const cleanEntry=value=>typeof value==='string'&&value.length<=200&&/^\/(?:[a-z0-9-]+\/)*$/.test(value)&&!/^\/(?:admin|admin-login|api)(?:\/|$)/.test(value)?value:'';
 const entry=cleanEntry(location.pathname.endsWith('/')?location.pathname:location.pathname+'/');
 const current={entry};const params=new URLSearchParams(location.search);
 for(const k of keys){const v=cleanTag(params.get(k));if(v)current[k]=v;}
 const consentKey='joy2-measurement-consent-v49',attributionKey='joy2-attribution-v49';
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
 function event(name,slug,extra={}){if(!consent||!started||!ga)return;const safe=slugSafe(slug);window.gtag('event',name,{...(safe?{property_slug:safe}:{}),language:lang,...extra,send_to:ga});}
 function start(){
  if(!consent||started||(!ga&&!ads))return;started=true;attribution();
  window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
  window.gtag('consent','default',{analytics_storage:ga?'granted':'denied',ad_storage:ads?'granted':'denied',ad_user_data:ads?'granted':'denied',ad_personalization:'denied'});
  window.gtag('set',{page_location:location.origin+(entry||'/'),page_referrer:'',allow_google_signals:false,allow_ad_personalization_signals:false});
  window.gtag('js',new Date());
  if(ga){window.gtag('config',ga,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});event('page_view','');if(slugFromPath())event('view_property',slugFromPath());}
  if(ads)window.gtag('config',ads,{send_page_view:false,allow_ad_personalization_signals:false});
  const tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(ga||ads);document.head.append(tag);
 }
 const seen=new WeakSet();
 document.addEventListener('focusin',e=>{const form=e.target.closest?.('.joy2-lead-form');if(form&&!seen.has(form)){seen.add(form);event('lead_form_start',form.closest('[data-slug]')?.dataset.slug);}});
 document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');const slug=slugSafe(e.target.closest?.('[data-slug]')?.dataset.slug)||slugFromPath();if(e.target.closest?.('[data-j2sp-open]'))event('view_investment',slug);if(e.target.closest?.('[data-jj-investment-print]'))event('open_pdf',slug);if(a){if(a.protocol==='tel:')event('click_phone',slug);else if(a.protocol==='https:'&&['t.me','telegram.me','www.t.me','www.telegram.me'].includes(a.hostname))event('click_telegram',slug);}},true);
 window.addEventListener('joy2:lead-result',e=>{const d=e.detail||{};if(d.ok===true){event('generate_lead',d.slug);if(consent&&started&&ads)window.gtag('event','conversion',{send_to:ads+'/'+label});}else if(d.ok===false){event('lead_error',d.slug,{error_code:/^(?:LEAD_[A-Z_]{1,50}|HTTP_\d{3})$/.test(d.code||'')?d.code:'LEAD_CLIENT_NETWORK'});}});
 // No consent prompt or third-party scripts until a valid measurement ID is configured.
 if(ga||ads){
  const copy={ru:['Разрешить аналитику и измерение рекламы Google','Отключить аналитику и измерение рекламы Google'],uz:['Google tahlili va reklama o‘lchoviga ruxsat berish','Google tahlili va reklama o‘lchovini o‘chirish'],en:['Allow Google analytics and ad measurement','Disable Google analytics and ad measurement']}[lang]||['Allow Google analytics and ad measurement','Disable Google analytics and ad measurement'];
  const btn=document.createElement('button');btn.type='button';btn.className='joy2-measurement-consent';btn.style.cssText='font:inherit;font-size:12px;background:none;border:0;color:inherit;text-decoration:underline;cursor:pointer;padding:8px;';
  const sync=()=>{btn.textContent=copy[consent?1:0];btn.setAttribute('aria-pressed',String(consent));};sync();
  btn.addEventListener('click',()=>{consent=!consent;try{localStorage.setItem(consentKey,consent?'yes':'no');if(!consent)sessionStorage.removeItem(attributionKey);}catch{}sync();if(consent)start();else{if(started){window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});location.reload();}}});
  (document.querySelector('footer')||document.body).append(btn);start();
 }
})();
