import test from 'node:test';
import assert from 'node:assert/strict';
import {delayedQueue} from '../delayed-grammar.js';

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
 saved[due.id]={day:'2026-01-12',correct:true,count:2};
 assert.equal(delayedQueue([mistake],saved,day(20))[0].status,'done');
 assert.equal(delayedQueue([{...mistake,lastErrorAt:day(19).toISOString()}],saved,day(20))[0].status,'due');
 assert.deepEqual(delayedQueue([{...mistake,focus:null}],saved,day(20)),[]);
});
