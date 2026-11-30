(function(root){
'use strict';
const normalize=value=>String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function filterProducts(products,query='',category='',sort='default'){
 const normalized=normalize(query),exact=products.find(p=>normalize(p.code)===normalized);
 if(exact)return !category||exact.category===category?[exact]:[];
 const words=normalized.split(/\s+/).filter(Boolean);
 const result=products.filter(p=>(!category||p.category===category)&&words.every(w=>normalize(p.name+' '+p.code+' '+p.category+' '+p.sub).includes(w)));
 if(sort==='az'||sort==='za')result.sort((a,b)=>a.name.localeCompare(b.name,'es')*(sort==='az'?1:-1));
 return result;
}
function cleanCart(value,products){
 if(!Array.isArray(value))return [];
 const valid=new Set(products.map(p=>p.code)),items=new Map();
 value.forEach(i=>{if(i&&valid.has(i.code)&&Number.isInteger(i.qty)&&i.qty>0){items.set(i.code,Math.min(99,(items.get(i.code)||0)+i.qty));}});
 return [...items].map(([code,qty])=>({code,qty}));
}
function nightAt(date,timeZone='America/Santiago'){
 const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone,hour:'2-digit',hourCycle:'h23'}).format(date));
 return hour>=23||hour<9;
}
function deliveryEstimate(amount,commune,data,date=new Date()){
 if(amount===null||amount===''||!Number.isSafeInteger(Number(amount))||Number(amount)<=0)return null;
 const base=Number(amount),night=nightAt(date,data.timeZone),surcharge=night?Math.round(base*data.nightRate):0;
 return {base,night,surcharge,total:base+surcharge,covered:data.communes.includes(commune),free:data.communes.includes(commune)&&base>=data.freeShippingFrom};
}
function quoteText(cart,products,commune,notes){
 const index=new Map(products.map(p=>[p.code,p]));
 return ['Hola, quisiera cotizar estos productos:',...cleanCart(cart,products).map(i=>`${i.qty} × ${index.get(i.code).name} (${i.code})`),`Comuna: ${commune}`,notes.trim()?`Detalles: ${notes.trim()}`:'','Por favor confirmar precio, marca, disponibilidad y costo/horario de entrega.'].filter(Boolean).join('\n');
}
const api={normalize,filterProducts,cleanCart,nightAt,deliveryEstimate,quoteText};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CatalogCore=api;
})(typeof window!=='undefined'?window:globalThis);
