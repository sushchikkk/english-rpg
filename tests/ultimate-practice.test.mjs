import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createUltimate} from '../ultimate-engine.js';
import {alignWords} from '../dictation-review.js';

function setup({align}={}){
 const dom=new JSDOM('<div id="ultimateMedia"></div><div id="ultimateTutor"></div>',{url:'https://example.test'});
 const $=id=>dom.window.document.getElementById(id);
 let user={id:'a'},release=null,fail=false,failHub=false;const writes=[];
 const api={$,e:s=>String(s).replaceAll('<','&lt;').replaceAll('>','&gt;'),getUser:()=>user,getProfile:()=>({}),getRecords:()=>[],getAttempts:()=>[],getLessons:()=>[],loadRows:async()=>[],align:align||(()=>({score:80,parts:[{kind:'good',text:'hello'},{kind:'missing',text:'world'}]})),db:{from:table=>({insert:row=>new Promise(resolve=>{writes.push({table,row});release=()=>{resolve(fail?{error:{message:'offline'}}:{error:null});fail=false;};})})},loadHub:async()=>{if(failHub)throw Error('offline journal');}};
 const ultimate=createUltimate(api);ultimate.render();
 const input=(el,v)=>{el.value=v;el.dispatchEvent(new dom.window.Event('input',{bubbles:true}));};
 const submit=f=>f.dispatchEvent(new dom.window.Event('submit',{bubbles:true,cancelable:true}));
 return {dom,$,ultimate,writes,input,submit,finish:async()=>{release();await new Promise(r=>setTimeout(r,0));},fail:()=>fail=true,failHub:()=>failHub=true,switchUser:id=>{user={id};ultimate.reset();ultimate.render();}};
}
test('media drafts survive sync, save is single-flight, retry does not duplicate a successful record',async()=>{
 const s=setup();try{
 const {$,ultimate,input,writes}=s;
 input($('mediaTitle'),'Original practice');input($('mediaAttempt'),'hello');input($('mediaReference'),'hello world');
 ultimate.render();assert.equal($('mediaAttempt').value,'hello');
 $('mediaCompare').click();assert.equal($('mediaSave').disabled,false);
 $('mediaSave').click();$('mediaSave').click();ultimate.render();assert.equal(writes.length,1);assert.equal($('mediaAttempt').disabled,true);
 s.fail();await s.finish();assert.match($('mediaStatus').textContent,/Не удалось/);assert.equal($('mediaSave').disabled,false);
 $('mediaSave').click();s.failHub();await s.finish();assert.match($('mediaStatus').textContent,/Сохранено, но журнал/);assert.equal($('mediaSave').disabled,true);
 assert.equal(writes[1].row.content,'hello');assert.equal(writes[1].row.metadata.verified,false);assert.equal(writes[1].table,'rpg_learning_records');
 ultimate.reset();ultimate.render();assert.equal($('mediaAttempt').value,'hello');assert.equal($('mediaSave').disabled,true);
 input($('mediaAttempt'),'hello world');assert.equal($('mediaSave').disabled,true);$('mediaCompare').click();assert.equal($('mediaSave').disabled,false);$('mediaClear').click();assert.equal($('mediaAttempt').value,'');ultimate.reset();ultimate.render();assert.equal($('mediaReference').value,'');
 }finally{s.dom.window.close();}
});
test('tutor feedback stays intact through refresh and failed save, and cannot leak across accounts',async()=>{
 const s=setup();try{
 const {$,ultimate,input,submit,writes}=s;
 const f=$('ultimateFeedback'),v=f.elements.namedItem('feedback');input(v,'Use past tense in this sentence.');ultimate.render();assert.equal($('ultimateFeedback'),f);
 submit(f);submit(f);assert.equal(writes.length,1);assert.equal(v.disabled,true);
 s.fail();await s.finish();assert.equal(v.value,'Use past tense in this sentence.');assert.match($('ultimateTutorStatus').textContent,/Не удалось/);
 submit(f);await s.finish();assert.equal(f.querySelector('button').disabled,true);assert.equal(writes[1].row.metadata.verified,false);
 ultimate.reset();ultimate.render();assert.equal($('ultimateFeedback').elements.namedItem('feedback').value,v.value);assert.equal($('ultimateFeedback').querySelector('button').disabled,true);
 const f2=$('ultimateFeedback');input(f2.elements.namedItem('feedback'),'Another original note');submit(f2);
 s.switchUser('b');assert.equal($('ultimateFeedback').elements.namedItem('feedback').value,'');await s.finish();assert.equal($('ultimateTutorStatus').textContent,'');assert.equal(writes[2].row.user_id,'a');
 s.switchUser('a');assert.equal($('ultimateFeedback').elements.namedItem('feedback').value,'Another original note');assert.equal($('ultimateFeedback').querySelector('button').disabled,true);$('ultimateTutorClear').click();ultimate.reset();ultimate.render();assert.equal($('ultimateFeedback').elements.namedItem('feedback').value,'');
 }finally{s.dom.window.close();}
});

