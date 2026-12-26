// The snapshot exists only during a render: never persists account state or learning results.
const cardSelector='[data-word-card]';
const controls=['[data-reveal]','[data-speak]','[data-rating]','[data-knowledge]','[data-reverse-lookup]','.ultimate-bookmark','.vocab-detail > summary','.phonetic-card > summary'];
const cardOf=element=>element?.closest?.(cardSelector);
export function vocabularyFocus(host,element=host.ownerDocument.activeElement){
 const card=cardOf(element);if(!card||!host.contains(card))return null;
 const selector=controls.find(s=>element.matches(s));
 if(!selector)return null;
 const nodes=[...card.querySelectorAll(selector)];
 return {id:card.dataset.wordCard,selector,index:nodes.indexOf(element)};
}
export function captureVocabularyCards(host,fallbackFocus=null){
 const active=host.ownerDocument.activeElement;
 const focus=vocabularyFocus(host,active)||(active===host.ownerDocument.body?fallbackFocus:null);
 const cards=new Map();
 for(const card of host.querySelectorAll(cardSelector)){
  cards.set(card.dataset.wordCard,{
   revealed:card.querySelector('.vocab-translation')?.hidden===false,
   detail:card.querySelector('.vocab-detail')?.open===true,
   phonetic:card.querySelector('.phonetic-card')?.open===true
  });
 }
 return {cards,focus};
}
export function restoreVocabularyCards(host,snapshot,{more=false,result=null,focusAllowed=true}={}){
 let focus=null,firstNew=null;
 for(const card of host.querySelectorAll(cardSelector)){
  const id=card.dataset.wordCard,old=snapshot.cards.get(id);
  if(!old){firstNew??=card;continue;}
  const translation=card.querySelector('.vocab-translation'),button=card.querySelector('[data-reveal]');
  if(translation&&button){translation.hidden=!old.revealed;button.setAttribute('aria-expanded',String(old.revealed));button.textContent=old.revealed?'Скрыть перевод':'Показать перевод';}
  const detail=card.querySelector('.vocab-detail'),phonetic=card.querySelector('.phonetic-card');
  if(detail)detail.open=old.detail;if(phonetic)phonetic.open=old.phonetic;
  if(snapshot.focus?.id===id)focus=card.querySelectorAll(snapshot.focus.selector)[snapshot.focus.index]||null;
 }
 if(!focusAllowed)return;
 if(more&&firstNew){const heading=firstNew.querySelector('h3')||firstNew;heading.tabIndex=-1;heading.focus();return;}
 if(snapshot.focus)(focus||result)?.focus({preventScroll:true});
}
export function setVocabularyWriteControls(host,ready,busy){
 for(const button of host.querySelectorAll('[data-rating],[data-knowledge]'))button.disabled=!ready||busy;
}
