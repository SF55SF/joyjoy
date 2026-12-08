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
  // JOY2_V49_3_RIGHT_CONSENT: never add a separate item to the footer's flex/grid layout.
  const privacyHost=document.querySelector('footer .joy2-lead-privacy > p');
  const footerText=document.querySelector('footer .jj-footer-disclaimer, footer.j2sp-footer > p, footer > p');
  const settingsHost=privacyHost||footerText;
  if(settingsHost){
   btn.style.cssText='display:inline;font:inherit;font-size:inherit;vertical-align:baseline;background:none;border:0;color:inherit;text-decoration:underline;cursor:pointer;padding:0;margin:0 0 0 .5em;';
   settingsHost.append(btn);
  }else{(document.querySelector('footer')||document.body).append(btn);}
  start();
  // JOY2_V49_2_CATALOG_CONSENT: show only in the catalog, never on the opening film.
  const catalogSections=['catalog','catalog-results'].map(id=>document.getElementById?.(id)).filter(Boolean);
  let choice='';try{choice=localStorage.getItem(consentKey)||'';}catch{}
  if(!consent&&choice!=='no'&&catalogSections.length){
   const words=({ru:{title:'Cookies',text:'Разрешите cookies для аналитики и оценки рекламы ('+providers+').',accept:'Принять',close:'Закрыть без согласия'},uz:{title:'Cookie fayllari',text:'Tahlil va reklama samaradorligini o‘lchash uchun cookie fayllariga ruxsat bering ('+providers+').',accept:'Qabul qilish',close:'Rozilik bermasdan yopish'},en:{title:'Cookies',text:'Allow cookies for analytics and ad measurement ('+providers+').',accept:'Accept',close:'Close without accepting'}})[lang]||{title:'Cookies',text:'Allow cookies for analytics and ad measurement ('+providers+').',accept:'Accept',close:'Close without accepting'};
   const banner=document.createElement('aside');banner.className='joy2-catalog-consent-v492';banner.setAttribute('aria-label',words.title);banner.hidden=true;
   banner.style.cssText='position:fixed;z-index:10000;left:auto;right:var(--joy493-right, 12px);bottom:calc(12px + env(safe-area-inset-bottom, 0px));transform:none;width:min(650px,calc(100% - var(--joy493-right, 12px) - 12px));box-sizing:border-box;padding:12px 14px;align-items:center;gap:10px;flex-wrap:nowrap;background:#f5f4ef;color:#242722;border:1px solid #dedfd6;border-radius:12px;box-shadow:0 6px 24px #0002;font:400 13px/1.4 Arial,sans-serif;display:none;';
   const message=document.createElement('div');message.style.cssText='order:1;flex:1 1 0;min-width:0;overflow-wrap:anywhere;';
   const full=({ru:'Мы используем cookies для улучшения работы сайта, аналитики и оценки эффективности рекламы ('+providers+').',uz:'Saytni yaxshilash, tahlil va reklama samaradorligini baholash uchun cookie fayllaridan foydalanamiz ('+providers+').',en:'We use cookies to improve the site, analyse usage and measure advertising effectiveness ('+providers+').'})[lang]||'We use cookies for analytics and advertising measurement ('+providers+').';
   const description=document.createElement('span');description.textContent=full;message.append(description);
   const accept=document.createElement('button');accept.type='button';accept.textContent=words.accept;accept.style.cssText='font:600 13px/1.2 Arial,sans-serif;color:#20251c;background:#d3ed89;border:0;border-radius:8px;padding:11px 14px;min-height:44px;cursor:pointer;flex:0 0 auto;order:0;white-space:nowrap;';
   const close=document.createElement('button');close.type='button';close.textContent='×';close.title=words.close;close.setAttribute('aria-label',words.close);close.style.cssText='font:400 24px/1 Arial,sans-serif;background:transparent;color:#454942;border:0;min-width:32px;min-height:44px;cursor:pointer;padding:0;flex:0 0 auto;order:2;';
   banner.append(message,accept,close);document.body.append(banner);
   let finished=false,observer=null;
   function hide(){banner.hidden=true;banner.style.display='none';}
   function finish(){if(finished)return;finished=true;observer?.disconnect();window.removeEventListener?.('scroll',check);window.removeEventListener?.('resize',check);hide();banner.remove();}
   function alignRight(){
    const root=document.documentElement,grid=document.getElementById?.('catalog-results')||catalogSections[0];
    const vw=root.clientWidth||window.innerWidth||0,rect=grid?.getBoundingClientRect();
    if(!vw||!rect||!Number.isFinite(rect.right)||rect.width<=0)return;
    const body=document.body,bodyRect=body.getBoundingClientRect?.();
    const scale=body.offsetWidth&&bodyRect?.width>0?bodyRect.width/body.offsetWidth:1;
    const inset=Math.max(12,(vw-rect.right)/Math.max(.01,scale));
    banner.style.setProperty?.('--joy493-right',inset.toFixed(2)+'px');
   }
   function check(){if(finished)return;const vh=document.documentElement.clientHeight||window.innerHeight||0;const visible=catalogSections.some(section=>{const r=section.getBoundingClientRect();return !section.hidden&&r.width>0&&r.height>0&&r.top<vh&&r.bottom>0;});banner.hidden=!visible;banner.style.display=visible?'flex':'none';if(visible)alignRight();}
   accept.addEventListener('click',()=>{finish();if(!consent)btn.click();});
   close.addEventListener('click',()=>{try{localStorage.setItem(consentKey,'no');sessionStorage.removeItem(attributionKey);}catch{}finish();});
   btn.addEventListener('click',finish);
   if(typeof IntersectionObserver==='function'){observer=new IntersectionObserver(check,{threshold:0});catalogSections.forEach(s=>observer.observe(s));}
   else{window.addEventListener('scroll',check,{passive:true});}
   window.addEventListener('resize',check,{passive:true});
   check();
  }
 }
})();
