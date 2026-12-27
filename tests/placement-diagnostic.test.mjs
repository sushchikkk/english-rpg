import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {mountPlacementDiagnostic,scorePlacement} from '../placement-diagnostic.js';
import {placementQuestions} from '../placement-questions.js';
import {campaignLessons} from '../campaign-content.js';
import {foundationLessons} from '../foundation-expansion.js';

test('placement bank is balanced across task bands and recommends real lessons by skill',()=>{
 const lessons=new Set([...campaignLessons,...foundationLessons].map(lesson=>lesson.id));
 const choices=placementQuestions.map((_,i)=>i===0?1:i===3?-1:0);
 const score=scorePlacement(choices);
 assert.equal(score.results.length,24);
 assert.ok(score.bands.every(band=>band.total===4));
 assert.deepEqual(score.skills.map(({correct,total})=>({correct,total})),[{correct:11,total:12},{correct:11,total:12}]);
 assert.deepEqual(score.skills.map(skill=>skill.suggestion.id),['placement-1','placement-4']);
 for(const item of placementQuestions){
  assert.ok(lessons.has(item.lesson),item.id);
  assert.equal(new Set(item.options).size,3);
 }
 assert.equal(scorePlacement(choices.slice(0,-1)),null);
 assert.equal(scorePlacement([4,...choices.slice(1)]),null);
});

test('feedback follows complete submission and only completed attempts persist per account',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),stored=new Map(),opened=[];
 const panel=mountPlacementDiagnostic(host,{
  escape:value=>value,storage:{getItem:key=>stored.get(key),setItem:(key,value)=>stored.set(key,value)},goLesson:id=>opened.push(id),
  random:()=>0.99999,now:()=>Date.parse('2026-03-05T12:00:00Z')
 });
 const find=key=>host.querySelector('[data-placement-'+key+']');
 const pick=index=>host.querySelector('input[value="'+index+'"]').click();
 try{
  panel.setAccount('one');
  find('start').click();
  assert.equal(find('next').disabled,true);
  pick(1);find('next').click();find('prev').click();
  assert.equal(host.querySelector('input:checked').value,'1');
  assert.equal(stored.size,0);
  for(let i=0;i<24;i++){pick(i===0?1:0);find('next').click();}
  assert.match(find('result').textContent,/Результат/);
  assert.match(host.textContent,/11\/12/);
  assert.match(host.textContent,/Твой ответ: is/);
  assert.equal(JSON.parse([...stored.values()][0]).length,1);
  assert.deepEqual(panel.latest().bands[0],{band:'A1',grammar:{correct:1,total:2},vocabulary:{correct:2,total:2}});
  find('lesson').click();assert.deepEqual(opened,['campaign-0-3']);
  find('start').click();pick(0);find('exit').click();
  assert.equal(JSON.parse([...stored.values()][0]).length,1);
  panel.setAccount('two');assert.doesNotMatch(find('history').textContent,/Последние попытки/);
  panel.setAccount('one');assert.match(find('history').textContent,/Грамматика: 11\/12/);
 }finally{dom.window.close();}
});
