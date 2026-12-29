import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createPronunciation} from '../pronunciation-engine.js';
const settle=()=>new Promise(r=>setTimeout(r,0));
function setup(){
 const dom=new JSDOM('<div id="pronunciationLab"></div>');
 const $=id=>dom.window.document.getElementById(id);
 const spoken=[];
 const lab=createPronunciation({$,e:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;'),getWords:()=>[],speak:(word,rate,lang,finish)=>{spoken.push({word,rate,lang,finish});return true;}});
 lab.renderLab();
 return {dom,$,lab,spoken,choices:()=>[...dom.window.document.querySelectorAll('[data-pair-choice]')]};
}
test('minimal pairs require completed audio, support retries, and count each answer only once',()=>{
 const s=setup();try{
  s.$('pronunciationStart').click();
  assert.ok(s.choices().every(b=>b.disabled));
  s.$('pronunciationPlay').click();assert.ok(s.choices().every(b=>b.disabled));
  s.spoken[0].finish(false);assert.match(s.$('pronunciationAudioStatus').textContent,/Не удалось/);
  assert.ok(s.choices().every(b=>b.disabled));
  s.$('pronunciationPlay').click();s.$('pronunciationPlay').click();
  s.spoken[1].finish(true);assert.ok(s.choices().every(b=>b.disabled),'old audio ignored');
  s.spoken[2].finish(true);assert.ok(s.choices().every(b=>!b.disabled));
  const seen=new Set();let pair=s.choices().map(b=>b.textContent).join('/');seen.add(pair);
  const correct=s.choices().find(b=>b.textContent===s.spoken.at(-1).word);correct.click();correct.onclick();
  for(let i=1;i<10;i++){
   s.$('pronunciationNext').click();assert.ok(s.choices().every(b=>b.disabled));
   pair=s.choices().map(b=>b.textContent).join('/');assert.ok(!seen.has(pair));seen.add(pair);
   s.$('pronunciationPlay').click();s.spoken.at(-1).finish(true);
   s.choices().find(b=>b.textContent===s.spoken.at(-1).word).click();
  }
  s.$('pronunciationNext').click();assert.match(s.$('pronunciationPairs').textContent,/10 \/ 10/);
 }finally{s.dom.window.close();}
});
test('account reset invalidates pending audio and stale answer handlers',()=>{
 const s=setup();try{
  s.$('pronunciationStart').click();s.$('pronunciationPlay').click();const old=s.choices()[0];
  s.lab.reset();s.lab.renderLab();s.$('pronunciationStart').click();
  s.spoken[0].finish(true);old.onclick();assert.ok(s.choices().every(b=>b.disabled));
  assert.equal(s.$('pronunciationNext'),null);
 }finally{s.dom.window.close();}
});
test('asynchronous pronunciation search refuses stale input and previous account results',async()=>{
 const s=setup();const original=globalThis.fetch;let resolve;
 globalThis.fetch=()=>new Promise(r=>resolve=r);
 try{
  s.$('pronunciationQuery').value='ship';s.$('pronunciationFind').click();
  s.lab.reset();s.lab.renderLab();s.$('pronunciationQuery').value='sheep';s.$('pronunciationFind').click();
  resolve({ok:true,json:async()=>({source_blob:'test',entries:[['ship',['SH IH1 P']],['sheep',['SH IY1 P']]]})});
  await settle();
  assert.match(s.$('pronunciationResult').textContent,/sheep/);assert.doesNotMatch(s.$('pronunciationResult').textContent,/ship/);
  s.$('pronunciationQuery').value='anything';s.$('pronunciationQuery').dispatchEvent(new s.dom.window.Event('input'));
  assert.doesNotMatch(s.$('pronunciationResult').textContent,/sheep/);
 }finally{globalThis.fetch=original;s.dom.window.close();}
});

test('minimal-pair review retries only missed pairs with a fresh audio gate and separate result',()=>{
 const s=setup();try{
  s.$('pronunciationStart').click();const missed=[];
  for(let i=0;i<10;i++){
   s.$('pronunciationPlay').click();s.spoken.at(-1).finish(true);
   const answer=s.spoken.at(-1).word,fail=i===0||i===4;
   if(fail)missed.push(s.choices().map(b=>b.textContent).join('/'));
   s.choices().find(b=>fail?b.textContent!==answer:b.textContent===answer).click();s.$('pronunciationNext').click();
  }
  assert.match(s.$('pronunciationPairs').textContent,/8 \/ 10/);assert.match(s.$('pronunciationRetryMisses').textContent,/2/);
  const old=s.$('pronunciationRetryMisses');old.click();old.onclick();assert.ok(s.choices().every(b=>b.disabled));
  const seen=[];
  for(let i=0;i<2;i++){
   seen.push(s.choices().map(b=>b.textContent).join('/'));
   s.$('pronunciationPlay').click();s.spoken.at(-1).finish(true);s.choices().find(b=>b.textContent===s.spoken.at(-1).word).click();s.$('pronunciationNext').click();
  }
  assert.deepEqual(seen.sort(),missed.sort());assert.match(s.$('pronunciationPairs').textContent,/2 \/ 2/);assert.match(s.$('pronunciationPairs').textContent,/Повтор сложных пар/);assert.equal(s.$('pronunciationRetryMisses'),null);
  s.lab.reset();s.lab.renderLab();assert.ok(s.$('pronunciationStart'));
 }finally{s.dom.window.close();}
});
