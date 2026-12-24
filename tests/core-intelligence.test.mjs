import test from 'node:test';
import assert from 'node:assert/strict';
import {examReview, questionHistory} from '../grammar-review.js';
import {fillAdventure, planDurations, clockSeconds} from '../daily-adventure.js';
import {buildUniverseMissions} from '../universe-engine.js';
import {architectureExercises} from '../sentence-architecture.js';
import {campaignLessons} from '../campaign-content.js';

const when = (day, hour=12) => new Date(2026, 0, day, hour).toISOString();
const attempt = (day, score, hour) => ({created_at:when(day,hour), score, total:3, passed:score===3});

test('exam repetition grows only after a scheduled success and drops after a mistake', ()=>{
 const history=[attempt(1,3),attempt(1,3,13),attempt(2,3),attempt(3,3)];
 assert.equal(examReview(history,Date.parse(when(3))).interval,2);
 assert.equal(examReview(history,Date.parse(when(3))).credits,2);
 assert.equal(examReview(history,Date.parse(when(4))).timing,'today');
 assert.equal(examReview(history,Date.parse(when(5))).timing,'overdue');
 const lapse=examReview([...history,attempt(5,1),attempt(5,3,13)],Date.parse(when(5,14)));
 assert.equal(lapse.interval,1);
 assert.equal(lapse.credits,0);
 assert.equal(lapse.timing,'upcoming');
});

test('error history separates recovered questions from recurring errors and ignores missing evidence', ()=>{
 const lesson={id:'a',questions:[{choices:['a','b']},{choices:['c','d']}]};
 const history=[
  {created_at:when(4),correct_flags:[true,false],selected_answers:[1,0]},
  {created_at:when(3)},
  {created_at:when(2),correct_flags:[false,false],selected_answers:[0,0]}
 ];
 const [one,two]=questionHistory(lesson,history);
 assert.deepEqual([one.mistakes,one.successes,one.unresolved,one.answer],[1,1,false,'a']);
 assert.deepEqual([two.mistakes,two.successes,two.unresolved,two.answer],[2,0,true,'c']);
});

test('daily routes fill each preset with or without a campaign lesson', ()=>{
 for(const nextLesson of [null,{id:'x',title:'Example'}]){
  for(const duration of planDurations){
   const route=fillAdventure(buildUniverseMissions({nextLesson}),duration);
   assert.equal(route.reduce((n,task)=>n+task.minutes,0),duration);
   assert.equal(new Set(route.map(task=>task.id)).size,route.length);
   if(duration===180){
    assert.ok(route.filter(task=>task.kind==='пауза').length>=3);
    assert.ok(route.some(task=>task.id==='writing-draft'));
   }
  }
 }
 assert.equal(clockSeconds({limit:300,left:300,endsAt:301000},41000),260);
 assert.equal(clockSeconds({limit:300,left:260,endsAt:0},41000),260);
 assert.equal(clockSeconds({limit:300,left:300,endsAt:301000},401000),0);
});

test('Sentence Architecture links unique exercises to real campaign lessons', ()=>{
 assert.equal(new Set(architectureExercises.map(item=>item.id)).size,10);
 for(const item of architectureExercises){
  assert.ok(campaignLessons.some(lesson=>lesson.id===item.lessonId));
  assert.match(item.answer,/[.?]$/);
  assert.ok(item.explanation.length>25);
 }
});
