import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {vocabularyFocus,captureVocabularyCards,restoreVocabularyCards,setVocabularyWriteControls} from '../vocabulary-card-view.js';
const markup=id=>'<article data-word-card="'+id+'"><h3>Word '+id+'</h3><div class="vocab-translation" hidden>Meaning</div><button data-reveal>Показать перевод</button><details class="vocab-detail"><summary>Detail</summary></details><details class="phonetic-card"><summary>IPA</summary></details><button data-rating="again">Again</button><button data-rating="easy">Easy</button><button data-knowledge="active">Active</button></article>';
test('vocabulary renders preserve visible translations, details and exact focus by word id after reorder',()=>{
 const dom=new JSDOM('<input id="outside"><span id="results" tabindex="-1"></span><div id="cards"></div>'),d=dom.window.document,host=d.querySelector('#cards');host.innerHTML=markup('a')+markup('b');
 const a=host.firstElementChild;a.querySelector('.vocab-translation').hidden=false;a.querySelector('.vocab-detail').open=true;a.querySelector('.phonetic-card').open=true;
 a.querySelector('[data-rating="easy"]').focus();
 const snapshot=captureVocabularyCards(host);host.innerHTML=markup('b')+markup('a');
 restoreVocabularyCards(host,snapshot,{result:d.querySelector('#results')});
 const restored=host.lastElementChild;assert.equal(restored.dataset.wordCard,'a');assert.equal(restored.querySelector('.vocab-translation').hidden,false);assert.equal(restored.querySelector('[data-reveal]').getAttribute('aria-expanded'),'true');
 assert.equal(restored.querySelector('.vocab-detail').open,true);assert.equal(restored.querySelector('.phonetic-card').open,true);assert.equal(d.activeElement,restored.querySelector('[data-rating="easy"]'));
 const focused=captureVocabularyCards(host);host.innerHTML=markup('b');restoreVocabularyCards(host,focused,{result:d.querySelector('#results')});assert.equal(d.activeElement.id,'results');
 host.innerHTML=markup('a');const empty=captureVocabularyCards(host);host.innerHTML=markup('a');restoreVocabularyCards(host,empty);assert.equal(host.querySelector('.vocab-translation').hidden,true);
 dom.window.close();
});
test('pending controls are disabled, fallback focus never steals external focus, and more focuses first new word',()=>{
 const dom=new JSDOM('<input id="outside"><div id="cards"></div>'),d=dom.window.document,host=d.querySelector('#cards');host.innerHTML=markup('a');
 const b=host.querySelector('[data-rating="easy"]');b.focus();const fallback=vocabularyFocus(host,b);
 setVocabularyWriteControls(host,true,true);assert.ok([...host.querySelectorAll('[data-knowledge],[data-rating]')].every(b=>b.disabled));assert.equal(host.querySelector('[data-reveal]').disabled,false);
 d.querySelector('#outside').focus();const snap=captureVocabularyCards(host,fallback);host.innerHTML=markup('a');restoreVocabularyCards(host,snap);assert.equal(d.activeElement.id,'outside');
 setVocabularyWriteControls(host,true,false);assert.ok([...host.querySelectorAll('[data-rating],[data-knowledge]')].every(b=>!b.disabled));
 const page=captureVocabularyCards(host);host.innerHTML=markup('a')+markup('b')+markup('c');restoreVocabularyCards(host,page,{more:true});assert.equal(d.activeElement.textContent,'Word b');
 const next=captureVocabularyCards(host);host.innerHTML=markup('a');d.querySelector('#outside').focus();restoreVocabularyCards(host,next,{more:true,focusAllowed:false});assert.equal(d.activeElement.id,'outside');dom.window.close();
});
