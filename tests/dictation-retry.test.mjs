import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {mountDictationRetry} from '../dictation-retry.js';
test('focused retry hides the transcript until answering, compares and resets independently',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),active=[],played=[];
 const ctrl=mountDictationRetry(host,{onActive:(a,focus,index)=>active.push([a,focus,index]),play:i=>played.push(i)});
 const q=k=>host.querySelector('[data-dr-'+k+']'),item={index:2,text:'We left it at home.'};
 assert.equal(host.hidden,true);assert.ok(ctrl.open(item));assert.equal(ctrl.active,true);assert.equal(host.hidden,false);
 assert.equal(host.textContent.includes(item.text),false);q('play').click();assert.deepEqual(played,[2]);
 q('check').click();assert.match(q('feedback').textContent,/Сначала/);assert.ok(!q('feedback').textContent.includes(item.text));
 q('answer').value='We left it at work.';q('check').click();assert.match(q('feedback').textContent,/80%/);assert.match(q('feedback').textContent,/work → home/);
 q('reset').click();assert.equal(q('answer').value,'');assert.equal(q('feedback').textContent,'');
 q('answer').value=item.text;q('check').click();assert.match(q('feedback').textContent,/100%/);
 q('close').click();assert.equal(ctrl.active,false);assert.equal(host.hidden,true);assert.equal(q('answer').value,'');assert.deepEqual(active,[[true,false,2],[false,true,2]]);
 dom.window.close();
});
test('disconnected or switched account cannot score or play a stale retry',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');let current=true,plays=0;
 const ctrl=mountDictationRetry(host,{isCurrent:()=>current,play:()=>plays++}),q=k=>host.querySelector('[data-dr-'+k+']');
 ctrl.open({index:0,text:'Private text.'});current=false;q('answer').value='Private text.';q('check').click();q('play').click();assert.equal(plays,0);assert.equal(q('feedback').textContent,'');
 ctrl.close();assert.equal(q('answer').value,'');assert.equal(ctrl.open({index:0,text:'New'}),false);dom.window.close();
});

test('external-source retry never calls synthesized playback, even by a synthetic click',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');let plays=0;
 const ctrl=mountDictationRetry(host,{externalSource:true,play:()=>plays++}),q=k=>host.querySelector('[data-dr-'+k+']');
 ctrl.open({index:1,text:'The door was open.'});assert.equal(q('play').hidden,true);assert.equal(q('play').disabled,true);
 q('play').dispatchEvent(new dom.window.MouseEvent('click'));assert.equal(plays,0);
 assert.match(host.textContent,/своём плеере/);assert.ok(!host.textContent.includes('The door was open.'));
 q('answer').value='The door was open.';q('check').click();assert.match(q('feedback').textContent,/100%/);
 ctrl.close();assert.equal(q('answer').value,'');dom.window.close();
});
