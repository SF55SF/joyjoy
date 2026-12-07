import { publicCatalog } from '../../lib/joy2-public-catalog';
export const prerender=true;
export function GET(){return new Response(JSON.stringify({site:'https://joyjoy.uz',currency:'USD',priceNote:'Null means on request. Prices and availability require confirmation.',properties:publicCatalog()},null,2)+'\n',{headers:{'Content-Type':'application/json; charset=utf-8'}});}
