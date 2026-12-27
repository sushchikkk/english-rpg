import test from 'node:test';
import assert from 'node:assert/strict';
import {examCenterOverview} from '../exam-center.js';
import {campaignLessons} from '../campaign-content.js';
import {foundationLessons} from '../foundation-expansion.js';

const now=Date.parse('2026-03-05T12:00:00Z');
const lessons=[...campaignLessons,...foundationLessons];
const order=[0,7,1,2,3,4,5,6];
const attempts=[
 {exam_id:'campaign-0-7',score:4,total:4,passed:true,created_at:'2026-03-02T11:00:00Z'},
 {exam_id:'campaign-1-0',score:1,total:3,passed:false,created_at:'2026-03-04T11:00:00Z'},
 {exam_id:'campaign-2-9',score:4,total:4,passed:true,created_at:'2026-03-06T11:00:00Z'}
];
const isChapterOpen=chapter=>[0,7,1].includes(chapter);
const isLessonOpen=lesson=>lesson.boss?lesson.chapter===0:isChapterOpen(lesson.chapter);
const state={lessons,attempts,ready:true,isChapterOpen,isLessonOpen,order,now};

test('exam center lists the seven actual guardians and identifies the next chapter requirement',()=>{
 const overview=examCenterOverview(state);
 assert.deepEqual(overview.cards.map(card=>card.lesson.chapter),[0,7,1,2,3,4,5]);
 assert.equal(overview.cards[0].status,'passed');
 assert.equal(overview.cards[1].status,'locked');
 assert.equal(overview.cards[1].pending[0].id,'campaign-7-0');
 assert.equal(overview.cards[3].gate.id,'campaign-1-9');
 assert.equal(overview.cards[3].last,null);
 assert.equal(overview.history.length,2);
 assert.equal(overview.reviews[0].l.id,'campaign-1-0');
 assert.equal(overview.reviews[0].m.weak,true);
});

test('unsynchronized cards disclose no private attempt data or inferred defaults',()=>{
 const overview=examCenterOverview({...state,ready:false});
 assert.ok(overview.cards.every(card=>card.status==='unknown'&&!card.open&&!card.last));
 assert.deepEqual(overview.reviews,[]);
 assert.deepEqual(overview.history,[]);
});
