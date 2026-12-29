import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {builderExercises,fragmentOrder,makeBuilderRound,mountSentenceBuilder,checkBuilderAnswer} from '../sentence-builder.js';
import {campaignLessons} from '../campaign-content.js';
import {foundationLessons} from '../foundation-expansion.js';

test('sentence builder tasks link to real lessons and never start in model order',()=>{
 const lessons=new Set([...campaignLessons,...foundationLessons].map(lesson=>lesson.id));
 assert.equal(builderExercises.length,23);
 assert.equal(new Set(builderExercises.map(task=>task.id)).size,23);
 assert.deepEqual([...new Set(builderExercises.map(task=>task.level))],['A1','A2','B1','B2','C1']);
 for(const task of builderExercises){
  assert.ok(lessons.has(task.lessonId),task.id);
  const order=fragmentOrder(task.parts,()=>0.99999);
  assert.notDeepEqual(order.map(i=>task.parts[i]),task.parts);
  assert.deepEqual([...order].sort((a,b)=>a-b),task.parts.map((_,i)=>i));
 }
});

test('fragment selection and unaided translation check a model and reset previous feedback',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),opened=[];
 const panel=mountSentenceBuilder(host,{goLesson:id=>opened.push(id),random:()=>0.99999});
 const find=key=>host.querySelector('[data-sb-'+key+']');
 const set=(key,value,event='change')=>{find(key).value=value;find(key).dispatchEvent(new dom.window.Event(event));};
 try{
  assert.equal(find('check').disabled,true);
  const first=builderExercises[0];
  for(const part of first.parts)[...find('pool').querySelectorAll('button')].find(button=>button.textContent===part).click();
  assert.equal(find('check').disabled,false);
  find('check').click();assert.match(find('feedback').textContent,/^Совпало/);
  find('answer').querySelector('button').click();assert.equal(find('feedback').textContent,'');assert.equal(find('check').disabled,true);
  set('choice','yet');set('mode','type');
  assert.equal(find('constructor').hidden,true);
  set('typed','The train has arrived yet.','input');find('check').click();assert.match(find('feedback').textContent,/Сравни с образцом/);
  set('typed','The train hasn’t arrived yet.','input');find('check').click();assert.match(find('feedback').textContent,/^Совпало/);
  set('typed','The train’s not arrived yet.','input');find('check').click();assert.match(find('feedback').textContent,/^Совпало/);
  find('lesson').click();assert.deepEqual(opened,['campaign-1-3']);
  panel.reset();assert.equal(find('choice').value,'svo');assert.equal(find('check').disabled,true);assert.equal(find('feedback').textContent,'');
 }finally{dom.window.close();}
});

test('mixed rounds balance all three levels and score retries separately',()=>{
 const random=()=>0.99999;
 const tasks=makeBuilderRound(random);
 assert.equal(tasks.length,6);
 assert.equal(new Set(tasks.map(task=>task.item.id)).size,6);
 for(const level of ['A1','A2','B1'])assert.deepEqual(tasks.filter(task=>task.item.level===level).map(task=>task.typing),[false,true]);
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
 const panel=mountSentenceBuilder(host,{goLesson:()=>{},random});
 const find=key=>host.querySelector('[data-sb-'+key+']');
 function complete({item,typing},correct){
  if(typing){
   find('typed').value=correct?item.answer:'A different answer.';
   find('typed').dispatchEvent(new dom.window.Event('input'));
  }else{
   const parts=correct?item.parts:[...item.parts].reverse();
   for(const part of parts)[...find('pool').querySelectorAll('button')].find(button=>button.textContent===part).click();
  }
  find('check').click();find('check').click();
  assert.equal(find('check').disabled,true);
  find('next').click();
 }
 try{
  find('start').click();
  assert.equal(find('choice').disabled,true);assert.match(find('progress').textContent,/1\/6/);
  tasks.forEach((task,i)=>complete(task,i!==1&&i!==2));
  assert.match(find('summary').textContent,/4\/6/);
  assert.equal(find('mistakes').querySelectorAll('li').length,2);
  find('retry').click();
  assert.match(find('progress').textContent,/Повтор ошибок · 1\/2/);
  complete(tasks[1],true);complete(tasks[2],true);
  assert.match(find('summary').textContent,/4\/6/);
  assert.match(find('practice').textContent,/Повтор ошибок: 2\/2/);
  assert.equal(find('retry'),null);
  panel.reset();assert.equal(find('exit').hidden,true);assert.equal(find('choice').disabled,false);
 }finally{dom.window.close();}
});

