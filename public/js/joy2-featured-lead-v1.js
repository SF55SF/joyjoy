/* JOY2_V49_1_METRICA */
/* JOY2_V49_MARKETING */
function joy49LeadBody(payload){try{const attribution=window.joy2LeadAttribution?.();if(attribution){const value=JSON.stringify({...payload,attribution});if(new TextEncoder().encode(value).length<=4096)return value;}}catch{}return JSON.stringify(payload);}

/* JOY2_FEATURED_LEAD_V1: extend the real hero card only. */
(()=>{
 const lang=({ru:'ru',uz:'uz',en:'en'})[document.documentElement.lang]||'ru';
 const t={ru:{name:'Ваше имя',phone:'Номер телефона',cta:'Обсудить предложение',before:'Даю согласие на ',link:'обработку персональных данных',after:'',busy:'Отправляем…',ok:'Спасибо! Ваша заявка отправлена.',error:'Не удалось отправить заявку. Попробуйте позже.',invalid:'Укажите имя и корректный номер телефона.',privacy:'Обработка персональных данных',notice:'Имя, телефон, выбранный объект, язык и время согласия используются для ответа на ваш запрос. В заявку также могут включаться рекламные UTM-метки и путь страницы входа для оценки источника обращения. При отдельном согласии используется аналитика Google и/или Яндекс Метрика. Заявка передаётся через Cloudflare и Telegram в закрытую рабочую группу; данные могут обрабатываться за пределами Узбекистана. Доступ должен быть ограничен уполномоченными сотрудниками. Для отзыва согласия или удаления данных обратитесь к представителю JOY², с которым вы общаетесь.'},uz:{name:'Ismingiz',phone:'Telefon raqamingiz',cta:'Taklifni muhokama qilish',before:'',link:'Shaxsiy ma’lumotlarni qayta ishlashga',after:' roziman',busy:'Yuborilmoqda…',ok:'Rahmat! Arizangiz yuborildi.',error:'Ariza yuborilmadi. Keyinroq qayta urinib ko‘ring.',invalid:'Ism va to‘g‘ri telefon raqamini kiriting.',privacy:'Shaxsiy ma’lumotlarni qayta ishlash',notice:'Ism, telefon, tanlangan obyekt, til va rozilik vaqti so‘rovingizga javob berish uchun ishlatiladi. Murojaat manbasini aniqlash uchun UTM belgilari va kirish sahifasi yo‘li ham yuborilishi mumkin. Alohida rozilik bilan Google va/yoki Yandex Metrica tahlili ishlatiladi. Ariza Cloudflare va Telegram orqali yopiq ishchi guruhga yuboriladi; ma’lumotlar O‘zbekistondan tashqarida qayta ishlanishi mumkin. Kirish vakolatli xodimlar bilan cheklanishi kerak. Rozilikni qaytarib olish yoki ma’lumotlarni o‘chirish uchun siz bilan aloqadagi JOY² vakiliga murojaat qiling.'},en:{name:'Your name',phone:'Phone number',cta:'Discuss the offer',before:'I consent to ',link:'personal data processing',after:'',busy:'Sending…',ok:'Thank you! Your request has been sent.',error:'Unable to send your request. Please try again later.',invalid:'Enter your name and a valid phone number.',privacy:'Personal data processing',notice:'Your name, phone number, selected property, language and consent time are used to respond to your enquiry. Campaign UTM tags and entry-page path may also be included to identify the source of the enquiry. Google and/or Yandex Metrica measurement is used only with separate consent. Your request is transferred through Cloudflare and Telegram to a private work group; data may be processed outside Uzbekistan. Access should be restricted to authorized staff. To withdraw consent or request deletion, contact the JOY² representative you are communicating with.'}}[lang];
 const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt)x.textContent=txt;return x;};
 function ensurePrivacy(){let notice=document.getElementById('joy2-lead-privacy');if(!notice){notice=el('details','joy2-lead-privacy');notice.id='joy2-lead-privacy';notice.append(el('summary','',t.privacy),el('p','',t.notice));document.querySelector('footer.jj-bottom > .jj-shell')?.append(notice);}return notice;}
 function enhance(card){
  if(!card||card.querySelector('.joy2-lead-form'))return;
  const main=card.querySelector('.jj-property-card-main');if(!main)return;
  card.classList.add('joy2-featured-lead-card');
  const form=el('form','joy2-lead-form');form.method='post';form.action='/api/lead';form.setAttribute('aria-label',t.cta);
  const field=(name,type,placeholder,path)=>{const label=el('label','joy2-lead-field');const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');const p=document.createElementNS(icon.namespaceURI,'path');p.setAttribute('d',path);icon.append(p);const input=el('input');input.name=name;input.type=type;input.placeholder=placeholder;input.setAttribute('aria-label',name==='name'?t.name:t.phone);input.autocomplete=name==='name'?'name':'tel';input.required=true;input.maxLength=name==='name'?100:32;if(name==='phone')input.inputMode='tel';label.append(icon,input);form.append(label);return input;};
  const name=field('name','text',t.name,'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2z M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8');
  const phone=field('phone','tel','+998 99 630 83 68','M22 16.9v3a2 2 0 0 1-2.2 2 18 18 0 0 1-7.9-2.8 18 18 0 0 1-5.5-5.5 18 18 0 0 1-2.8-7.9A2 2 0 0 1 5.6 3h3a2 2 0 0 1 2 1.7l.6 3a2 2 0 0 1-.6 2.1l-1.3 1.3a14 14 0 0 0 5.5 5.5l1.3-1.3a2 2 0 0 1 2.1-.6l3 .6a2 2 0 0 1 .8 1.6z');
  /* JOY2_MANUAL_PHONE_V9 */
  const phoneField=el('div','joy2-lead-field joy2-manual-phone');
  phone.parentElement.replaceWith(phoneField);
  const code=el('input','joy2-phone-code');code.type='tel';code.inputMode='tel';code.name='country_code';code.autocomplete='tel-country-code';code.required=true;code.maxLength=4;code.defaultValue='+998';code.setAttribute('aria-label',({ru:'Код страны',uz:'Mamlakat kodi',en:'Country code'})[lang]);
  phone.autocomplete='tel-national';phone.placeholder='99 630 83 68';
  phoneField.append(code,phone);
  const phoneNumber=()=>{
    const raw=phone.value.trim().replace(/[\s().-]/g,'');
    if(/^\+[1-9]\d{7,14}$/.test(raw))return raw;
    const prefix=code.value.trim().replace(/^\+/,'');
    if(!/^[1-9]\d{0,2}$/.test(prefix)||!/^\d+$/.test(raw))return '';
    return '+'+prefix+raw;
  };
  const trap=el('input','joy2-lead-trap');trap.name='website';trap.tabIndex=-1;trap.autocomplete='off';trap.setAttribute('aria-hidden','true');form.append(trap);
  const consent=el('p','joy2-lead-consent');const a=el('a','',t.link);a.href='#joy2-lead-privacy';consent.append(t.before,a,t.after);
  const button=el('button','joy2-lead-submit',t.cta);button.type='submit';button.setAttribute('aria-describedby','joy2-lead-consent');consent.id='joy2-lead-consent';
  const status=el('p','joy2-lead-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.hidden=true;form.append(button,consent,status);
  const toast=el('div','joy2-lead-toast');toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');toast.hidden=true;form.append(toast);
  let toastTimer;
  function hideToast(){clearTimeout(toastTimer);toast.hidden=true;toast.textContent='';}
  function showToast(){hideToast();toast.hidden=false;toast.textContent=t.ok;toastTimer=setTimeout(hideToast,4000);}
  const notice=ensurePrivacy();
  a.addEventListener('click',()=>{notice.open=true;});
  form.addEventListener('click',e=>e.stopPropagation());
  form.addEventListener('submit',async e=>{e.preventDefault();e.stopPropagation();if(button.disabled)return;hideToast();status.textContent='';status.hidden=false;const n=name.value.trim(),p=phoneNumber();if(n.length<2||!/^(?:\+?[1-9]\d{7,14})$/.test(p)){status.textContent=t.invalid;return;}button.disabled=true;button.textContent=t.busy;status.hidden=true;try{const r=await fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:joy49LeadBody({name:n,phone:p,slug:card.dataset.slug,lang,website:trap.value,consent:'joy2-lead-v1',turnstileToken:await joy45LeadToken(form)}),signal:AbortSignal.timeout(30000)});const result=await r.json().catch(()=>null);if(!r.ok||!result?.ok){const code=typeof result?.code==='string'&&/^LEAD_[A-Z_]{1,50}$/.test(result.code)?result.code:'HTTP_'+r.status;throw Error(code);}window.dispatchEvent(new CustomEvent('joy2:lead-result',{detail:{ok:true,slug:card.dataset.slug}}));form.reset();showToast();}catch(err){const code=/^(?:LEAD_[A-Z_]{1,50}|HTTP_\d{3})$/.test(err?.message||'')?err.message:'LEAD_CLIENT_NETWORK';window.dispatchEvent(new CustomEvent('joy2:lead-result',{detail:{ok:false,slug:card.dataset.slug,code}}));status.textContent=t.error+' ('+code+')';}finally{status.hidden=!status.textContent;button.disabled=false;button.textContent=t.cta;}});
  main.append(form);
  for(const node of [form,consent,status,button]){
   for(const [key,value] of Object.entries({'box-sizing':'border-box','width':'100%','min-width':'0','max-width':'100%','grid-column':'1 / -1','justify-self':'stretch','align-self':'auto','margin-inline':'0','transform':'none','translate':'none','left':'auto','right':'auto'}))node.style.setProperty(key,value,'important');
  }
  for(const node of [consent,status])for(const [key,value] of Object.entries({'position':'static','white-space':node===consent?'var(--joy31-consent-wrap, nowrap)':'normal','overflow-wrap':node===consent?'var(--joy31-consent-overflow, normal)':'anywhere','word-break':'normal','text-indent':'0','text-align':'center','line-height':'1.4','height':'auto','max-height':'none','padding-inline':'4px','font-size':node===consent?'clamp(8px, 3.2cqi, 11px)':'13px','color':'#606976'}))node.style.setProperty(key,value,'important');
  for(const [key,value] of Object.entries({'color':'#fff','-webkit-text-fill-color':'#fff','background':'#A62E32','text-align':'center','white-space':'normal'}))button.style.setProperty(key,value,'important');
 }
 // JOY2_SHARED_CATEGORY_CATALOG_V12: same footer privacy notice on pages without the featured hero.
 const categoryPrivacy=()=>{if(document.querySelector('main.joy2-category-catalog-v12'))ensurePrivacy();};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',categoryPrivacy,{once:true});else categoryPrivacy();
 window.joy2EnhanceFeaturedLead=enhance;
})();

