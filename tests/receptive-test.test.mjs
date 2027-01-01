import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {receptivePassages} from '../receptive-test-content.js';
import {mountReceptiveTest,scoreReceptive,validateReceptiveDraft} from '../receptive-test.js';

test('reading and listening score their own complete sets of eight answers',()=>{
 for(const [kind,passages] of Object.entries(receptivePassages)){
  assert.deepEqual(passages.map(passage=>passage.band),kind.endsWith('-b1')?['B1','B1']:['A2','B2']);
  const answers=passages.map(passage=>passage.questions.map((_,i)=>i===0?-1:0));
  assert.equal(scoreReceptive(kind,answers).total,8);
  assert.equal(scoreReceptive(kind,answers).correct,6);
  assert.equal(scoreReceptive(kind,[[0],answers[1]]),null);
 }
 assert.equal(scoreReceptive('toString',[]),null);
});

test('listening gates questions and transcripts until audio and submission, and scopes attempt history',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),stored=new Map(),finishes=[],opened=[];
 let cancels=0;
 const controller=mountReceptiveTest(host,{
  escape:value=>value,storage:{getItem:key=>stored.get(key),setItem:(key,value)=>stored.set(key,value)},
  speak:(_text,_rate,_lang,finish)=>{finishes.push(finish);return true;},cancel:()=>{cancels++;},
  goPractice:kind=>opened.push(kind),random:()=>0.99999,now:()=>Date.parse('2026-03-05T12:00:00Z')
 });
 const find=key=>host.querySelector('[data-rt-'+key+']');
 const fill=()=>[...host.querySelectorAll('fieldset')].forEach(field=>field.querySelector('input[value="0"]').click());
 try{
  controller.setAccount('one');
  host.querySelector('[data-rt-start="listening"]').click();
  const script=receptivePassages.listening[0].text;
  assert.ok(!host.textContent.includes(script));
  assert.ok([...host.querySelectorAll('fieldset')].every(field=>field.disabled));
  find('play').click();controller.leave();finishes[0](true);
  assert.equal(cancels,1);assert.equal(find('next').disabled,true);
  find('play').click();finishes[1](true);find('play').click();finishes[2](true);
  assert.equal(find('play').disabled,true);assert.match(find('audio-status').textContent,/2\/2/);
  fill();find('next').click();
  assert.equal(stored.has("english-rpg:receptive:v1:one"),false);
  assert.equal(find('next').disabled,true);
  find('play').click();finishes[3](true);fill();find('next').click();
  assert.match(find('result').textContent,/8\/8/);
  assert.ok(host.textContent.includes(script));
  assert.equal(JSON.parse(stored.get('english-rpg:receptive:v1:one'))[0].kind,'listening');
  assert.deepEqual(controller.latest('listening').bands,[{band:'A2',total:4,correct:4},{band:'B2',total:4,correct:4}]);
  find('practice').click();assert.deepEqual(opened,['listening']);
  controller.setAccount('two');assert.doesNotMatch(find('history').textContent,/История тестов/);
  controller.setAccount('one');assert.match(find('history').textContent,/Аудирование · 8\/8/);
 }finally{dom.window.close();}
});

test('a listening draft survives reload with order, selected answers and completed audio, but never crosses accounts',()=>{
 const stored=new Map(),storage={getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)},finished=[];
 const mount=()=>{
  const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
  const controller=mountReceptiveTest(host,{escape:x=>x,storage,speak:(_t,_r,_l,cb)=>{finished.push(cb);return true;},cancel:()=>{},goPractice:()=>{},random:()=>0.42,now:()=>1700000000000});
  return {dom,host,controller,find:k=>host.querySelector('[data-rt-'+k+']')};
 };
 let a=mount();
 a.controller.setAccount('one');
 a.host.querySelector('[data-rt-start="listening"]').click();
 a.find('play').click();finished.shift()(true);
 a.host.querySelectorAll('fieldset').forEach(field=>field.querySelector('input[value="0"]').click());
 a.find('next').click();
 a.find('play').click(); // interrupted audio must not unlock questions after reload
 a.controller.leave();a.dom.window.close();
 const saved=JSON.parse(stored.get('english-rpg:receptive:v1:one:draft'));
 assert.equal(saved.phase,1);assert.deepEqual(saved.plays,[1,0]);
 assert.ok(validateReceptiveDraft(saved));
 assert.equal(validateReceptiveDraft({...saved,ids:['bad','other']}),null);
 assert.equal(validateReceptiveDraft({...saved,plays:[0,0]}),null);
 assert.equal(validateReceptiveDraft({...saved,order:[[[0,0,2]],saved.order[1]]}),null);
 let b=mount();
 try{
  b.controller.setAccount('two');
  assert.ok(b.host.querySelector('[data-rt-start="listening"]'));
  b.controller.setAccount('one');
  assert.match(b.find('title').textContent,/2\/2/);
  assert.ok([...b.host.querySelectorAll('fieldset')].every(x=>x.disabled));
  assert.equal(b.find('next').disabled,true);
  b.find('prev').click();
  assert.ok([...b.host.querySelectorAll('fieldset')].every(x=>x.querySelector('input[value="0"]').checked));
  assert.deepEqual([...b.host.querySelectorAll('fieldset')].map(x=>[...x.querySelectorAll('input')].map(y=>Number(y.value)).slice(0,-1)),saved.order[0]);
  b.find('next').click();b.find('play').click();finished.at(-1)(true);
  b.host.querySelectorAll('fieldset').forEach(field=>field.querySelector('input[value="0"]').click());
  b.find('next').click();
  assert.match(b.find('result').textContent,/8\/8/);
  assert.equal(JSON.parse(stored.get('english-rpg:receptive:v1:one:draft')),null);
  assert.equal(JSON.parse(stored.get('english-rpg:receptive:v1:one')).length,1);
  // A stale local draft from a failed clear must not create another finished attempt.
  stored.set('english-rpg:receptive:v1:one:draft',JSON.stringify(saved));
  b.controller.setAccount('one');
  assert.ok(b.host.querySelector('[data-rt-start="listening"]'));
  assert.equal(JSON.parse(stored.get('english-rpg:receptive:v1:one')).length,1);
 }finally{b.dom.window.close();}
});

