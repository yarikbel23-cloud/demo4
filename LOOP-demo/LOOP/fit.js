'use strict';
const fitDialog = $('#fitDialog');
const slots = [
  {key:'top', label:'Верх', ids:['vest','coal','hood','layer','over','tee','sun']},
  {key:'bottom', label:'Низ', ids:['denim','concrete','indigo']},
  {key:'extra', label:'Аксесуар', ids:[null,'chain']}
];
let outfit = slots.map(slot => ({id:slot.ids[0], size:'', locked:false}));
let fitOrigin;
const fitKey = 'loop.fit.v1';
function savedFit() {
  try {
    const saved = JSON.parse(localStorage.getItem(fitKey));
    if (!Array.isArray(saved) || saved.length!==slots.length) return null;
    const valid = slots.every((slot,i) => {
      const piece=saved[i];
      return piece && slot.ids.includes(piece.id) && typeof piece.locked==='boolean' &&
        (piece.size==='' || products.get(piece.id)?.sizes.includes(piece.size));
    });
    return valid ? saved : null;
  } catch {return null}
}
function selectPiece(i,id) {
  const size=outfit[i].size;
  outfit[i].id=id;
  outfit[i].size=products.get(id)?.sizes.includes(size) ? size : '';
}
function fitCard(slot,i) {
  const piece=outfit[i], p=products.get(piece.id);
  const options=p?.sizes.map(s=>`<option ${piece.size===s?'selected':''}>${s}</option>`).join('')||'';
  return `<article class="fitCard" data-slot="${i}">
    <div class="fitPhoto">${p?`<img src="assets/${p.image}.jpg" alt="${p.alt}">`:'<span class="noExtra">Без аксесуара</span>'}
    <button class="pin" data-action="lock" aria-pressed="${piece.locked}" aria-label="Закріпити: ${slot.label}">${piece.locked?'Закріплено':'Закріпити'}</button></div>
    <div class="fitMeta"><small>${slot.label}</small><h3>${p?.name||'Без аксесуара'}</h3><p>${p?money(p.price):'0 ₴'}</p>
    <div class="fitControls"><button data-action="prev" aria-label="Попередня річ: ${slot.label}">‹</button><span>${slot.ids.indexOf(piece.id)+1} / ${slot.ids.length}</span><button data-action="next" aria-label="Наступна річ: ${slot.label}">›</button></div>
    ${p?`<label>Розмір<select aria-label="Розмір: ${slot.label}"><option value="">Обрати</option>${options}</select></label>`:'<p class="extraTip">Перегорни, щоб додати ланцюг.</p>'}
    </div></article>`;
}
function renderOutfit(focusSlot,action) {
  $('#fitPieces').innerHTML=slots.map(fitCard).join('');
  $('#fitPrice').textContent=money(outfit.reduce((sum,p)=>sum+(products.get(p.id)?.price||0),0));
  $('#mixFit').disabled=outfit.every(p=>p.locked);
  $('#loadFit').hidden=!savedFit();
  if(focusSlot!==undefined) fitDialog.querySelector(`[data-slot="${focusSlot}"] [data-action="${action}"]`)?.focus({preventScroll:true});
}
function openFit(origin,id) {
  fitOrigin=origin;
  if (id) {
    const i=slots.findIndex(slot=>slot.ids.includes(id));
    if(i>=0){selectPiece(i,id);outfit[i].size=chosen.get(id)||outfit[i].size}
  }
  renderOutfit();$('#fitStatus').textContent='';fitDialog.showModal();
}
document.addEventListener('click',event=>{
  const trigger=event.target.closest('[data-fit],[data-fit-item]');
  if(!trigger)return;
  const id=trigger.dataset.fitItem;
  if(preview.open){preview.close();openFit(previewOrigin,id)}
  else openFit(trigger,id);
});
$('.closeFit').onclick=()=>fitDialog.close();
fitDialog.addEventListener('close',()=>{if(!dialog.open)fitOrigin?.focus({preventScroll:true})});
$('#fitPieces').addEventListener('click',event=>{
  const button=event.target.closest('[data-action]');
  if(!button)return;
  const i=Number(button.closest('.fitCard').dataset.slot), action=button.dataset.action;
  if(action==='lock') outfit[i].locked=!outfit[i].locked;
  else {
    const ids=slots[i].ids;
    const next=(ids.indexOf(outfit[i].id)+(action==='next'?1:-1)+ids.length)%ids.length;
    selectPiece(i,ids[next]);
  }
  renderOutfit(i,action);
  if(action!=='lock')animateElement(fitDialog.querySelectorAll('.fitPhoto')[i],[{opacity:.35,transform:'translateX(8px)'},{opacity:1,transform:'none'}],280);
  $('#fitStatus').textContent='';
});
$('#fitPieces').addEventListener('change',event=>{
  if(event.target.matches('select'))outfit[Number(event.target.closest('.fitCard').dataset.slot)].size=event.target.value;
});
$('#mixFit').onclick=()=>{
  slots.forEach((slot,i)=>{
    if(outfit[i].locked)return;
    const choices=slot.ids.filter(id=>id!==outfit[i].id);
    selectPiece(i,choices[Math.floor(Math.random()*choices.length)]);
  });
  renderOutfit();
  fitDialog.querySelectorAll('.fitPhoto').forEach((el,i)=>{if(!outfit[i].locked)animateElement(el,[{opacity:.3,transform:'translateY(9px)'},{opacity:1,transform:'none'}],320,i*45)});
  $('#fitStatus').textContent='Новий мікс готовий.';
};
$('#saveFit').onclick=()=>{
  try {localStorage.setItem(fitKey,JSON.stringify(outfit));$('#loadFit').hidden=false;$('#fitStatus').textContent='Образ збережено на цьому пристрої.'}
  catch{$('#fitStatus').textContent='Сховище браузера недоступне.'}
};
$('#loadFit').onclick=()=>{
  const stored=savedFit();
  if(stored){outfit=stored;renderOutfit();$('#fitStatus').textContent='Твій образ відновлено.'}
};
$('#buyFit').onclick=()=>{
  const missing=outfit.findIndex(p=>p.id&&!p.size);
  if(missing>=0){$('#fitStatus').textContent='Обери розмір для кожної речі.';fitDialog.querySelector(`[data-slot="${missing}"] select`).focus();return}
  fitDialog.close();addVariants(outfit.filter(p=>p.id));
};