// JOY2_V45_TURNSTILE: explicitly enabled server-side, invisible widget only.
async function joy45LeadToken(form){
 const response=await fetch('/api/lead/config',{cache:'no-store',signal:AbortSignal.timeout(5000)});if(!response.ok)throw Error('Lead configuration unavailable');const config=await response.json();if(!config.enabled)return '';if(!config.sitekey)throw Error('Lead verification unavailable');
 if(!window.turnstile){if(!window.joy45TurnstileLoading)window.joy45TurnstileLoading=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.async=true;const timer=setTimeout(()=>{s.remove();reject(Error('Verification timed out'));},12000);s.onload=()=>{clearTimeout(timer);window.turnstile?resolve():reject(Error('Verification unavailable'));};s.onerror=()=>{clearTimeout(timer);s.remove();reject(Error('Verification unavailable'));};document.head.append(s);}).catch(e=>{window.joy45TurnstileLoading=null;throw e;});await window.joy45TurnstileLoading;}
 const holder=document.createElement('div');form.append(holder);let widget;try{return await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Verification timed out')),20000);const fail=()=>{clearTimeout(timer);reject(Error('Verification failed'));};widget=window.turnstile.render(holder,{sitekey:config.sitekey,action:'joy2_lead',execution:'execute','response-field':false,callback:token=>{clearTimeout(timer);resolve(token);},'error-callback':fail,'expired-callback':fail,'timeout-callback':fail});window.turnstile.execute(widget);});}finally{if(widget!==undefined)window.turnstile.remove(widget);holder.remove();}
}
