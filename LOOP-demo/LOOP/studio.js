'use strict';
const capsules = [
  {name:'Chrome Shift', short:'Chrome', first:'Chrome', second:'Shift', cover:['Chrome','Shift'], image:'flash', alt:'Модель у чорному жилеті з ланцюгами', desc:'Об’ємний жилет, широкий денім і ланцюг, що ловить спалах.', ids:['vest','denim','chain']},
  {name:'Off Grid', short:'Off Grid', first:'Off', second:'Grid', cover:['Off','Grid'], image:'crew', alt:'Скейтери з кольоровими дошками сіли на край бетонної рампи', desc:'М’яке худі, широкі штани й сорочка поверх футболки. Три речі для дня на споті.', ids:['hood','concrete','over']},
  {name:'Heat Wave', short:'Heat', first:'Heat', second:'Wave', cover:['Heat','Wave'], image:'sweat', alt:'Скейтер у жовтому світшоті виконує трюк', desc:'Шафрановий світшот, світла база й темний денім. Тепла палітра для вечірніх маршрутів.', ids:['sun','tee','indigo']}
];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const broadcast = $('.broadcast');
const deck = $('.turntable');
const sleeve = $('.sleeve');
let station = 0;
let dragStart = null;
const effects = new WeakMap();
function animateElement(node, frames, duration, delay=0) {
  effects.get(node)?.cancel();
  if (motion.matches) return;
  effects.set(node,node.animate(frames,{duration,delay,easing:'cubic-bezier(.18,.8,.22,1)',fill:'backwards'}));
}
const sideLabel = i => ['А','Б','В'][i];
$('.channelDots').innerHTML = capsules.map((c,i)=>`<button data-station-index="${i}" aria-label="Капсула ${c.name}" aria-pressed="${i===0}">${c.short}</button>`).join('');
function tune(index,direction) {
  const dest=(index+capsules.length)%capsules.length;
  if(dest===station) return;
  station=dest;
  const c=capsules[station];
  broadcast.dataset.station=station;
  $('#airTitle').innerHTML=c.first+'<br><em>'+c.second+'</em>';
  $('#airDesc').textContent=c.desc;
  $('.aircopy .airlabel').lastChild.textContent=' КАПСУЛА '+sideLabel(station);
  $('#printName').innerHTML=c.cover.join('<br>');
  $('#pressNo').textContent='СТОРОНА '+sideLabel(station);
  $('#albumPhoto').src='assets/'+c.image+'.jpg';$('#albumPhoto').alt=c.alt;
  $('#frameCount').textContent='0'+(station+1)+' / 03';
  document.querySelectorAll('[data-station-index]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===station)));
  animateElement(sleeve,[{transform:`translate( ${direction*22}%, -59%) rotate(${direction*10}deg) scale(.86)`,opacity:.16},{transform:'translate(0,-50%) rotate(-7deg)',opacity:1}],560);
  animateElement($('.record'),[{transform:`translate(-18%,-50%) rotate(${direction*-55}deg)`},{transform:'translate(0,-50%) rotate(0)'}],720);
  animateElement($('#copySwap'),[{opacity:.1,transform:'translateY(13px)'},{opacity:1,transform:'none'}],400);
}
$('#prev').onclick=()=>tune(station-1,-1);$('#next').onclick=()=>tune(station+1,1);
$('.channelDots').onclick=e=>{const b=e.target.closest('button');if(b)tune(+b.dataset.stationIndex,Math.sign(+b.dataset.stationIndex-station))};
broadcast.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();$('#'+(e.key==='ArrowLeft'?'prev':'next')).click()}};
deck.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;dragStart={x:e.clientX,y:e.clientY};deck.setPointerCapture(e.pointerId)};
deck.onpointercancel=()=>{dragStart=null};
deck.onpointerup=e=>{
  if(!dragStart)return;
  const dx=e.clientX-dragStart.x,dy=e.clientY-dragStart.y;
  dragStart=null;
  if(Math.abs(dx)>35 && Math.abs(dx)>Math.abs(dy)) tune(station+(dx<0?1:-1),dx<0?1:-1);
};
function visitCatalog(){
  $('#collection').scrollIntoView();$('.chip').focus({preventScroll:true});
}
$('#shopCapsule').onclick=()=>{resetFilters();activeCapsule=capsules[station];renderCatalog();visitCatalog()};
$('#navCatalog').addEventListener('click',resetFilters);
const tape='<span>LOOP<i>✧</i>CHROME SHIFT<i>✧</i>OFF GRID<i>✧</i>HEAT WAVE<i>✳</i></span>';
$('.bandTrack').innerHTML=tape.repeat(8);
$('#pauseBand').onclick=e=>{
  const paused=e.currentTarget.getAttribute('aria-pressed')!=='true';
  $('.band').dataset.paused=paused;
  e.currentTarget.setAttribute('aria-pressed',String(paused));
  e.currentTarget.setAttribute('aria-label',paused?'Відновити рух стрічки':'Призупинити рух стрічки');
  e.currentTarget.textContent=paused?'▷':'Ⅱ';
};
$('#savedFilter').onclick=()=>{const next=!onlySaved;resetFilters();onlySaved=next;renderCatalog();visitCatalog()};
function toggleSave(b) {
  const id=b.dataset.save;
  if(savedIds.has(id))savedIds.delete(id);else savedIds.add(id);
  try{localStorage.setItem('rayon.saved.v1',JSON.stringify([...savedIds]))}catch{}
  $('#notice').textContent=savedIds.has(id)?'Річ збережено':'Річ вилучено зі збережених';
  if(onlySaved){renderCatalog();($('#grid .heart')||$('#savedFilter')).focus({preventScroll:true})}
  else {
    b.setAttribute('aria-pressed',String(savedIds.has(id)));
    b.textContent=savedIds.has(id)?'♥':'♡';
    $('#savedDot').hidden=!savedIds.size;
    animateElement(b,[{scale:'.8'},{scale:'1.14'},{scale:'1'}],260);
  }
}
const preview=$('#previewDialog');
let previewOrigin;
function inspectProduct(id,origin) {
  const p=products.get(id);
  previewOrigin=origin;
  const selected=chosen.get(id);
  $('#previewContent').innerHTML=`<button class="previewPic" aria-pressed="false" aria-label="Збільшити фото"><img src="assets/${p.image}.jpg" alt="${p.alt}"><span>Збільшити +</span></button><div class="previewDetails"><p class="airlabel">${p.category}</p><h2 id="previewName">${p.name}</h2><div class="sub">${p.color}</div><p class="price">${money(p.price)}</p><p>Обери розмір</p><div class="sizes" role="group" aria-label="Розмір">${p.sizes.map(s=>`<button class="sizeBtn" data-value="${s}" aria-pressed="${selected===s}">${s}</button>`).join('')}</div><button class="solid wide" id="previewAdd" ${selected?'':'disabled'}>Додати в кошик</button><button class="fitFromProduct" data-fit-item="${id}">Зібрати образ із цією річчю</button></div>`;
  preview.dataset.product=id;preview.showModal();
}
document.addEventListener('click',e=>{
  const open=e.target.closest('[data-inspect]');
  const save=e.target.closest('[data-save]');
  if(open)inspectProduct(open.dataset.inspect,open);
  if(save)toggleSave(save);
});
$('.closePreview').onclick=()=>preview.close();
preview.addEventListener('click',e=>{
  if(e.target===preview){const box=preview.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)preview.close();return}
  const zoom=e.target.closest('.previewPic');
  if(zoom){
    const large=zoom.getAttribute('aria-pressed')!=='true';
    zoom.setAttribute('aria-pressed',String(large));zoom.setAttribute('aria-label',large?'Зменшити фото':'Збільшити фото');zoom.querySelector('span').textContent=large?'Зменшити −':'Збільшити +';
  }
  const size=e.target.closest('[data-value]');
  if(size){
    chosen.set(preview.dataset.product,size.dataset.value);
    preview.querySelectorAll('[data-value]').forEach(b=>b.setAttribute('aria-pressed',String(b===size)));
    $('#previewAdd').disabled=false;
    const card=$('#grid [data-id="'+preview.dataset.product+'"]');
    card?.querySelectorAll('[data-size]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.size===size.dataset.value)));
    if(card)card.querySelector('.sizeHint').hidden=true;
  }
  if(e.target.id==='previewAdd'){
    const id=preview.dataset.product;preview.close();addVariant(id,chosen.get(id));
  }
});
preview.addEventListener('close',()=>{if(!dialog.open)previewOrigin?.focus({preventScroll:true})});
// Trigger once on entry. Each group moves together without changing the scroll position.
const enter=new IntersectionObserver(entries=>{
  entries.forEach(({target,isIntersecting})=>{
    if(!isIntersecting || !target.isConnected)return;
    enter.unobserve(target);
    const isCard=target.classList.contains('card');
    animateElement(target,[{opacity:.25,transform:isCard?'translateY(26px) scale(.975)':'translateY(22px)'},{opacity:1,transform:'none'}],isCard?470:580,isCard?([...target.parentElement.children].indexOf(target)%4)*38:0);
  });
},{threshold:.05});
document.querySelectorAll('.sectionTitle,.card,.editText,.scene,.info>div').forEach(el=>enter.observe(el));
new MutationObserver(records=>{
  for(const record of records){
    record.removedNodes.forEach(node=>{if(node.nodeType===1)enter.unobserve(node)});
    record.addedNodes.forEach(node=>{if(node.nodeType===1 && node.isConnected && node.matches('.card'))enter.observe(node)});
  }
}).observe($('#grid'),{childList:true});


const looks = [
  {image:'jacket',alt:'Темна джинсова куртка, біла футболка та джинси',caption:'Денім у два шари',pieces:['layer','denim']},
  {image:'radio-detail',alt:'Блакитні джинси та білі кеди поряд із вінтажним бумбоксом',caption:'Денім під бас',pieces:['denim']}
];
$('.lookTabs').addEventListener('click',e=>{
  const tab=e.target.closest('[data-look]');
  if(!tab || tab.getAttribute('aria-pressed')==='true')return;
  const look=looks[Number(tab.dataset.look)];
  const scene=$('.scene');
  scene.dataset.look=tab.dataset.look;
  const image=scene.querySelector('img');
  image.src='assets/'+look.image+'.jpg';image.alt=look.alt;
  scene.querySelector('figcaption').textContent=look.caption;
  scene.querySelectorAll('.hotspot').forEach((b,i)=>{
    const id=look.pieces[i];
    b.hidden=!id;
    if(id){b.dataset.inspect=id;b.setAttribute('aria-label','Розглянути '+products.get(id).name)}
  });
  $('.lookTabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===tab)));
  animateElement(image,[{clipPath:'inset(0 0 0 100%)',scale:'1.07'},{clipPath:'inset(0)',scale:'1'}],600);
});
