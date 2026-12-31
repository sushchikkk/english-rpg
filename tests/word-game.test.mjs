import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {makeWordGame,matchesWordRecall,normalizeWordGame} from '../word-game.js';
import {createOpenWorld} from '../open-world-engine.js';
const words=[{id:1,word:'apple',translation:'яблоко',cefr:'A1'},{id:2,word:'pear',translation:'груша',cefr:'A1'},{id:3,word:'plum',translation:'слива',cefr:'A2'},{id:4,word:'reluctant',translation:'неохотный',cefr:'B2'},{id:5,word:'unwilling',translation:'неохотный',cefr:'B2'},{id:6,word:'plethora',translation:'изобилие',cefr:'C2'},{id:7,word:'apple',translation:'яблоня',cefr:'A2'},{id:8,word:'untranslated',translation:'',cefr:'A1'},{id:9,word:'table',translation:'стол',cefr:'A1'},{id:10,word:'train',translation:'поезд',cefr:'A1'},{id:11,word:'coat',translation:'пальто',cefr:'A2'},{id:12,word:'sun',translation:'солнце',cefr:'A1'},{id:13,word:'rain',translation:'дождь',cefr:'A1'},{id:14,word:'cloud',translation:'облако',cefr:'A1'},{id:15,word:'paper',translation:'бумага',cefr:'A1'},{id:16,word:'book',translation:'книга',cefr:'A1'}];
const now=Date.parse('2026-12-30T00:00:00Z'),progress=new Map([[4,{due_at:'2026-12-28T00:00:00Z'}],[6,{due_at:'2027-01-03T00:00:00Z'}]]);
test('word rounds prioritize review, avoid ambiguous repeated glosses and rotate recent cards',()=>{
 const r=makeWordGame('match',words,progress,[],{now,rng:()=>.1});assert.equal(r.length,6);assert.equal(r[0].id,'word-match-4');assert.equal(r[1].id,'word-match-6');
 assert.equal(new Set(r.map(x=>normalizeWordGame(x.prompt))).size,6);assert.equal(new Set(r.map(x=>normalizeWordGame(x.answer))).size,6);
 const repeat=makeWordGame('match',words,progress,r.map(q=>q.id),{now,rng:()=>.1});assert.equal(repeat.length,6);assert.ok(repeat.every(q=>!r.some(x=>x.id===q.id)));
 const recall=makeWordGame('recall',words,progress,[],{now,rng:()=>.1});assert.equal(recall[0].answer,'reluctant');assert.ok(matchesWordRecall(recall[0],' Unwilling! '));assert.ok(!matchesWordRecall(recall[0],'apple'));
 assert.equal(new Set(recall.map(x=>normalizeWordGame(x.prompt))).size,recall.length);assert.equal(progress.size,2);
});
test('UI accepts a dictionary alternative and saves actual answered IDs including out-of-order matches',async()=>{
 const dom=new JSDOM('<div id="view-training"><div id="owGames"></div></div>',{url:'https://example.test'});const $=id=>dom.window.document.getElementById(id);const writes=[];
 const ow=createOpenWorld({$,e:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll("'",'&#39;'),getUser:()=>({id:'student'}),getLessons:()=>[],getRecords:()=>[],getWords:()=>words,getVocabProgress:()=>progress,db:{from:table=>({insert:async row=>{writes.push({table,row});return {error:null};}})},loadHub:async()=>{}});
 try{
  // Use relative due dates for the integration test regardless of the clock.
  progress.set(4,{due_at:'2000-01-01T00:00:00Z'});progress.set(6,{due_at:'2099-01-01T00:00:00Z'});
  ow.openPage('training');const start=type=>$('owGames').querySelector('[data-start-game='+type+']').click();start('recall');
  assert.equal($('owGames').querySelector('.ow-card h2').textContent,'неохотный');$('owGameInput').value='unwilling';$('owGameInput').dispatchEvent(new dom.window.Event('input'));$('owGameCheck').click();assert.match($('owGames').textContent,/✓ Совпало/);$('owGameQuit').click();$('owGameSave').click();await new Promise(r=>setTimeout(r,0));
  assert.deepEqual(writes[0].row.metadata.question_ids,['word-recall-4']);assert.equal(writes[0].row.metadata.verified,false);assert.equal(writes[0].row.metadata.partial,true);$('owGameEnd').click();
  start('match');const h=$('owGames');const second=h.querySelector('[data-match-left="1"]');const word=second.textContent;second.click();h.querySelector('[data-match-right="1"]').click();$('owGameQuit').click();$('owGameSave').click();await new Promise(r=>setTimeout(r,0));
  assert.deepEqual(writes[1].row.metadata.question_ids,['word-match-'+words.find(w=>w.word===word).id]);assert.equal(writes[1].row.metadata.total,1);assert.equal(writes[1].row.metadata.score,1);assert.equal(writes[1].row.metadata.verified,false);
 }finally{dom.window.close();}
});

test('Word Connections records unfinished wrong attempts and retries the actual missed IDs, not their positions',async()=>{
 const dom=new JSDOM('<div id="view-training"><div id="owGames"></div></div>',{url:'https://example.test'});const $=id=>dom.window.document.getElementById(id);const writes=[];
 const ow=createOpenWorld({$,e:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll("'",'&#39;'),getUser:()=>({id:'student'}),getLessons:()=>[],getRecords:()=>[],getWords:()=>words,getVocabProgress:()=>new Map(),db:{from:table=>({insert:async row=>{writes.push({table,row});return {error:null};}})},loadHub:async()=>{}});
 try{
  ow.openPage('training');const h=$('owGames');h.querySelector('[data-start-game=match]').click();
  const left=i=>h.querySelector('[data-match-left="'+i+'"]'),right=i=>h.querySelector('[data-match-right="'+i+'"]');
  const id=i=>'word-match-'+words.find(w=>w.word===left(i).textContent&&w.translation===right(i).textContent).id;
  const good=id(4),bad=id(2),unfinished=id(5);
  left(4).click();right(4).click();left(2).click();right(0).click();right(2).click();left(5).click();right(0).click();
  $('owGameQuit').click();assert.match(h.textContent,/3 из 6 ответов/);assert.match(h.textContent,/1 \/ 3/);assert.match($('owRetryMixed').textContent,/· 2/);
  $('owGameSave').click();await new Promise(r=>setTimeout(r,0));assert.deepEqual(writes[0].row.metadata.question_ids,[good,bad,unfinished]);assert.equal(writes[0].row.metadata.score,1);assert.equal(writes[0].row.metadata.partial,true);
  $('owRetryMixed').click();assert.match(h.textContent,/Повтор ошибок/);assert.match(h.textContent,/0 \/ 2 пар/);assert.deepEqual(new Set([id(0),id(1)]),new Set([bad,unfinished]));assert.ok([...h.querySelectorAll('[data-match-left],[data-match-right]')].every(b=>!b.disabled));left(1).click();right(1).click();left(0).click();right(0).click();
  assert.match(h.textContent,/2 \/ 2/);assert.equal($('owRetryMixed'),null);$('owGameSave').click();await new Promise(r=>setTimeout(r,0));assert.equal(writes[1].row.metadata.round_mode,'retry');assert.equal(writes[1].row.metadata.score,2);assert.equal(writes[1].row.metadata.verified,false);assert.deepEqual(new Set(writes[1].row.metadata.question_ids),new Set([bad,unfinished]));assert.ok(writes.every(w=>w.table==='rpg_learning_records'));
 }finally{dom.window.close();}
});
