import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {builderExercises,fragmentOrder,mountSentenceBuilder} from '../sentence-builder.js';
import {campaignLessons} from '../campaign-content.js';
import {foundationLessons} from '../foundation-expansion.js';

test('sentence builder tasks link to real lessons and never start in model order',()=>{
 const lessons=new Set([...campaignLessons,...foundationLessons].map(lesson=>lesson.id));
 assert.equal(builderExercises.length,12);
 assert.equal(new Set(builderExercises.map(task=>task.id)).size,12);
 assert.deepEqual([...new Set(builderExercises.map(task=>task.level))],['A1','A2','B1']);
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
  find('lesson').click();assert.deepEqual(opened,['campaign-1-3']);
  panel.reset();assert.equal(find('choice').value,'svo');assert.equal(find('check').disabled,true);assert.equal(find('feedback').textContent,'');
 }finally{dom.window.close();}
});
