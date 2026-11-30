'use strict';
(()=>{
const data=JSON.parse(document.getElementById('store-data').textContent),C=CatalogCore,products=data.products,index=new Map(products.map(p=>[p.code,p]));
const $=id=>document.getElementById(id),esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 tool:'<path d="m14 6 4-4a6 6 0 0 0-8 8L3 17a3 3 0 0 0 4 4l7-7a6 6 0 0 0 8-8l-4 4z"/>',
 drill:'<path d="M3 4h13v7H3zM16 6h5m-5 3h5M5 11v9h5v-9M3 20h9M11 4V2"/>',
 bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',
 pipe:'<path d="M3 3h7v6h5a6 6 0 0 1 6 6v6h-7v-6h-4a7 7 0 0 1-7-7zM1 3h11m2 18h9"/>',
 lock:'<rect x="4" y="10" width="16" height="12" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v3"/>',
 paint:'<rect x="3" y="3" width="15" height="6" rx="2"/><path d="M18 6h3v6h-9v3m-2 0h4v7h-4z"/>',
 leaf:'<path d="M20 3C8 1 2 8 5 15s17 5 15-12ZM3 22l12-12m-5 5v-5m0 5h5"/>',
 bag:'<path d="M5 7h14l2 14H3zM8 7V5a4 4 0 0 1 8 0v2"/>',
 truck:'<path d="M1 5h13v12H1zM14 9h5l4 5v3h-9M19 9v5h4"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/>',
 chat:'<path d="M21 11a9 9 0 0 1-13 8l-6 2 2-6A9 9 0 1 1 21 11z"/><path d="M8 7c0 5 4 8 8 8l1-2-3-1-1 1-3-3 1-1-1-3z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',
 close:'<path d="m5 5 14 14M19 5 5 19"/>',
 menu:'<path d="M3 5h18M3 12h18M3 19h18"/>'
};
const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.tool}</svg>`;
const categoryInfo={
 'Herramientas manuales':['Manuales','tool'],
 'Herramientas eléctricas y accesorios':['Eléctricas','drill'],
 'Electricidad':['Electricidad','bolt'],
 'Gasfitería':['Gasfitería','pipe'],
 'Quincallería':['Quincallería','lock'],
 'Pintura y adhesivos':['Pintura y adhesivos','paint'],
 'Jardín y protección':['Jardín y protección','leaf']
};
const categories=Object.keys(categoryInfo),money=n=>new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(n);
function fillIcons(root=document){root.querySelectorAll('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon));}
fillIcons();
$('year').textContent=new Date().getFullYear();
const communes=[...data.communes].sort((a,b)=>a.localeCompare(b,'es'));
['delivery-commune','contact-commune','cart-commune'].forEach(id=>{const node=$(id);node.innerHTML=communes.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')+'<option value="Otra comuna">Otra comuna (consultar cobertura)</option>';node.value='Cerrillos';});
$('commune-list').innerHTML=communes.map(c=>`<span>${esc(c)}</span>`).join('');
$('category-select').insertAdjacentHTML('beforeend',categories.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join(''));
$('category-grid').innerHTML=categories.map(c=>`<button class="category-tile" data-category="${esc(c)}">${icon(categoryInfo[c][1])}<b>${esc(categoryInfo[c][0])}</b><small>${products.filter(p=>p.category===c).length} productos</small></button>`).join('');
const photo=p=>`<img src="${esc(p.image)}" alt="Foto referencial de ${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer"><span class="product-image-fallback">${icon(categoryInfo[p.category][1])}<small>Imagen no disponible</small></span>`;
const card=p=>`<article class="product-card"><button class="product-visual" data-detail="${p.code}" aria-label="Ver ${esc(p.name)}">${photo(p)}</button><div class="product-body"><div class="product-meta"><span>${esc(categoryInfo[p.category][0])}</span><span>${p.code}</span></div><h3><button data-detail="${p.code}">${esc(p.name)}</button></h3><div class="product-price">Consultar precio</div><div class="product-footer"><button class="add-product" data-add="${p.code}" aria-label="Agregar ${esc(p.name)} a la cotización">${icon('plus')} Cotizar</button></div><div class="reference-note">Foto referencial</div></div></article>`;
function imageErrors(root){root.querySelectorAll('.product-visual img').forEach(img=>{img.addEventListener('error',()=>img.parentElement.classList.add('failed'));if(img.complete&&!img.naturalWidth)img.parentElement.classList.add('failed');});}
const featured=['HM-001','HM-020','E-001','P-011'].map(code=>index.get(code));
$('featured-grid').innerHTML=featured.map(card).join('');imageErrors($('featured-grid'));
let limit=24;
function renderCatalog(){
 const filtered=C.filterProducts(products,$('search').value,$('category-select').value,$('sort-select').value),shown=filtered.slice(0,limit);
 $('product-grid').innerHTML=shown.length?shown.map(card).join(''):'<div class="no-results"><b>No encontramos ese producto.</b><br>Prueba otro nombre o código, o consúltanos por WhatsApp.</div>';
 $('results-count').textContent=`${shown.length} de ${filtered.length} productos${filtered.length!==products.length?' · catálogo completo: 130':''}`;
 $('load-more').hidden=limit>=filtered.length;
 $('reset-filters').hidden=!$('search').value&&!$('category-select').value&&$('sort-select').value==='default';
 document.querySelectorAll('[data-category]').forEach(n=>{const active=n.dataset.category===$('category-select').value;n.classList.toggle('active',active);n.setAttribute('aria-pressed',String(active));});imageErrors($('product-grid'));
}
['search','category-select','sort-select'].forEach(id=>$(id).addEventListener(id==='search'?'input':'change',()=>{limit=24;renderCatalog();}));
$('load-more').addEventListener('click',()=>{limit+=24;renderCatalog();});
$('reset-filters').addEventListener('click',()=>{$('search').value='';$('category-select').value='';$('sort-select').value='default';limit=24;renderCatalog();});
$('category-grid').addEventListener('click',e=>{const n=e.target.closest('[data-category]');if(n){$('category-select').value=n.dataset.category;$('search').value='';limit=24;renderCatalog();$('catalogo').scrollIntoView({behavior:'smooth'});}});
renderCatalog();
const storageKey='ferreteria247-catalogo-v2';let cart=[];
try{cart=C.cleanCart(JSON.parse(localStorage.getItem(storageKey)||'[]'),products);}catch{}
let toastTimer;
function toast(text){$('toast').textContent=text;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2600);}
function persistCart(){try{localStorage.setItem(storageKey,JSON.stringify(cart));}catch{}renderCart();}
function renderCart(){
 $('cart-count').textContent=cart.reduce((n,i)=>n+i.qty,0);
 $('cart-items').innerHTML=cart.length?cart.map(i=>{const p=index.get(i.code);return `<div class="cart-item"><img src="${esc(p.image)}" alt="" loading="lazy" referrerpolicy="no-referrer"><div><h3>${esc(p.name)}</h3><small>${p.code} · Precio a confirmar</small><div class="cart-item-controls"><button class="qty-button" data-qty="${p.code}" data-change="-1" aria-label="Reducir cantidad de ${esc(p.name)}">−</button><span aria-label="Cantidad">${i.qty}</span><button class="qty-button" data-qty="${p.code}" data-change="1" ${i.qty>=99?'disabled':''} aria-label="Aumentar cantidad de ${esc(p.name)}">+</button><button class="remove-item" data-remove="${p.code}">Quitar</button></div></div></div>`;}).join(''):'<div class="cart-empty">Tu lista está vacía.<br>Agrega productos del catálogo para cotizarlos.</div>';
 $('cart-items').querySelectorAll('img').forEach(img=>{img.onerror=()=>img.style.visibility='hidden';});
 $('send-quote').disabled=!cart.length;
}
function addProduct(code){if(!index.has(code))return;const existing=cart.find(i=>i.code===code);if(existing){if(existing.qty>=99){toast('Máximo 99 unidades por producto. Consulta cantidades mayores.');return;}existing.qty++;}else cart.push({code,qty:1});persistCart();toast('Producto agregado a tu cotización');}
renderCart();
let currentDialog=null,previousFocus=null;
const background=[document.querySelector('header'),document.querySelector('main'),document.querySelector('footer'),document.querySelector('.floating-wa'),document.querySelector('.topline')];
function closeDialog(){if(!currentDialog)return;currentDialog.hidden=true;currentDialog=null;$('overlay').hidden=true;document.body.classList.remove('locked');background.forEach(n=>n.inert=false);if(previousFocus&&previousFocus.isConnected)previousFocus.focus();}
function openDialog(id){if(currentDialog)closeDialog();previousFocus=document.activeElement;currentDialog=$(id);currentDialog.hidden=false;$('overlay').hidden=false;document.body.classList.add('locked');background.forEach(n=>n.inert=true);currentDialog.querySelector('button,input,select,a,textarea')?.focus();}
$('open-cart').addEventListener('click',()=>openDialog('cart-drawer'));$('overlay').addEventListener('click',closeDialog);
document.querySelectorAll('[data-close]').forEach(n=>n.addEventListener('click',closeDialog));
document.addEventListener('keydown',e=>{if(!currentDialog)return;if(e.key==='Escape'){closeDialog();return;}if(e.key==='Tab'){const nodes=[...currentDialog.querySelectorAll('button:not(:disabled),a[href],input,select,textarea,[tabindex="0"]')].filter(n=>n.getClientRects().length);const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
function productDetail(code){const p=index.get(code);if(!p)return;$('product-detail').innerHTML=`<div class="product-detail"><div class="product-visual" style="height:300px;border-radius:12px">${photo(p)}</div><div class="detail-info"><small>${esc(p.category)} · ${p.code}</small><h2 id="detail-title">${esc(p.name)}</h2><p class="detail-price">Consultar precio</p><p>Consulta la marca, el modelo y la disponibilidad para este producto.</p><button class="btn btn-primary" data-add="${p.code}">${icon('plus')} Agregar a mi cotización</button><p class="detail-photo-note">Imagen referencial: confirma medidas y presentación antes de comprar.</p></div></div>`;imageErrors($('product-detail'));openDialog('product-modal');}
document.addEventListener('click',e=>{const add=e.target.closest('[data-add]'),detail=e.target.closest('[data-detail]'),remove=e.target.closest('[data-remove]'),qty=e.target.closest('[data-qty]');if(add)addProduct(add.dataset.add);if(detail)productDetail(detail.dataset.detail);if(remove){cart=cart.filter(i=>i.code!==remove.dataset.remove);persistCart();}if(qty){const item=cart.find(i=>i.code===qty.dataset.qty);if(item){item.qty+=Number(qty.dataset.change);cart=cart.filter(i=>i.qty>0);persistCart();}}});
const waURL=message=>`https://wa.me/${data.phone}?text=${encodeURIComponent(message)}`;
function openWhatsApp(message){const a=document.createElement('a');a.href=waURL(message);a.target='_blank';a.rel='noopener';document.body.append(a);a.click();a.remove();}
document.querySelectorAll('[data-wa]').forEach(n=>n.href=waURL('Hola, quisiera consultar por productos de Ferretería 24/7.'));
$('send-quote').addEventListener('click',()=>{if(cart.length)openWhatsApp(C.quoteText(cart,products,$('cart-commune').value,$('cart-notes').value));});
$('contact-form').addEventListener('submit',e=>{e.preventDefault();const name=$('contact-name').value.trim(),message=$('contact-message').value.trim();if(!name||!message){toast('Escribe tu nombre y un mensaje.');return;}openWhatsApp(`Hola, soy ${name}.\nComuna: ${$('contact-commune').value}.\n${message}`);});
function updateDelivery(){
 const night=C.nightAt(new Date(),data.timeZone);$('business-status').textContent=night?'WhatsApp 24/7 · Atención nocturna con recargo del 15%':'Local 09:00–23:00 · WhatsApp las 24 horas';
 const amount=$('delivery-amount').value,commune=$('delivery-commune').value,result=C.deliveryEstimate(amount,commune,data);
 let info=`Envío gratis desde <strong>${money(data.freeShippingFrom)}</strong> en comunas con cobertura. Ingresa un monto para revisar la condición.`;
 if(commune==='Otra comuna'&&!result)info='Consulta por WhatsApp si tu comuna tiene cobertura.';
 if(result)info=`${result.free?'<strong>Tu monto cumple para envío gratis.</strong>':result.covered?'Costo de envío: a confirmar por WhatsApp.':'Cobertura y costo de envío: a confirmar.'}<br>Productos: ${money(result.base)}${result.night?` + recargo nocturno 15%: ${money(result.surcharge)}<br>Total referencial de productos: ${money(result.total)}`:''}`;
 if(amount&&!result)info='Ingresa un monto válido en pesos chilenos, sin decimales.';
 $('delivery-estimate').innerHTML=info;$('delivery-wa').href=waURL(`Hola, quisiera consultar un despacho a ${commune}.${result?` Monto cotizado en productos: ${money(result.base)}.`:''} Por favor confirmar cobertura, costo y horario.`);
}
$('delivery-amount').addEventListener('input',updateDelivery);$('delivery-commune').addEventListener('change',updateDelivery);updateDelivery();setInterval(updateDelivery,60000);
$('menu-trigger').addEventListener('click',()=>{const open=$('navigation').classList.toggle('open');$('menu-trigger').setAttribute('aria-expanded',String(open));$('menu-trigger').setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');});
$('navigation').querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{$('navigation').classList.remove('open');$('menu-trigger').setAttribute('aria-expanded','false');}));
const terms={conditions:`<h2 id="terms-title">Condiciones de compra</h2><h3>Cotización y productos</h3><p>Este catálogo permite solicitar una cotización. Los precios, marcas, modelos, medidas, disponibilidad y plazo de entrega se confirman por WhatsApp antes de acordar una compra. Las fotos son referenciales y pueden variar respecto del artículo disponible.</p><h3>Horarios y recargo nocturno</h3><p>El local atiende todos los días de 09:00 a 23:00. WhatsApp está disponible las 24 horas. Entre las 23:00 y las 09:00, hora de Santiago de Chile, se aplica un recargo de atención del 15% sobre el valor base de los productos. Confirma su aplicación en tu cotización.</p><h3>Despacho</h3><p>Envío gratis desde $50.000 en productos, calculado antes del recargo nocturno, en comunas con cobertura. Para otros montos o comunas, costo, disponibilidad y horario se confirman por WhatsApp.</p><h3>Boleta y cambios</h3><p>Solicita tu boleta al comprar. El comercio ofrece cambios dentro de 7 días para productos sin uso y con su empaque original. Esta política comercial no limita los derechos que otorga la legislación chilena, incluida la garantía legal cuando corresponda.</p>`,privacy:`<h2 id="terms-title">Privacidad</h2><h3>Tu lista de cotización</h3><p>Los códigos y cantidades de tu lista se guardan en este navegador para que puedas continuar después. Puedes quitar los productos de la lista o borrar los datos del sitio desde tu navegador.</p><h3>Contacto por WhatsApp</h3><p>Los formularios preparan un mensaje y abren WhatsApp. Tú decides si lo envías. No almacenamos en esta página tu nombre ni los mensajes del formulario. Al continuar, se aplican las condiciones de WhatsApp.</p><h3>Servicios externos</h3><p>Las imágenes referenciales y las fuentes pueden cargarse desde sitios externos. El enlace de ubicación abre Google Maps. Estos servicios pueden recibir datos técnicos de conexión según sus políticas de privacidad.</p>`};
document.querySelectorAll('[data-terms]').forEach(n=>n.addEventListener('click',()=>{$('terms-content').innerHTML=terms[n.dataset.terms];openDialog('terms-modal');}));
})();