test('advanced round balances B1–C1 and supports accepted formal alternatives',()=>{
 const random=()=>0.99999, tasks=makeBuilderRound(random,true);
 assert.equal(tasks.length,6);
 for(const level of ['B1','B2','C1'])assert.deepEqual(tasks.filter(task=>task.item.level===level).map(task=>task.typing),[false,true]);
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
 const panel=mountSentenceBuilder(host,{goLesson:()=>{},random});
 const find=key=>host.querySelector('[data-sb-'+key+']');
 function set(key,value,event='change'){find(key).value=value;find(key).dispatchEvent(new dom.window.Event(event));}
 try{
  find('advanced').click();assert.match(find('progress').textContent,/1\/6/);
  tasks.forEach(({item,typing})=>{
   if(typing)set('typed',item.answer,'input');
   else for(const part of item.parts)[...find('pool').querySelectorAll('button')].find(button=>button.textContent===part).click();
   find('check').click();find('next').click();
  });
  assert.match(find('summary').textContent,/6\/6/);
  panel.reset();
  for(const item of builderExercises.filter(item=>['B2','C1'].includes(item.level))){
   set('choice',item.id);set('mode','type');
   set('typed',item.answer,'input');find('check').click();assert.match(find('feedback').textContent,/^Совпало/,item.id);
   for(const alternative of item.alternatives){set('typed',alternative,'input');find('check').click();assert.match(find('feedback').textContent,/^Совпало/,alternative);}
  }
 }finally{dom.window.close();}
});

test('mixed review retains submitted answers, distinguishes hints, and preserves first-round evidence on retry',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),opened=[];
 const random=()=>0.99999,tasks=makeBuilderRound(random);
 const panel=mountSentenceBuilder(host,{goLesson:id=>opened.push(id),random});
 const find=key=>host.querySelector('[data-sb-'+key+']');
 function attempt(task,value){
  if(task.typing){find('typed').value=value;find('typed').dispatchEvent(new dom.window.Event('input'));}
  else for(const part of task.item.parts)[...find('pool').querySelectorAll('button')].find(button=>button.textContent===part).click();
  find('check').click();find('next').click();
 }
 try{
  find('start').click();
  // Opening the scheme counts even if the learner closes it before submitting.
  const hint=find('hint');hint.open=true;hint.dispatchEvent(new dom.window.Event('toggle'));hint.open=false;
  tasks.forEach((task,i)=>attempt(task,i===1?'Wrong <img src=x onerror=alert(1)>':task.item.answer));
  assert.match(find('summary').textContent,/5\/6/);
  assert.match(find('independent').textContent,/4\/6/);
  assert.match(find('review').textContent,/Wrong <img src=x/);
  assert.equal(find('review').querySelector('img'),null);
  assert.match(find('review').textContent,/с подсказкой/);
  assert.match(find('review').textContent,new RegExp(tasks[1].item.explanation.slice(0,15)));
  find('review').querySelector('button').click();assert.equal(opened[0],tasks[0].item.lessonId);
  find('retry').click();attempt(tasks[1],tasks[1].item.answer);
  assert.match(find('summary').textContent,/5\/6/);
  assert.match(find('independent').textContent,/4\/6/);
  assert.match(find('practice').textContent,/Повтор ошибок: 1\/1 · без подсказки: 1\/1/);
  assert.equal(find('review').querySelectorAll('details').length,2);
  assert.match(find('review').textContent,/Wrong <img src=x/);
  panel.reset();assert.equal(find('review'),null);assert.ok(!host.textContent.includes('Wrong <img'));
 }finally{dom.window.close();}
});

test('punctuation-sensitive tasks distinguish wording from required clause boundaries',()=>{
 const get=id=>builderExercises.find(item=>item.id===id);
 for(const id of ['relative-extra','relative-essential','semicolon-link','colon-explain']){
  const item=get(id);
  for(const answer of [item.answer,...item.alternatives]){
   assert.deepEqual(checkBuilderAnswer(item,answer),{correct:true,punctuation:false},id);
   if(id!=='relative-essential'){
    const wrong=answer.replace(/[,:;]/g,'');
    assert.deepEqual(checkBuilderAnswer(item,wrong),{correct:false,punctuation:true},id);
   }
  }
 }
 assert.deepEqual(checkBuilderAnswer(get('relative-essential'),'Only passengers, who booked their tickets in advance, can board the train.'),{correct:false,punctuation:true});
 assert.deepEqual(checkBuilderAnswer(get('semicolon-link'),'The shop had already closed, we decided to come back the next day.'),{correct:false,punctuation:true});
 assert.deepEqual(checkBuilderAnswer(get('colon-explain'),'The problem was obvious: we had lots of time left.'),{correct:false,punctuation:false});
 assert.equal(checkBuilderAnswer(get('negative-question'),'Can we not wait outside').correct,true);
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
 try{
  mountSentenceBuilder(host,{goLesson:()=>{}});
  const q=k=>host.querySelector('[data-sb-'+k+']');
  q('choice').value='relative-extra';q('choice').dispatchEvent(new dom.window.Event('change'));
  q('mode').value='type';q('mode').dispatchEvent(new dom.window.Event('change'));
  q('typed').value='My aunt who lives in Utrecht is coming tomorrow.';q('typed').dispatchEvent(new dom.window.Event('input'));q('check').click();
  assert.match(q('feedback').textContent,/Слова совпали, проверь знаки препинания/);
  q('typed').value=get('relative-extra').answer;q('typed').dispatchEvent(new dom.window.Event('input'));q('check').click();
  assert.match(q('feedback').textContent,/^Совпало/);
 }finally{dom.window.close();}
});

