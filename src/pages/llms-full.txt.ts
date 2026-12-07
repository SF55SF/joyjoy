import { catalogText } from '../lib/joy2-public-catalog';
export const prerender=true;
export function GET(){return new Response(catalogText(true),{headers:{'Content-Type':'text/plain; charset=utf-8'}});}
