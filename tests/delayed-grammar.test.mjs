import test from 'node:test';
import assert from 'node:assert/strict';
import {delayedQueue,matchesRecall,recallVariants} from '../delayed-grammar.js';
import {campaignLessons} from '../campaign-content.js';
import {foundationLessons} from '../foundation-expansion.js';
import {architectureFocus} from '../sentence-architecture.js';
import {prioritizeAdventure} from '../daily-adventure.js';
import {questionHistory} from '../grammar-review.js';

const day=n=>new Date(2026,0,n,12);
const mistake={id:'campaign-1-0:2',focus:{id:'architecture-aux-base',topic:'DO / DOES + V1'},
 lastErrorAt:day(10).toISOString(),l:{title:'Present-time Citadel'}};

test('a mistake opens a new sentence the next day, and a mismatch rotates it after another delay',()=>{
 const [initial]=delayedQueue([mistake],{},day(10));
 assert.equal(initial.status,'upcoming');
 assert.equal(initial.due,'2026-01-11');
 const [due]=delayedQueue([mistake],{},day(11));
 assert.equal(due.status,'due');
 const saved={[due.id]:{day:'2026-01-11',correct:false,count:1}};
 assert.equal(delayedQueue([mistake],saved,day(11))[0].status,'upcoming');
 const [retry]=delayedQueue([mistake],saved,day(12));
 assert.equal(retry.status,'due');
 assert.notEqual(retry.prompt,due.prompt);
 saved[due.id]={day:'2026-01-12',correct:true,streak:1,count:2};
 assert.equal(delayedQueue([mistake],saved,day(14))[0].status,'upcoming');
 assert.equal(delayedQueue([mistake],saved,day(15))[0].status,'due');
 saved[due.id]={day:'2026-01-15',correct:true,streak:2,count:3};
 assert.equal(delayedQueue([mistake],saved,day(20))[0].status,'done');
 assert.equal(delayedQueue([{...mistake,lastErrorAt:day(19).toISOString()}],saved,day(20))[0].status,'due');
 assert.deepEqual(delayedQueue([{...mistake,focus:null}],saved,day(20)),[]);
});

test('all mapped campaign constructions have paired recall prompts and legacy completions stay closed',()=>{
 const mapped=new Set([...campaignLessons,...foundationLessons].flatMap(lesson=>
  lesson.questions.map(question=>architectureFocus(lesson.id,question.prompt)?.id??[]).flat()));
 assert.equal(mapped.size,32);
 assert.deepEqual(new Set(Object.keys(recallVariants)),mapped);
 for(const pair of Object.values(recallVariants)){
  assert.equal(pair.length,2);
  assert.notEqual(pair[0][0],pair[1][0]);
 }
 const [due]=delayedQueue([mistake],{},day(11));
 assert.equal(delayedQueue([mistake],{[due.id]:{day:'2026-01-11',correct:true,count:1}},day(20))[0].status,'done');
});

test('real foundation error records distinguish a prohibition from a lack of obligation',()=>{
 const l=foundationLessons.find(lesson=>lesson.id==='campaign-7-7');
 const attempt={created_at:day(10).toISOString(),correct_flags:[false,false,true,true,true]};
 const known=questionHistory(l,[attempt],day(10)).map(entry=>({
  ...entry,l,focus:architectureFocus(l.id,entry.question.prompt)
 }));
 const first=delayedQueue(known,{},day(11));
 assert.equal(first.length,2);
 assert.ok(first.every(item=>item.status==='due'&&item.lessonId===l.id));
 const permission=first.find(item=>item.focusId==='architecture-foundation-no-need');
 const prohibition=first.find(item=>item.focusId==='architecture-foundation-must-not');
 assert.equal(matchesRecall(permission,"You don't have to bring a towel."),true);
 assert.equal(matchesRecall(permission,"You mustn't bring a towel."),false);
 assert.equal(matchesRecall(prohibition,"You mustn't open this window."),true);
 assert.equal(matchesRecall(prohibition,"You don't have to open this window."),false);
 const saved={[permission.id]:{correct:true,streak:1,count:1,day:'2026-01-11'}};
 const next=delayedQueue(known,saved,day(14)).find(item=>item.id===permission.id);
 assert.equal(next.status,'due');
 assert.notEqual(next.prompt,permission.prompt);
});

test('recall accepts authored alternatives but checks the position of relative clause commas',()=>{
 const relative={...mistake,focus:{id:'architecture-relative-nondefining'}};
 const [item]=delayedQueue([relative],{},day(11));
 assert.equal(matchesRecall(item,'My aunt, who lives upstairs, teaches chemistry.'),true);
 assert.equal(matchesRecall(item,'My aunt who lives, upstairs teaches, chemistry.'),false);
 const [cleft]=delayedQueue([{...mistake,focus:{id:'architecture-cleft-subject'}}],{},day(11));
 assert.equal(matchesRecall(cleft,'It was Ravi that fixed the printer.'),true);
});

test('adaptive routes prioritize available recall and due vocabulary before new work',()=>{
 const missions=[{id:'campaign:new'},{id:'vocabulary:due'},{id:'skill:reading'},
  {id:'exam',action:'review'},{id:'recall',action:'recall'}];
 assert.deepEqual(prioritizeAdventure(missions).map(item=>item.id),
  ['recall','exam','vocabulary:due','campaign:new','skill:reading']);
 const queue=delayedQueue([{...mistake,id:'a',mistakes:1},{...mistake,id:'b',mistakes:3}],{},day(11));
 assert.deepEqual(queue.map(item=>item.sourceId),['b','a']);
});
