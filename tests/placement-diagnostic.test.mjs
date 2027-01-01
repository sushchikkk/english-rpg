import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {mountPlacementDiagnostic,scorePlacement,validatePlacementDraft} from '../placement-diagnostic.js';
import {placementQuestions} from '../placement-questions.js';
import {skillDiagnosticQuestions} from '../skill-diagnostic-questions.js';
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

test('feedback follows complete submission and only completed attempts enter history per account',()=>{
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
  assert.equal(stored.has("english-rpg:placement:v1:one"),false);
  assert.ok(JSON.parse(stored.get("english-rpg:placement:draft:v1:one")));
  for(let i=0;i<24;i++){pick(i===0?1:0);find('next').click();}
  assert.match(find('result').textContent,/Результат/);
  assert.match(host.textContent,/11\/12/);
  assert.match(host.textContent,/Твой ответ: is/);
  assert.equal(JSON.parse(stored.get("english-rpg:placement:v1:one")).length,1);
  assert.deepEqual(panel.latest().bands[0],{band:'A1',grammar:{correct:1,total:2},vocabulary:{correct:2,total:2}});
  find('lesson').click();assert.deepEqual(opened,['campaign-0-3']);
  find('start').click();pick(0);find('exit').click();
  assert.equal(JSON.parse(stored.get("english-rpg:placement:v1:one")).length,1);
  panel.setAccount('two');assert.doesNotMatch(find('history').textContent,/Последние попытки/);
  panel.setAccount('one');assert.match(find('history').textContent,/Грамматика: 11\/12/);
  host.querySelector('[data-placement-start="grammar"]').click();
  for(let i=0;i<12;i++){pick(i===0?1:0);find('next').click();}
  assert.match(find('result').textContent,/Проверка грамматики/);
  assert.match(host.textContent,/Word order · 2\/3/);
  assert.equal(panel.latest().bands[0].grammar.correct,1);
  assert.equal(JSON.parse(stored.get('english-rpg:diagnostic:grammar:v1:one')).length,1);
  assert.equal(JSON.parse(stored.get('english-rpg:placement:v1:one')).length,1);
  find('menu').click();
  host.querySelector('[data-placement-start="vocabulary"]').click();
  for(let i=0;i<12;i++){pick(0);find('next').click();}
  assert.match(find('result').textContent,/Проверка лексики/);
  assert.match(host.textContent,/Collocations · 3\/3/);
  assert.equal(JSON.parse(stored.get('english-rpg:diagnostic:vocabulary:v1:one')).length,1);
 }finally{dom.window.close();}
});

test('focused diagnostics keep canonical answers and recommendations separated by topic',()=>{
 const lessons=new Set([...campaignLessons,...foundationLessons].map(lesson=>lesson.id));
 for(const [skill,bank] of Object.entries(skillDiagnosticQuestions)){
  assert.equal(bank.length,12);
  assert.ok(bank.every(item=>item.skill===skill&&lessons.has(item.lesson)&&new Set(item.options).size===3));
  const score=scorePlacement(bank.map((_,i)=>i===0?-1:0),skill);
  assert.equal(score.topics.length,4);
  assert.ok(score.topics.every(topic=>topic.total===3));
  assert.equal(score.skills[0].correct,11);
  assert.equal(score.topics[0].suggestion.id,bank[0].id);
  assert.equal(scorePlacement(bank.map(()=>0)),null);
 }
});

test('unfinished diagnostics restore exact question and option order per account after re-mount',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),stored=new Map();
 const create=random=>mountPlacementDiagnostic(host,{escape:x=>x,storage:{getItem:key=>stored.get(key),setItem:(key,value)=>stored.set(key,value)},goLesson:()=>{},random});
 const find=key=>host.querySelector('[data-placement-'+key+']');
 const pick=value=>host.querySelector('input[value="'+value+'"]').click();
 try{
  let panel=create(()=>0.15);panel.setAccount('a');
  host.querySelector('[data-placement-start="grammar"]').click();pick(-1);find('next').click();pick(1);
  const prompt=find('prompt').textContent, order=Array.from(host.querySelectorAll('input'),input=>input.value);
  const draftKey='english-rpg:placement:draft:v1:a',snapshot=stored.get(draftKey);
  assert.ok(validatePlacementDraft(JSON.parse(snapshot)));
  panel=create(()=>0.99);panel.setAccount('a');
  assert.equal(find('prompt').textContent,prompt);
  assert.deepEqual(Array.from(host.querySelectorAll('input'),input=>input.value),order);
  assert.equal(host.querySelector('input:checked').value,'1');
  panel.setAccount('b');assert.ok(find('start'));assert.equal(find('prompt'),null);
  panel.setAccount('a');find('prev').click();assert.equal(host.querySelector('input:checked').value,'-1');
  for(let i=0;i<12;i++){pick(0);find('next').click();}
  assert.equal(JSON.parse(stored.get(draftKey)),null);
  assert.equal(JSON.parse(stored.get('english-rpg:diagnostic:grammar:v1:a')).length,1);
  // A stale saved draft left by a failed clear must not reopen an already submitted attempt.
  stored.set(draftKey,snapshot);
  panel=create(()=>0.5);panel.setAccount('a');assert.ok(find('start'));assert.equal(find('prompt'),null);
  find('start').click();pick(0);find('exit').click();
  assert.equal(JSON.parse(stored.get(draftKey)),null);
  assert.equal(panel.latest(),null);
  panel=create(()=>0.5);panel.setAccount('a');assert.ok(find('start'));
 }finally{dom.window.close();}
});

