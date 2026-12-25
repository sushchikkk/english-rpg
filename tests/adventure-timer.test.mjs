import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createUniverse, localDay, studyStreak} from '../universe-engine.js';

test('daily streak excludes future activity even on the current calendar day',()=>{
 const now=new Date('2026-03-29T12:00:00');
 assert.equal(studyStreak([{created_at:'2026-03-29T20:00:00'},{created_at:'2026-03-28T10:00:00'}],now),0);
 assert.equal(studyStreak([{created_at:'2026-03-29T10:00:00'},{created_at:'2026-03-28T10:00:00'}],now),2);
});

test('Daily Adventure timer survives navigation, supports reset and isolates account drafts',async()=>{
 const dom=new JSDOM('<main><div id="universeControl"></div></main>',{url:'https://test.invalid/'});
 const {$, e}= { $:id=>dom.window.document.getElementById(id),
  e:value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')};
 globalThis.document=dom.window.document;
 globalThis.localStorage=dom.window.localStorage;
 let uid='test-a';
 const key=()=> 'english-rpg:universe:'+uid+':'+localDay();
 const universe=createUniverse({$,e,getUser:()=>({id:uid}),getProfile:()=>({skill_progress:{grammar:30}}),
  getNextLesson:()=>({id:'lesson1',title:'Practice'}),goPage:()=>{},goLesson:()=>{}});
 try{
  universe.render();
  $('universeNote').value='Keep the note';
  $('universeNote').dispatchEvent(new dom.window.Event('input'));
  $('universeTimerToggle').click();
  assert.equal($('universeTimerToggle').textContent,'Пауза');
  document.querySelector('main').hidden=true;
  // Simulate elapsed time while the learner is on another screen.
  const snapshot=JSON.parse(localStorage.getItem(key()));
  assert.ok(snapshot.timer.endsAt>Date.now());
  await new Promise(resolve=>setTimeout(resolve,1100));
  document.querySelector('main').hidden=false;
  await new Promise(resolve=>setTimeout(resolve,1050));
  assert.notEqual($('universeClock').textContent,'20:00');
  $('universeTimerToggle').click();
  assert.equal($('universeTimerToggle').textContent,'Продолжить');
  $('universeTimerReset').click();
  assert.equal(JSON.parse(localStorage.getItem(key())).timer,null);
  assert.equal($('universeNote').value,'Keep the note');
  assert.equal($('universeClock').textContent,'20:00');
  assert.equal($('universeTimerReset').disabled,true);
  // A stale event from an old account must not overwrite the next account.
  const stale=$('universeNote');
  uid='test-b';universe.render();
  stale.value='Private text';
  stale.dispatchEvent(new dom.window.Event('input'));
  assert.equal($('universeNote').value,'');
  assert.equal(localStorage.getItem(key()),null);
  uid='test-a';universe.render();
  assert.equal($('universeNote').value,'Keep the note');
  // Invalid timer storage is ignored, without losing the note.
  const saved=JSON.parse(localStorage.getItem(key()));
  localStorage.setItem(key(),JSON.stringify({...saved,timer:{id:'campaign:lesson1',limit:1200,left:-1,endsAt:0}}));
  universe.reset();universe.render();
  assert.equal($('universeNote').value,'Keep the note');
  assert.equal($('universeTimerReset').disabled,true);
 } finally {
  universe.reset();dom.window.close();delete globalThis.document;delete globalThis.localStorage;
 }
});