test('blocked draft storage is clearly disclosed without preventing practice',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
 try{
  const c=mountReceptiveTest(host,{escape:x=>x,storage:{getItem:()=>null,setItem:()=>{throw Error('quota');}},speak:()=>false,cancel:()=>{},goPractice:()=>{}});
  c.setAccount('one');host.querySelector('[data-rt-start="reading"]').click();
  assert.match(host.querySelector('[data-rt-draft-status]').textContent,/только в памяти/);
  host.querySelectorAll('fieldset').forEach(field=>field.querySelector('input[value="0"]').click());
  assert.equal(host.querySelector('[data-rt-next]').disabled,false);
 }finally{dom.window.close();}
});

test('failed result storage keeps the completed draft, restores it after reload, and can retry without duplicates',()=>{
 const stored=new Map(),historyKey='english-rpg:receptive:v1:one',draftKey=historyKey+':draft';
 let failing=true,completions=0;
 const mount=()=>{
  const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
  const controller=mountReceptiveTest(host,{
   escape:x=>x,storage:{getItem:k=>stored.get(k),setItem:(k,v)=>{if(k===historyKey&&failing)throw Error('history unavailable');stored.set(k,v);}},
   speak:()=>false,cancel:()=>{},goPractice:()=>{},onComplete:()=>completions++,now:()=>1700000000000
  });
  return {dom,host,controller,find:k=>host.querySelector('[data-rt-'+k+']'),fill:()=>host.querySelectorAll('fieldset').forEach(field=>field.querySelector('input[value="0"]').click())};
 };
 let a=mount();
 try{
  a.controller.setAccount('one');a.host.querySelector('[data-rt-start="reading"]').click();
  a.fill();a.find('next').click();a.fill();a.find('next').click();
  assert.match(a.find('result').textContent,/8\/8/);
  assert.match(a.find('save-warning').textContent,/Ответы сохранены в черновике/);
  const completed=JSON.parse(stored.get(draftKey));
  assert.ok(validateReceptiveDraft(completed));assert.equal(completed.phase,1);
  assert.ok(completed.answers.flat().every(x=>x===0));assert.equal(stored.has(historyKey),false);
  assert.equal(a.find('menu'),null);assert.ok(a.find('discard'));assert.equal(a.controller.latest('reading'),null);
  a.find('retry-save').click();assert.equal(a.find('history').querySelectorAll('li').length,0);assert.equal(completions,0);
  a.dom.window.close();a=null;
  const b=mount();
  try{
   b.controller.setAccount('two');assert.ok(b.host.querySelector('[data-rt-start="reading"]'));
   b.controller.setAccount('one');assert.match(b.find('title').textContent,/2\/2/);
   assert.ok([...b.host.querySelectorAll('fieldset')].every(x=>x.querySelector('input[value="0"]').checked));
   b.find('next').click();assert.ok(b.find('retry-save'));
   failing=false;const retry=b.find('retry-save');retry.click();
   assert.equal(b.find('retry-save'),null);
   assert.equal(JSON.parse(stored.get(draftKey)),null);
   assert.equal(JSON.parse(stored.get(historyKey)).length,1);
   assert.equal(JSON.parse(stored.get(historyKey))[0].attemptId,completed.attemptId);
   retry.click();assert.equal(JSON.parse(stored.get(historyKey)).length,1);
   assert.equal(completions,1);
  }finally{b.dom.window.close();}
 }finally{a?.dom.window.close();}
});

