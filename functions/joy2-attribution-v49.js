// JOY2_V49: bounded, allowlisted attribution for Telegram. Never forward raw query strings.
export const keys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
export function cleanTag(value){
 if(typeof value!=='string')return '';
 const s=value.normalize('NFKC').trim();
 if(!s||s.length>64||!/^[-\p{L}\p{N}_. +/]+$/u.test(s)||/\d(?:[ .+-]*\d){6,}/.test(s)||/https?:|www\./i.test(s))return '';
 return s;
}
export function cleanEntry(value){
 if(typeof value!=='string'||value.length>200)return '';
 return /^\/(?:[a-z0-9-]+\/)*$/.test(value)&&!/^\/(?:admin|admin-login|api)(?:\/|$)/.test(value)?value:'';
}
export function attributionLines(input){
 if(!input||typeof input!=='object'||Array.isArray(input))return [];
 const lines=[];
 for(const k of keys){const v=cleanTag(input[k]);if(v)lines.push(k+': '+v);}
 const entry=cleanEntry(input.entry);if(entry)lines.push('Страница входа: '+entry);
 return lines;
}
