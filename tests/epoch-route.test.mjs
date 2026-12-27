import test from 'node:test';
import assert from 'node:assert/strict';
import {buildEpochRoute,chapterGateId} from '../epoch-route.js';
import {campaignLessons} from '../campaign-content.js';
import {foundationLessons} from '../foundation-expansion.js';

const order=[0,7,1,2,3,4,5,6];
const lessons=[...campaignLessons,...foundationLessons];

test('all eight epochs use existing lesson IDs and their actual gate checks',()=>{
 assert.equal(chapterGateId(7,lessons),'campaign-0-7');
 assert.equal(chapterGateId(1,lessons),'campaign-7-12');
 for(const chapter of [2,3,4,5,6]){
  const gate=lessons.find(lesson=>lesson.id===chapterGateId(chapter,lessons));
  assert.equal(gate.chapter,chapter-1);
  assert.ok(gate.boss);
 }
 const state={order,lessons,passed:new Set(['campaign-0-0']),isChapterOpen:chapter=>chapter===0,
  isLessonOpen:lesson=>lesson.chapter===0&&!lesson.boss,active:0,ready:true};
 const route=buildEpochRoute(state);
 assert.deepEqual(route.map(epoch=>epoch.chapter),order);
 assert.equal(new Set(route.map(epoch=>epoch.name)).size,8);
 assert.equal(route.reduce((n,epoch)=>n+epoch.total,0),lessons.length);
 assert.equal(route[0].status,'current');
 assert.equal(route[0].completed,1);
 assert.equal(route[0].next.id,'campaign-0-1');
 assert.equal(route[1].gate.id,'campaign-0-7');
 assert.equal(route[1].next,null);
 assert.ok(buildEpochRoute({...state,ready:false}).every(epoch=>epoch.status==='unknown'&&!epoch.next));
});
