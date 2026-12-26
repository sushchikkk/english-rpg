import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {filterExamHistory,recordedQuestionResults,createExamJournal} from '../exam-journal.js';
const lessons=[{id:'one',title:'Participle Clauses',skill:'Grammar',level:'B1'},{id:'two',title:'First Words',skill:'Reading',level:'A1'}];
const now=Date.parse('2026-03-15T12:00:00Z');
const rows=[
 {id:1,exam_id:'one',created_at:'2026-03-15T09:00:00Z',score:2,total:3,passed:false,reward:0,correct_flags:[true,false,true],selected_answers:[0,1,2]},
 {id:2,exam_id:'one',created_at:'2026-03-14T09:00:00Z',score:3,total:3,passed:true,reward:50},
 {id:3,exam_id:'two',created_at:'2026-02-01T10:00:00Z',score:2,total:2,passed:true,reward:20}
];
test('exam history filters actual attempts, dates, scores and server-awarded XP rather than mastery',()=>{
 const all=filterExamHistory(rows,lessons,{},now);assert.equal(all.entries.length,3);assert.equal(all.lessons,2);assert.equal(all.passed,2);assert.equal(all.perfect,2);assert.equal(all.xp,70);
 assert.deepEqual(filterExamHistory(rows,lessons,{query:'participle',level:'B1',result:'failed'},now).entries.map(r=>r.id),[1]);
 assert.deepEqual(filterExamHistory(rows,lessons,{days:'7',result:'perfect'},now).entries.map(r=>r.id),[2]);
 assert.equal(filterExamHistory(rows,lessons,{level:'C2'},now).entries.length,0);
});
test('only consistent server-recorded correctness details are displayed',()=>{
 assert.deepEqual(recordedQuestionResults(rows[0]),[{number:1,correct:true,selected:1},{number:2,correct:false,selected:2},{number:3,correct:true,selected:3}]);
 assert.equal(recordedQuestionResults(rows[1]),null);
 assert.equal(recordedQuestionResults({...rows[0],correct_flags:[true,true,true]}),null);
 assert.equal(recordedQuestionResults({...rows[0],correct_flags:[1,0,1]}),null);
 assert.equal(recordedQuestionResults({...rows[0],selected_answers:[null,2,-1]})[0].selected,null);
});
test('journal shows all history in batches, retains filters and expansion across sync, and resets account data',()=>{
 const dom=new JSDOM('<div id="history" class="rpg-scroll"></div>',{url:'https://example.test'}),doc=dom.window.document;
 const root=doc.getElementById('history'),$=id=>doc.getElementById(id),opened=[];
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 const journal=createExamJournal(root,lessons,escape,id=>opened.push(id));
 const many=Array.from({length:65},(_,i)=>({...rows[i%3],id:i+1}));
 journal.update(many,true,'');assert.equal(root.querySelectorAll('details.record').length,20);$('examHistoryMore').click();assert.equal(root.querySelectorAll('details.record').length,40);$('examHistoryMore').click();$('examHistoryMore').click();assert.equal(root.querySelectorAll('details.record').length,65);
 $('examHistoryQuery').value='participle';$('examHistoryQuery').dispatchEvent(new dom.window.Event('input'));assert.equal(root.querySelectorAll('details.record').length,20);
 const first=root.querySelector('details');first.open=true;first.querySelector('button').click();assert.deepEqual(opened,['one']);
 journal.update(many,true,'');assert.equal($('examHistoryQuery').value,'participle');assert.equal(root.querySelector('details').open,true);
 journal.update(many,false,'offline');assert.match($('examHistoryCount').textContent,/последние загруженные/);
 journal.reset();assert.equal($('examHistoryQuery').value,'');assert.ok(!root.textContent.includes('Participle Clauses'));assert.match($('examHistoryCount').textContent,/синхронизации/);
 dom.window.close();
});