test('reject corrupt draft and accurately report inaccessible storage',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
 const bank=skillDiagnosticQuestions.grammar;
 const draft={mode:'grammar',attemptId:'test',index:0,round:bank.map(item=>({id:item.id,order:[0,1,2]})),answers:bank.map(()=>null)};
 assert.ok(validatePlacementDraft(draft));
 assert.equal(validatePlacementDraft({...draft,index:1}),null);
 assert.equal(validatePlacementDraft({...draft,round:draft.round.map((row,i)=>i===0?{...row,order:[0,0,2]}:row)}),null);
 assert.equal(validatePlacementDraft({...draft,mode:'__proto__'}),null);
 try{
  const panel=mountPlacementDiagnostic(host,{escape:x=>x,storage:{getItem:()=>{throw Error('disabled')},setItem:()=>{throw Error('disabled')}},goLesson:()=>{}});
  panel.setAccount('a');host.querySelector('[data-placement-start="grammar"]').click();
  assert.match(host.querySelector('[data-placement-draft-status]').textContent,/только в памяти/);
  host.querySelector('input[value="0"]').click();assert.equal(host.querySelector('[data-placement-next]').disabled,false);
 }finally{dom.window.close();}
});

test('a failed completed diagnostic offers an idempotent retry, not a new test that overwrites its draft',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),stored=new Map(),historyKey='english-rpg:diagnostic:grammar:v1:one',draftKey='english-rpg:placement:draft:v1:one';
 let failing=true,clearFailing=false,completions=0;
 const mount=()=>mountPlacementDiagnostic(host,{escape:x=>x,storage:{
  getItem:key=>stored.get(key),setItem:(key,value)=>{if((key===historyKey&&failing)||(key===draftKey&&value==='null'&&clearFailing))throw Error('quota');stored.set(key,value);}
 },goLesson:()=>{},onComplete:()=>completions++,random:()=>0.5,now:()=>1700000000000});
 const find=key=>host.querySelector('[data-placement-'+key+']');
 try{
  let panel=mount();panel.setAccount('one');host.querySelector('[data-placement-start="grammar"]').click();
  for(let i=0;i<12;i++){host.querySelector('input[value="0"]').click();find('next').click();}
  assert.match(find('save-warning').textContent,/остались в черновике/);assert.equal(find('start'),null);assert.equal(find('menu'),null);
  const completed=JSON.parse(stored.get(draftKey));assert.ok(validatePlacementDraft(completed));assert.equal(completed.index,11);assert.ok(completed.answers.every(x=>x===0));
  find('retry-save').click();assert.equal(find('history').querySelectorAll('li').length,0);assert.equal(completions,0);
  panel=mount();panel.setAccount('two');assert.ok(find('start'));panel.setAccount('one');assert.match(host.textContent,/Задание 12\/12/);assert.equal(host.querySelector('input:checked').value,'0');
  find('next').click();assert.ok(find('retry-save'));
  failing=false;const retry=find('retry-save');retry.click();assert.equal(find('retry-save'),null);
  assert.equal(JSON.parse(stored.get(draftKey)),null);assert.equal(JSON.parse(stored.get(historyKey)).length,1);
  assert.equal(JSON.parse(stored.get(historyKey))[0].attemptId,completed.attemptId);
  retry.click();assert.equal(JSON.parse(stored.get(historyKey)).length,1);assert.equal(completions,1);
  assert.ok(find('start'));assert.ok(find('menu'));
  const original=stored.get(historyKey);failing=true;find('start').click();
  for(let i=0;i<12;i++){host.querySelector('input[value="1"]').click();find('next').click();}
  assert.equal(find('history').querySelectorAll('li').length,1);
  clearFailing=true;find('discard').click();assert.match(find('save-warning').textContent,/Не удалось удалить/);assert.ok(find('retry-save'));
  assert.ok(JSON.parse(stored.get(draftKey)));clearFailing=false;find('discard').click();assert.ok(find('start'));assert.equal(find('history').querySelectorAll('li').length,1);
  assert.equal(stored.get(historyKey),original);assert.equal(JSON.parse(stored.get(draftKey)),null);
 }finally{dom.window.close();}
});

test('only confirmed placement results contribute to mock evidence, including after retry',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),stored=new Map(),historyKey='english-rpg:placement:v1:one';
 const old={attemptId:'old',at:10,answers:placementQuestions.map(()=>1)},newer={attemptId:'newer',at:20,answers:placementQuestions.map(()=>-1)};
 stored.set(historyKey,JSON.stringify([...Array(8).fill(null),old,newer]));
 let failing=true,completions=0;
 const mount=()=>mountPlacementDiagnostic(host,{escape:x=>x,storage:{getItem:key=>stored.get(key),setItem:(key,value)=>{if(key===historyKey&&failing)throw Error('quota');stored.set(key,value);}},goLesson:()=>{},onComplete:()=>completions++,random:()=>0.5,now:()=>30});
 const find=key=>host.querySelector('[data-placement-'+key+']');
 try{
  let panel=mount();panel.setAccount('one');const before=panel.latest();assert.equal(before.at,20);
  find('start').click();for(let i=0;i<24;i++){host.querySelector('input[value="0"]').click();find('next').click();}
  assert.deepEqual(panel.latest(),before);assert.equal(completions,0);
  panel=mount();panel.setAccount('one');find('next').click();assert.deepEqual(panel.latest(),before);
  failing=false;find('retry-save').click();assert.equal(panel.latest().at,30);assert.equal(completions,1);
  assert.equal(panel.latest().bands[0].grammar.correct,2);
  assert.deepEqual(JSON.parse(stored.get(historyKey)).map(row=>row.at),[30,20,10]);
 }finally{dom.window.close();}
});
