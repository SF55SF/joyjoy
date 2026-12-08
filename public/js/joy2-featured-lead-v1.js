
/* JOY2_FEATURED_LEAD_V1: extend the real hero card only. */
(()=>{
 const lang=({ru:'ru',uz:'uz',en:'en'})[document.documentElement.lang]||'ru';
 const t={ru:{name:'Ваше имя',phone:'Номер телефона',cta:'Получить лучшее предложение',before:'Нажимая кнопку, вы соглашаетесь на ',link:'обработку и трансграничную передачу персональных данных',after:'.',busy:'Отправляем…',ok:'Спасибо! Ваша заявка отправлена.',error:'Не удалось отправить заявку. Попробуйте позже.',invalid:'Укажите имя и корректный номер телефона.',privacy:'Обработка персональных данных',notice:'Имя, телефон, выбранный объект, язык и время согласия используются для ответа на ваш запрос. Заявка передаётся через Cloudflare и Telegram в закрытую рабочую группу; данные могут обрабатываться за пределами Узбекистана. Доступ должен быть ограничен уполномоченными сотрудниками. Для отзыва согласия или удаления данных обратитесь к представителю JOY², с которым вы общаетесь.'},uz:{name:'Ismingiz',phone:'Telefon raqamingiz',cta:'Eng yaxshi taklifni olish',before:'Tugmani bosish orqali ',link:'shaxsiy ma’lumotlarni qayta ishlash va transchegaraviy uzatishga',after:' rozilik bildirasiz.',busy:'Yuborilmoqda…',ok:'Rahmat! Arizangiz yuborildi.',error:'Ariza yuborilmadi. Keyinroq qayta urinib ko‘ring.',invalid:'Ism va to‘g‘ri telefon raqamini kiriting.',privacy:'Shaxsiy ma’lumotlarni qayta ishlash',notice:'Ism, telefon, tanlangan obyekt, til va rozilik vaqti so‘rovingizga javob berish uchun ishlatiladi. Ariza Cloudflare va Telegram orqali yopiq ishchi guruhga yuboriladi; ma’lumotlar O‘zbekistondan tashqarida qayta ishlanishi mumkin. Kirish vakolatli xodimlar bilan cheklanishi kerak. Rozilikni qaytarib olish yoki ma’lumotlarni o‘chirish uchun siz bilan aloqadagi JOY² vakiliga murojaat qiling.'},en:{name:'Your name',phone:'Phone number',cta:'Get the best offer',before:'By clicking the button, you agree to ',link:'personal data processing and cross-border transfer',after:'.',busy:'Sending…',ok:'Thank you! Your request has been sent.',error:'Unable to send your request. Please try again later.',invalid:'Enter your name and a valid phone number.',privacy:'Personal data processing',notice:'Your name, phone number, selected property, language and consent time are used to respond to your enquiry. Your request is transferred through Cloudflare and Telegram to a private work group; data may be processed outside Uzbekistan. Access should be restricted to authorized staff. To withdraw consent or request deletion, contact the JOY² representative you are communicating with.'}}[lang];
 const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt)x.textContent=txt;return x;};
 function enhance(card){
  if(!card||card.querySelector('.joy2-lead-form'))return;
  const main=card.querySelector('.jj-property-card-main');if(!main)return;
  card.classList.add('joy2-featured-lead-card');
  const form=el('form','joy2-lead-form');form.method='post';form.action='/api/lead';form.setAttribute('aria-label',t.cta);
  const field=(name,type,placeholder,path)=>{const label=el('label','joy2-lead-field');const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');const p=document.createElementNS(icon.namespaceURI,'path');p.setAttribute('d',path);icon.append(p);const input=el('input');input.name=name;input.type=type;input.placeholder=placeholder;input.setAttribute('aria-label',name==='name'?t.name:t.phone);input.autocomplete=name==='name'?'name':'tel';input.required=true;input.maxLength=name==='name'?100:32;if(name==='phone')input.inputMode='tel';label.append(icon,input);form.append(label);return input;};
  const name=field('name','text',t.name,'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2z M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8');
  const phone=field('phone','tel','+998 (__) ___-__-__','M22 16.9v3a2 2 0 0 1-2.2 2 18 18 0 0 1-7.9-2.8 18 18 0 0 1-5.5-5.5 18 18 0 0 1-2.8-7.9A2 2 0 0 1 5.6 3h3a2 2 0 0 1 2 1.7l.6 3a2 2 0 0 1-.6 2.1l-1.3 1.3a14 14 0 0 0 5.5 5.5l1.3-1.3a2 2 0 0 1 2.1-.6l3 .6a2 2 0 0 1 .8 1.6z');
  /* JOY2_INTL_PHONE_V6 */
  const oldPhoneField=phone.parentElement;
  const phoneField=el('div','joy2-lead-field joy2-intl-phone');
  oldPhoneField.replaceWith(phoneField);phoneField.append(phone);
  let iti=null;
  const phoneNumber=()=>{
    const raw=phone.value.trim().replace(/[\s()-]/g,'');
    if(!raw)return '';
    if(iti){
      if(window.intlTelInput.utils){try{return iti.isValidNumber()?iti.getNumber():'';}catch{return '';}}
      if(raw.startsWith('+'))return raw;
      return '+'+iti.getSelectedCountryData().dialCode+raw;
    }
    return raw.startsWith('+')?raw:'+998'+raw;
  };
  const trap=el('input','joy2-lead-trap');trap.name='website';trap.tabIndex=-1;trap.autocomplete='off';trap.setAttribute('aria-hidden','true');form.append(trap);
  const consent=el('p','joy2-lead-consent');const a=el('a','',t.link);a.href='#joy2-lead-privacy';consent.append(t.before,a,t.after);
  const button=el('button','joy2-lead-submit',t.cta);button.type='submit';button.setAttribute('aria-describedby','joy2-lead-consent');consent.id='joy2-lead-consent';
  const status=el('p','joy2-lead-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.hidden=true;form.append(button,consent,status);
  const toast=el('div','joy2-lead-toast');toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');toast.hidden=true;form.append(toast);
  let toastTimer;
  function hideToast(){clearTimeout(toastTimer);toast.hidden=true;toast.textContent='';}
  function showToast(){hideToast();toast.hidden=false;toast.textContent=t.ok;toastTimer=setTimeout(hideToast,4000);}
  let notice=document.getElementById('joy2-lead-privacy');if(!notice){notice=el('details','joy2-lead-privacy');notice.id='joy2-lead-privacy';notice.append(el('summary','',t.privacy),el('p','',t.notice));document.querySelector('footer.jj-bottom > .jj-shell')?.append(notice);}
  a.addEventListener('click',()=>{notice.open=true;});
  form.addEventListener('click',e=>e.stopPropagation());
  form.addEventListener('submit',async e=>{e.preventDefault();e.stopPropagation();if(button.disabled)return;hideToast();status.textContent='';status.hidden=false;const n=name.value.trim(),p=phoneNumber();if(n.length<2||!/^(?:\+?[1-9]\d{7,14})$/.test(p)){status.textContent=t.invalid;return;}button.disabled=true;button.textContent=t.busy;status.hidden=true;try{const r=await fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:n,phone:p,slug:card.dataset.slug,lang,website:trap.value,consent:'joy2-lead-v1'}),signal:AbortSignal.timeout(30000)});const result=await r.json().catch(()=>null);if(!r.ok||!result?.ok){const code=typeof result?.code==='string'&&/^LEAD_[A-Z_]{1,50}$/.test(result.code)?result.code:'HTTP_'+r.status;throw Error(code);}form.reset();if(iti)iti.setCountry('uz');showToast();}catch(err){const code=/^(?:LEAD_[A-Z_]{1,50}|HTTP_\d{3})$/.test(err?.message||'')?err.message:'LEAD_CLIENT_NETWORK';status.textContent=t.error+' ('+code+')';}finally{status.hidden=!status.textContent;button.disabled=false;button.textContent=t.cta;}});
  main.append(form);
  if(typeof window.intlTelInput==='function'){
    try{
      const names=new Intl.DisplayNames([lang],{type:'region'});
      const i18n=Object.fromEntries(window.intlTelInput.getCountryData().map(c=>[c.iso2,names.of(c.iso2.toUpperCase())]));
      Object.assign(i18n,lang==='ru'?{searchPlaceholder:'Поиск страны',zeroSearchResults:'Ничего не найдено',oneSearchResult:'Найдена 1 страна',multipleSearchResults:'Найдено стран: ${count}'}:lang==='uz'?{searchPlaceholder:'Mamlakatni qidirish',zeroSearchResults:'Natija topilmadi'}:{});
      phone.placeholder='';
      iti=window.intlTelInput(phone,{initialCountry:'uz',separateDialCode:true,nationalMode:false,countrySearch:true,formatAsYouType:true,autoPlaceholder:'aggressive',validationNumberTypes:null,dropdownContainer:document.body,i18n,loadUtils:()=>import('/vendor/intl-tel-input-25.3.1/js/utils.js')});
      iti.promise?.catch(()=>{});
    }catch(e){phone.placeholder='+998 90 123 45 67';}
  }
  for(const node of [form,consent,status,button]){
   for(const [key,value] of Object.entries({'box-sizing':'border-box','width':'100%','min-width':'0','max-width':'100%','grid-column':'1 / -1','justify-self':'stretch','align-self':'auto','margin-inline':'0','transform':'none','translate':'none','left':'auto','right':'auto'}))node.style.setProperty(key,value,'important');
  }
  for(const node of [consent,status])for(const [key,value] of Object.entries({'position':'static','white-space':'normal','overflow-wrap':'anywhere','word-break':'normal','text-indent':'0','text-align':'center','line-height':'1.4','height':'auto','max-height':'none','padding-inline':'4px','font-size':node===consent?'11px':'13px','color':'#606976'}))node.style.setProperty(key,value,'important');
  for(const [key,value] of Object.entries({'color':'#fff','-webkit-text-fill-color':'#fff','background':'#d7192d','text-align':'center','white-space':'normal'}))button.style.setProperty(key,value,'important');
 }
 window.joy2EnhanceFeaturedLead=enhance;
})();
