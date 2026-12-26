import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createPracticeReviewExport,formatPracticeReview} from '../practice-review-export.js';

const row={id:423,user_id:'account-marker',title:'At the station',content:'My saved response.',correction:'Private feedback',metadata:{private:'internal marker'}};

test('teacher packet exports just the requested work and sets the limits of speaking feedback',()=>{
 const text=formatPracticeReview(row,'speaking');
 assert.match(text,/At the station/);
 assert.match(text,/My saved response/);
 assert.match(text,/Аудио и подтверждённой транскрипции в пакете нет/);
 assert.match(text,/english-rpg-feedback-v1/);
 for(const fragment of ['account-marker','Private feedback','internal marker'])assert.ok(!text.includes(fragment));
});

test('an edited preview copies only when requested and reset clears account text',async()=>{
 const dom=new JSDOM('<button>Open</button>');
 try{
  const {document,navigator}=dom.window;
  const copied=[];
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{copied.push(text);}}});
  const exporter=createPracticeReviewExport(document,'writing');
  document.body.append(exporter.panel);
  const open=document.querySelector('button');
  exporter.open(row,open);
  assert.deepEqual(copied,[]);
  const input=exporter.panel.querySelector('textarea');
  input.value='Edited preview with personal details removed.';
  exporter.open(row,open);
  assert.equal(input.value,'Edited preview with personal details removed.');
  exporter.panel.querySelector('[data-review-copy]').click();
  await Promise.resolve();
  assert.deepEqual(copied,[input.value]);
  exporter.reset();
  assert.equal(input.value,'');
  assert.equal(exporter.panel.hidden,true);
 }finally{dom.window.close();}
});