test('media lab focuses two difficult user-supplied lines and retries without modifying the saved result',async()=>{
 const s=setup({align:alignWords});try{
 const {$,input,writes}=s;
 input($('mediaTitle'),'My own recording');input($('mediaAttempt'),'The train was late We outside Then we found bus.');
 input($('mediaReference'),'The train was late\nWe waited outside\nThen we found a taxi.');
 $('mediaCompare').click();
 const overview=$('mediaResult').querySelector('[data-media-overview]'),buttons=[...overview.querySelectorAll('[data-media-focus]')];
 assert.equal(buttons.length,2);assert.match(overview.textContent,/Пропущено: 2.*Заменено: 1/);
 const mainText=overview.textContent,ref=$('mediaReference').closest('details');
 buttons[0].click();assert.equal(overview.hidden,true);assert.equal(ref.hidden,true);assert.equal($('mediaSave').disabled,true);assert.equal($('mediaAttempt').disabled,true);
 const q=key=>$('mediaResult').querySelector('[data-dr-'+key+']');
 assert.equal(q('play').hidden,true);assert.ok(!q('feedback').textContent.includes('Then we found a taxi.'));
 input(q('answer'),'Then we found a taxi.');q('check').click();assert.match(q('feedback').textContent,/100%/);
 assert.equal(writes.length,0);assert.equal(overview.textContent,mainText);
 q('close').click();assert.equal(overview.hidden,false);assert.equal(ref.hidden,false);assert.equal($('mediaSave').disabled,false);assert.equal(q('answer').value,'');
 $('mediaSave').click();await s.finish();assert.equal(writes.length,1);assert.equal(writes[0].row.content,'The train was late We outside Then we found bus.');assert.equal(writes[0].row.metadata.score,75);
 buttons[1].click();assert.equal(ref.hidden,true);const stale=q('check');s.switchUser('b');stale.click();assert.equal($('mediaAttempt').value,'');assert.equal($('mediaResult').textContent,'');assert.equal(writes.length,1);
 s.switchUser('a');assert.equal($('mediaSave').disabled,true);assert.equal($('mediaResult').querySelector('[data-media-retry]').hidden,true);
 }finally{s.dom.window.close();}
});
test('media lab rejects tokenized oversized input and references with no English words',()=>{
 const s=setup({align:alignWords});try{const {$,input,writes}=s;input($('mediaAttempt'),'hello');input($('mediaReference'),'???');$('mediaCompare').click();assert.match($('mediaStatus').textContent,/английские слова/);assert.equal($('mediaSave').disabled,true);
 input($('mediaReference'),Array(301).fill('hello').join('-'));$('mediaCompare').click();assert.match($('mediaStatus').textContent,/300 слов/);assert.equal($('mediaSave').disabled,true);assert.equal(writes.length,0);
 }finally{s.dom.window.close();}
});
