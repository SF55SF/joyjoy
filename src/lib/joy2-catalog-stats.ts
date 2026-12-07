// JOY2 V263 — asking prices, not transactions or market estimates.
import { publicCatalog } from './joy2-public-catalog';
import { listings } from '../data/listings';
import { isPublishedProject } from '../../public/js/joyjoy-investment-model.js';
const valid=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n)&&n>0;
function median(a:number[]){const s=[...a].sort((x,y)=>x-y);return s.length?(s[Math.floor((s.length-1)/2)]+s[Math.floor(s.length/2)])/2:null;}
export function catalogStats(){
 const catalog=publicCatalog();
 const rows=['office','retail','warehouse','land'].map(type=>{
  const objects=catalog.filter(p=>p.type===type);
  const lots=objects.flatMap(p=>p.units.length?p.units.map(u=>({area:u.areaSqm,rate:u.pricePerSqmUsd})):[{area:p.areaSqm,rate:valid(p.askingPriceUsd)&&valid(p.areaSqm)?p.askingPriceUsd/p.areaSqm:null}]);
  const rates=lots.map(x=>x.rate).filter(valid),areas=lots.map(x=>x.area).filter(valid);
  return {type,objects:objects.length,lots:lots.length,pricedLots:rates.length,medianUsdSqm:median(rates),minUsdSqm:rates.length?Math.min(...rates):null,maxUsdSqm:rates.length?Math.max(...rates):null,minArea:areas.length?Math.min(...areas):null,maxArea:areas.length?Math.max(...areas):null};
 });
 return {objects:catalog.length,investmentObjects:listings.filter(isPublishedProject).length,rows};
}