test('signed-in sentence round restores exact order, partial fragments, checked response, hint use and retry across reloads',()=>{
 const values=new Map(),storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
 const random=()=>0.99999,tasks=makeBuilderRound(random);
 const open=(randomSource=random)=>{
  const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
  const panel=mountSentenceBuilder(host,{goLesson:()=>{},random:randomSource,storage});
  panel.setAccount('alice');
  return {dom,host,panel,q:k=>host.querySelector('[data-sb-'+k+']')};
 };
 let page=open();
 const select=(task)=>{for(const part of task.item.parts){
  const button=[...page.q('pool').querySelectorAll('button')].find(button=>button.textContent===part);
  if(button)button.click();
 }};
 const type=value=>{page.q('typed').value=value;page.q('typed').dispatchEvent(new page.dom.window.Event('input'));};
 const reload=()=>{page.dom.window.close();page=open(()=>0.12);};
 try{
  page.q('start').click();
  assert.equal(page.q('prompt').textContent,tasks[0].item.prompt);
  const firstPart=tasks[0].item.parts[0];
  [...page.q('pool').querySelectorAll('button')].find(b=>b.textContent===firstPart).click();
  const remaining=page.q('pool').textContent;
  page.q('hint').open=true;page.q('hint').dispatchEvent(new page.dom.window.Event('toggle'));
  reload();
  assert.equal(page.q('answer').textContent,firstPart);assert.equal(page.q('pool').textContent,remaining);
  select(tasks[0]);page.q('check').click();reload();
  assert.equal(page.q('check').disabled,true);assert.match(page.q('feedback').textContent,/^Совпало/);
  page.q('next').click();assert.equal(page.q('prompt').textContent,tasks[1].item.prompt);
  type('My incomplete translation');reload();assert.equal(page.q('typed').value,'My incomplete translation');
  page.q('check').click();reload();assert.equal(page.q('typed').readOnly,true);page.q('next').click();
  tasks.slice(2).forEach(task=>{task.typing?type(task.item.answer):select(task);page.q('check').click();page.q('next').click();});
  reload();assert.match(page.q('summary').textContent,/5\/6/);assert.match(page.q('independent').textContent,/4\/6/);
  page.q('retry').click();type(tasks[1].item.answer);reload();assert.equal(page.q('typed').value,tasks[1].item.answer);
  page.q('check').click();page.q('next').click();reload();
  assert.match(page.q('summary').textContent,/5\/6/);assert.match(page.q('practice').textContent,/Повтор ошибок: 1\/1/);
  page.panel.setAccount('bob');assert.equal(page.q('summary'),null);assert.equal(page.q('exit').hidden,true);
  page.panel.setAccount('alice');assert.match(page.q('summary').textContent,/5\/6/);
  page.q('exit').click();reload();assert.equal(page.q('exit').hidden,true);
 }finally{page.dom.window.close();}
});

test('sentence rounds reject incompatible drafts and handle blocked storage without exposing another account',()=>{
 const values=new Map(),storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
 const panel=mountSentenceBuilder(host,{goLesson:()=>{},storage,random:()=>0.99999});
 const q=k=>host.querySelector('[data-sb-'+k+']');
 try{
  panel.setAccount('alice');q('start').click();
  const key=[...values.keys()][0],draft=JSON.parse(values.get(key));
  draft.tasks[0].signature='outdated';
  values.set(key,JSON.stringify(draft));
  panel.setAccount('bob');panel.setAccount('alice');
  assert.equal(q('exit').hidden,true);
  storage.setItem=()=>{throw Error('Storage disabled');};
  q('start').click();assert.match(q('local').textContent,/не сохранил/);
  assert.match(q('progress').textContent,/1\/6/);
  panel.setAccount(null);assert.equal(q('exit').hidden,true);
 }finally{dom.window.close();}
});
