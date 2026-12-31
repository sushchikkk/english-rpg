import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {errorBank,errorReviewLessons} from '../error-hunter.js';
import {orderBank,orderReviewLessons} from '../order-builder.js';
import {campaignLessons} from '../campaign-content.js';
import {createOpenWorld} from '../open-world-engine.js';

test('Controlled review topics cover every question; linked lessons exist',()=>{
 for(const bank of [errorBank,orderBank])assert.ok(bank.every(q=>q.topic));
 for(const id of [...Object.values(errorReviewLessons),...Object.values(orderReviewLessons)])assert.ok(campaignLessons.some(l=>l.id===id),id);
 assert.ok(orderBank.every(q=>orderReviewLessons[q.topic]));
});
for(const [type,bank,review] of [['correct',errorBank,errorReviewLessons],['order',orderBank,orderReviewLessons]]){
 test(type+' retries only missed answered items, even after partial completion',async()=>{
  const dom=new JSDOM('<div id="view-training"><div id="owGames"></div></div>',{url:'https://example.test'});
  const $=id=>dom.window.document.getElementById(id);
  const writes=[],opened=[],q=bank[0], records=[{metadata:{kind:'world_game',question_ids:bank.slice(1).map(x=>x.id)}}];
  const e=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
  const ow=createOpenWorld({$,e,getUser:()=>({id:'student'}),getLessons:()=>campaignLessons,getRecords:()=>records,getWords:()=>[],goLesson:id=>opened.push(id),db:{from:table=>({insert:async row=>{writes.push({table,row});return {error:null};}})},loadHub:async()=>{}});
  function answer(question,ok){
   if(type==='correct'){const input=$('owGameInput');input.value=ok?question.answer:'Incorrect answer';input.dispatchEvent(new dom.window.Event('input'));}
   else{
    const tokens=question.answer.split(' ');
    if(!ok)tokens.reverse();
    for(const word of tokens){
      const button=[...$('owGames').querySelectorAll('[data-add-token]')].find(x=>x.textContent===word);assert.ok(button,word);button.click();
    }
   }
   $('owGameCheck').click();
  }
  try{
   ow.openPage('training');$('owGames').querySelector('[data-start-game='+type+']').click();
   assert.equal($('owGames').querySelector('.ow-card h2').textContent,q.prompt);
   assert.ok(!$('owGames').textContent.includes(q.topic));assert.ok(!$('owGames').textContent.includes(q.explanation));
   answer(q,false);assert.ok($('owGames').textContent.includes(q.topic));$('owGameQuit').click();
   assert.match($('owGames').textContent,/1 из 8 ответов/);
   assert.match($('owRetryMixed').textContent,/Повторить несовпадения · 1/);
   assert.match($('owNewMixed').textContent,/8 вопросов/);
   const button=$('owGames').querySelector('[data-mixed-review]');assert.equal(button.dataset.mixedReview,review[q.topic]);button.click();assert.deepEqual(opened,[review[q.topic]]);
   $('owGameSave').click();await new Promise(r=>setTimeout(r,0));
   assert.deepEqual(writes[0].row.metadata.question_ids,[q.id]);assert.equal(writes[0].row.metadata.verified,false);assert.deepEqual(writes[0].row.metadata.topics,{[q.topic]:{total:1,correct:0}});
   $('owRetryMixed').click();assert.equal($('owGames').querySelector('.ow-card h2').textContent,q.prompt);
   if(type==='order'){assert.equal($('owGames').querySelectorAll('[data-remove-token]').length,0);assert.equal($('owGames').querySelectorAll('[data-add-token]').length,q.answer.split(' ').length);}
   answer(q,true);$('owGameCheck').click();assert.match($('owGames').textContent,/1 из 1 ответов/);
   $('owGameSave').click();await new Promise(r=>setTimeout(r,0));
   assert.equal(writes[1].row.metadata.round_mode,'retry');assert.deepEqual(writes[1].row.metadata.question_ids,[q.id]);assert.equal(writes[1].row.metadata.score,1);assert.equal(writes[1].row.metadata.verified,false);
   $('owNewMixed').click();assert.match($('owGames').textContent,/1\/8/);
   assert.notEqual($('owGames').querySelector('.ow-card h2').textContent,q.prompt);
  }finally{dom.window.close();}
 });
}

test('Comparison mistakes open the reference, not an unrelated lesson',()=>{
 const dom=new JSDOM('<div id="view-training"><div id="owGames"></div></div>',{url:'https://example.test'});const $=id=>dom.window.document.getElementById(id);
 const q=errorBank.find(q=>q.topic==='Comparison');const opened=[];
 const ow=createOpenWorld({$,e:String,getUser:()=>({id:'student'}),getLessons:()=>campaignLessons,getRecords:()=>[{metadata:{kind:'world_game',question_ids:errorBank.filter(x=>x!==q).map(x=>x.id)}}],goReference:id=>opened.push(id),goLesson:()=>{throw Error('Wrong lesson');}});
 try{
  ow.openPage('training');$('owGames').querySelector('[data-start-game=correct]').click();assert.equal($('owGames').querySelector('.ow-card h2').textContent,q.prompt);assert.equal($('owGames').querySelector('[data-review-reference]'),null);
  $('owGameInput').value=q.prompt;$('owGameInput').dispatchEvent(new dom.window.Event('input'));$('owGameCheck').click();$('owGameQuit').click();
  assert.equal($('owGames').querySelector('[data-mixed-review]'),null);$('owGames').querySelector('[data-review-reference=comparison]').click();assert.deepEqual(opened,['comparison']);
 }finally{dom.window.close();}
});
