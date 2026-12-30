import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {echoBank,makeEchoRound} from '../echo-chamber.js';
import {createOpenWorld} from '../open-world-engine.js';

test('Echo Chamber covers 48 unique phrases before oldest repeats',()=>{
 assert.equal(echoBank.length,48);
 assert.equal(new Set(echoBank.map(q=>q.answer)).size,48);
 let history=[],first=[];
 for(let i=0;i<6;i++){
  const ids=makeEchoRound(history,()=>0.33).map(q=>q.id);
  assert.equal(ids.length,8);
  assert.ok(ids.every(id=>!history.includes(id)));
  if(!i)first=ids;
  history=ids.concat(history);
 }
 assert.deepEqual(new Set(makeEchoRound(history,()=>0.1).map(q=>q.id)),new Set(first));
});

test('real training UI uses saved IDs, distinct audio speeds and records only answered dictation IDs',async()=>{
 const dom=new JSDOM('<div id="view-training"><div id="owGames"></div></div>',{url:'https://example.test'});
 const $=id=>dom.window.document.getElementById(id);
 const writes=[],audio=[],records=[{metadata:{kind:'world_game',question_ids:echoBank.slice(0,40).map(q=>q.id)}}];
 const ow=createOpenWorld({$,e:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll("'",'&#39;'),getUser:()=>({id:'test-listener'}),getLessons:()=>[],getRecords:()=>records,getWords:()=>[],speak:(text,rate)=>audio.push({text,rate}),db:{from:table=>({insert:async row=>{writes.push({table,row});return {error:null};}})},loadHub:async()=>{}});
 try{
  ow.openPage('training');
  const start=()=>$('owGames').querySelector('[data-start-game=dictation]').click();
  start();
  $('owGameAudio').click();$('owGameAudioSlow').click();
  assert.equal(audio[0].text,audio[1].text);
  assert.deepEqual(audio.map(a=>a.rate),[1,.75]);
  const q=echoBank.find(q=>q.answer===audio[0].text);
  assert.ok(echoBank.slice(40).includes(q));
  $('owGameInput').value=q.answer;
  $('owGameInput').dispatchEvent(new dom.window.Event('input'));
  $('owGameCheck').click();
  $('owGameQuit').click();
  assert.match($('owGames').textContent,/1 из 8 ответов/);
  $('owGameSave').click();await new Promise(r=>setTimeout(r,0));
  assert.equal(writes.length,1);
  assert.equal(writes[0].row.skill,'listening');
  assert.equal(writes[0].row.metadata.verified,false);
  assert.equal(writes[0].row.metadata.partial,true);
  assert.deepEqual(writes[0].row.metadata.question_ids,[q.id]);
  $('owGameEnd').click();
  start();$('owGameAudio').click();
  assert.ok(echoBank.slice(0,40).some(q=>q.answer===audio.at(-1).text));
 }finally{dom.window.close();}
});
