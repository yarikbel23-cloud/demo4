'use strict';
const $ = selector => document.querySelector(selector);
const money = amount => new Intl.NumberFormat('uk-UA').format(amount) + ' ₴';
const products = new Map(inventory.map(p => [p.id,p]));
const cartKey = 'rayon.demo.cart.v1';
const dialog = $('#shopDialog');
const dialogBody = $('#dialogBody');
const chosen = new Map();
let category = 'Усі';
let activeCapsule = null;
let onlySaved = false;
let savedIds = new Set();
try {
  const storedIds = JSON.parse(localStorage.getItem('rayon.saved.v1'));
  if (Array.isArray(storedIds)) savedIds = new Set(storedIds.filter(id => products.has(id)));
} catch {}
let cart = [];
let returnFocus;
try {
  const saved = JSON.parse(localStorage.getItem(cartKey));
  if (Array.isArray(saved)) cart = saved.filter(line => line && products.get(line.id)?.sizes.includes(line.size) && Number.isInteger(line.qty) && line.qty > 0 && line.qty <= 99);
} catch { /* Демо також працює, коли сховище вимкнене. */ }
function saveCart() {
  try { localStorage.setItem(cartKey,JSON.stringify(cart)); } catch {}
  $('#count').textContent = cart.reduce((total,line) => total + line.qty,0);
}
const categories = ['Усі', ...new Set(inventory.map(p => p.category))];
$('#categories').innerHTML = categories.map(c => '<button class="chip" data-category="'+c+'" aria-pressed="'+(c===category)+'">'+c+'</button>').join('');
function productCard(p) {
  const sizes = p.sizes.map(s => `<button class="sizeBtn" data-size="${s}" aria-pressed="${chosen.get(p.id)===s}" aria-label="Розмір ${s}">${s}</button>`).join('');
  return `<article class="card" data-id="${p.id}"><div class="photo"><button class="inspect" data-inspect="${p.id}" aria-label="Розглянути ${p.name}"><img src="assets/${p.image}.jpg" loading="lazy" alt="${p.alt}"><span class="quickLabel">Швидкий перегляд</span></button><button class="heart" data-save="${p.id}" aria-label="Зберегти ${p.name}" aria-pressed="${savedIds.has(p.id)}">${savedIds.has(p.id)?"♥":"♡"}</button><span class="tag">${p.category}</span></div><h3>${p.name}</h3><div class="sub">${p.color}</div><p class="price">${money(p.price)}</p><div class="sizes" role="group" aria-label="Розмір для товару ${p.name}">${sizes}</div><button class="add">Додати в кошик</button><p class="note sizeHint" role="status" hidden>Спершу обери розмір.</p></article>`;
}
function renderCatalog() {
  const size = $('#filterSize').value;
  const query = $('#query').value.trim().toLocaleLowerCase('uk');
  const order = $('#sort').value;
  const list = inventory.filter(p => (!activeCapsule || activeCapsule.ids.includes(p.id)) && (!onlySaved || savedIds.has(p.id)) && (category==='Усі'||category===p.category) && (!size||p.sizes.includes(size)) && (p.name+' '+p.color+' '+p.category).toLocaleLowerCase('uk').includes(query));
  if (order!=='default') list.sort((a,b) => order==='asc' ? a.price-b.price : b.price-a.price);
  $('#savedDot').hidden=!savedIds.size;
  $('#savedFilter').setAttribute('aria-pressed',String(onlySaved));
  const caption = [activeCapsule?.name, onlySaved?'Збережені речі':''].filter(Boolean).join(' / ');
  $('#selection').hidden=!caption;
  $('#selection').innerHTML=caption ? caption+' <button class="reset" aria-label="Показати весь каталог">×</button>':'';
  $('#results').textContent = 'Моделей: '+list.length;
  $('#grid').innerHTML = list.length ? list.map(productCard).join('') : '<div class="empty"><h3>За цим запитом речей немає</h3><button class="textBtn reset">Скинути фільтри</button></div>';
  document.querySelectorAll('.chip').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.category===category)));
}
function resetFilters() {
  category='Усі';
  activeCapsule=null;onlySaved=false;
  $('#query').value='';
  $('#sort').value='default';
  $('#filterSize').value='';
  renderCatalog();
}
function toggleFilters(open) {
  $('#filterPanel').hidden=!open;
  $('#filterToggle').setAttribute('aria-expanded',String(open));
}
$('#categories').onclick=e=>{if(e.target.dataset.category){category=e.target.dataset.category;renderCatalog()}};
$('#query').oninput=renderCatalog;
$('#filterSize').onchange=renderCatalog;
$('#sort').onchange=renderCatalog;
$('#filterToggle').onclick=()=>toggleFilters($('#filterPanel').hidden);
$('.searchButton').onclick=()=>{toggleFilters(true);$('#collection').scrollIntoView();$('#query').focus()};
$('#lookShop').onclick=()=>{resetFilters();$('#collection').scrollIntoView();$('.chip').focus({preventScroll:true})};
document.addEventListener('click',e=>{if(e.target.closest('.reset')) resetFilters()});
$('#grid').onclick=e=>{
  const card=e.target.closest('.card');
  if (!card) return;
  const id=card.dataset.id;
  if (e.target.dataset.size) {
    chosen.set(id,e.target.dataset.size);
    card.querySelectorAll('.sizeBtn').forEach(b=>b.setAttribute('aria-pressed',String(b===e.target)));
    card.querySelector('.sizeHint').hidden=true;
  }
  if (!e.target.matches('.add')) return;
  const size=chosen.get(id);
  if (!size) {card.querySelector('.sizeHint').hidden=false;card.querySelector('.sizeBtn').focus();return}
  addVariant(id,size);
};
function addVariant(id,size){
  addVariants([{id,size}]);
}
function addVariants(variants){
 for (const {id,size} of variants) {
  const line=cart.find(x=>x.id===id && x.size===size);
  if (line) line.qty=Math.min(99,line.qty+1);
  else cart.push({id,size,qty:1});
 }
  saveCart();
  openBag();
}
function total() {return cart.reduce((sum,line)=>sum+products.get(line.id).price*line.qty,0)}
function show(title,html) {
  $('#dialogTitle').textContent=title;
  dialogBody.innerHTML=html;
  if (!dialog.open) {returnFocus=document.activeElement;dialog.showModal()}
  dialog.scrollTop=0;
}
function openBag() {
  if (!cart.length) {
    show('Твій кошик','<p class="note">Кошик поки порожній. Обери річ і розмір у каталозі.</p><button class="solid browse">До каталогу</button>');
    return;
  }
  const rows=cart.map(({id,size,qty},i)=>{
    const p=products.get(id);
    return `<article class="line"><img src="assets/${p.image}.jpg" alt=""><div><h3>${p.name}</h3><p>Розмір ${size} · ${money(p.price)} / шт.</p><p><strong>${money(p.price*qty)}</strong></p><div class="qty"><button data-line="${i}" data-change="-1" aria-label="Зменшити кількість">−</button><span>${qty}</span><button data-line="${i}" data-change="1" aria-label="Збільшити кількість" ${qty>=99?'disabled':''}>+</button></div></div><button class="remove" data-remove="${i}" aria-label="Видалити ${p.name}, ${size}">×</button></article>`;
  }).join('');
  show('Твій кошик',rows+`<div class="total"><span>Разом</span><span>${money(total())}</span></div><button class="solid wide" id="order">До оформлення</button><button class="textBtn browse">Продовжити вибір</button>`);
}
function checkout() {
  show('Демо-замовлення',`<p class="note">Використовуй вигадані контакти. Замовлення не надсилається, контактні дані не зберігаються й не передаються.</p><form class="checkoutForm" autocomplete="off"><label>Ім’я<input required value="Демо Покупець" maxlength="80"></label><label>Електронна пошта<input required type="email" value="demo@example.test"></label><label>Спосіб доставки<select id="delivery"><option>Відділення</option><option>Поштомат</option></select></label><label>Місто<input required value="Київ"></label><label><span id="pointLabel">Номер відділення</span><input required inputmode="numeric" pattern="[0-9]+" value="1"></label><div class="total"><span>Разом із доставкою</span><span>${money(total())}</span></div><button class="solid">Підтвердити демо-замовлення</button><button type="button" class="textBtn" id="back">До кошика</button></form>`);
  $('#delivery').onchange=()=>{$('#pointLabel').textContent=$('#delivery').selectedIndex?'Номер поштомата':'Номер відділення'};
  $('.checkoutForm').onsubmit=e=>{
    e.preventDefault();
    const sum=money(total());
    cart=[];saveCart();
    show('Готово',`<div class="success"><h3>Демо-сценарій завершено.</h3><p>Сума добірки — ${sum}. Замовлення та контакти не надіслано. Оплату не здійснено.</p><button class="solid browse">Повернутися до каталогу</button></div>`);
    dialog.querySelector('.browse').focus();
  };
  $('.checkoutForm input').focus();
}
$('#openBag').onclick=openBag;
dialog.querySelector('.cross').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{
  if(e.target===dialog && e.clientX<dialog.getBoundingClientRect().left) dialog.close();
});
dialog.addEventListener('close',()=>{dialogBody.replaceChildren();if(returnFocus?.isConnected) returnFocus.focus({preventScroll:true})});
dialogBody.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b) return;
  if(b.classList.contains('browse')){returnFocus=$('.chip');dialog.close();$('#collection').scrollIntoView();return}
  if(b.id==='order'){checkout();return}
  if(b.id==='back'){openBag();$('#order')?.focus();return}
  if(b.dataset.change!==undefined || b.dataset.remove!==undefined) {
    const i=Number(b.dataset.line??b.dataset.remove);
    if (b.dataset.remove!==undefined) cart.splice(i,1);
    else {cart[i].qty+=Number(b.dataset.change);if(cart[i].qty===0) cart.splice(i,1)}
    saveCart();openBag();
    const selector=b.dataset.remove!==undefined?'[data-remove]':'[data-change="'+b.dataset.change+'"]:not(:disabled)';
    const buttons=dialogBody.querySelectorAll(selector);
    (buttons[Math.min(i,buttons.length-1)] || dialogBody.querySelector('button'))?.focus();
  }
});
saveCart();renderCatalog();

