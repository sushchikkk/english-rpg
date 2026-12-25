import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createReferenceSearch, normalizeReference,createExpansion} from '../expansion-engine.js';
import {JSDOM} from 'jsdom';
const entries=[['house','noun',['дом','здание']],['fir tree','noun',['ёлка','ель']],["don't",'other',['не']],['work','noun',['работа']],['work','verb',['работать']],['workplace','noun',['рабочее место']]];
test('reference search handles Russian ё/e and curly apostrophes, preserves exact matches and POS',()=>{
 const search=createReferenceSearch(entries);
 assert.equal(normalizeReference('  ЁЛКА  '),'елка');
 assert.deepEqual(search('елка'),{rows:[entries[1]],exact:true});
 assert.deepEqual(search('DON’T'),{rows:[entries[2]],exact:true});
 assert.deepEqual(search('work'),{rows:[entries[3],entries[4]],exact:true});
 assert.deepEqual(search('wor'),{rows:[entries[3],entries[4],entries[5]],exact:false});
 assert.deepEqual(search(''),{rows:[],exact:false});
});
test('reference UI suppresses stale searches and reveals additional results without reloading',async()=>{
 const dom=new JSDOM('<div id="reverseDictionary"></div>');
 const $=id=>dom.window.document.getElementById(id);
 const oldFetch=globalThis.fetch;
 let resolve; const rows=Array.from({length:75},(_,i)=>['word'+i,'noun',['слово'+i]]);
 globalThis.fetch=()=>new Promise(r=>{resolve=r;});
 try {
  const panel=createExpansion({$,e:s=>String(s),getWords:()=>[]});
  panel.showReference('word');
  $('reverseQuery').value='missing';$('reverseQuery').dispatchEvent(new dom.window.Event('input'));
  resolve({ok:true,json:async()=>({license:'CC BY-SA 4.0',entries:rows})});await new Promise(r=>setTimeout(r,0));
  assert.match($('reverseResult').textContent,/Нажми/);
  $('reverseQuery').value='word';await $('reverseGo').onclick();
  assert.equal($('reverseResult').querySelectorAll('article').length,50);
  $('reverseMore').onclick();assert.equal($('reverseResult').querySelectorAll('article').length,75);
  assert.equal($('reverseMore'),null);
  panel.reset();assert.equal($('reverseDictionary').innerHTML,'');
 }finally{globalThis.fetch=oldFetch;dom.window.close();}
});