test('B1 listening uses audio gating, reports eight B1 questions, and preserves mixed-band history',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),stored=new Map(),finishes=[],opened=[];
 const c=mountReceptiveTest(host,{escape:x=>x,storage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)},speak:(_t,_r,_l,cb)=>{finishes.push(cb);return true;},cancel:()=>{},goPractice:k=>opened.push(k),now:()=>1700000000000});
 const find=k=>host.querySelector('[data-rt-'+k+']'),fill=()=>host.querySelectorAll('fieldset').forEach(field=>field.querySelector('input[value="0"]').click());
 try{
  c.setAccount('one');host.querySelector('[data-rt-start="reading"]').click();fill();find('next').click();fill();find('next').click();find('menu').click();
  host.querySelector('[data-rt-start="reading-b1"]').click();fill();find('next').click();fill();find('next').click();
  assert.deepEqual(c.latest('reading','B1').bands,[{band:'B1',total:8,correct:8}]);
  assert.deepEqual(c.latest('reading','A2').bands,[{band:'A2',total:4,correct:4},{band:'B2',total:4,correct:4}]);
  find('practice').click();assert.deepEqual(opened,['reading']);find('menu').click();
  host.querySelector('[data-rt-start="listening-b1"]').click();assert.ok([...host.querySelectorAll('fieldset')].every(x=>x.disabled));
  for(let i=0;i<2;i++){find('play').click();finishes.at(-1)(true);fill();find('next').click();}
  assert.deepEqual(c.latest('listening','B1').bands,[{band:'B1',total:8,correct:8}]);assert.equal(c.latest('listening','B2'),null);
  find('practice').click();assert.deepEqual(opened,['reading','listening']);
 }finally{dom.window.close();}
});

test('eight attempts per mode preserve older mixed-band evidence across repeated B1 attempts and reload',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),stored=new Map(),key='english-rpg:receptive:v1:one';
 let time=1700000000000;
 const c=mountReceptiveTest(host,{escape:x=>x,storage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)},speak:()=>false,cancel:()=>{},goPractice:()=>{},now:()=>time});
 const find=k=>host.querySelector('[data-rt-'+k+']'),fill=()=>host.querySelectorAll('fieldset').forEach(field=>field.querySelector('input[value="0"]').click());
 function finish(kind){
  time++;
  host.querySelector('[data-rt-start="'+kind+'"]').click();fill();find('next').click();fill();find('next').click();find('menu').click();
 }
 try{
  c.setAccount('one');finish('reading');const original=c.latest('reading','A2');
  for(let i=0;i<10;i++)finish('reading-b1');
  const persisted=JSON.parse(stored.get(key));
  assert.equal(persisted.length,9);assert.equal(persisted.filter(row=>row.kind==='reading-b1').length,8);
  assert.deepEqual(c.latest('reading','A2'),original);
  c.setAccount('one');assert.deepEqual(c.latest('reading','B2'),original);
  assert.equal(c.latest('reading','B1').at,time);
  assert.equal(find('history').querySelectorAll('li').length,9);
 }finally{dom.window.close();}
});

test('discard is explicit after a failed save and cannot silently overwrite a retained draft',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),stored=new Map(),key='english-rpg:receptive:v1:one';
 let blockClear=true;
 const c=mountReceptiveTest(host,{escape:x=>x,storage:{getItem:k=>stored.get(k),setItem:(k,v)=>{if(k===key||(blockClear&&v==='null'))throw Error('blocked');stored.set(k,v);}},speak:()=>false,cancel:()=>{},goPractice:()=>{},now:()=>1700000000000});
 const find=k=>host.querySelector('[data-rt-'+k+']'),fill=()=>host.querySelectorAll('fieldset').forEach(field=>field.querySelector('input[value="0"]').click());
 try{
  c.setAccount('one');host.querySelector('[data-rt-start="reading"]').click();fill();find('next').click();fill();find('next').click();
  assert.equal(find('menu'),null);assert.equal(c.latest('reading'),null);assert.ok(JSON.parse(stored.get(key+':draft')));
  find('discard').click();assert.ok(find('result'));assert.match(find('save-warning').textContent,/Не удалось удалить/);
  blockClear=false;find('discard').click();assert.equal(JSON.parse(stored.get(key+':draft')),null);
  assert.ok(host.querySelector('[data-rt-start="reading"]'));assert.equal(c.latest('reading'),null);
 }finally{dom.window.close();}
});
