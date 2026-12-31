import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {grammarArticles} from '../grammar-articles.js';
import {grammarSkills,grammarSkillArticles} from '../grammar-skill-tree.js';
import {mountGrammarEncyclopedia,searchGrammarArticles} from '../grammar-encyclopedia.js';
import {campaignLessons} from '../campaign-content.js';
import {foundationLessons} from '../foundation-expansion.js';
import {writingQuests,countWritingWords} from '../writing-workshop.js';

test('reference articles cover six levels and point to real lessons and related articles',()=>{
 const ids=new Set(grammarArticles.map(article=>article.id));
 const lessons=new Set([...campaignLessons,...foundationLessons].map(lesson=>lesson.id));
 assert.equal(grammarArticles.length,21);
 assert.equal(ids.size,grammarArticles.length);
 assert.deepEqual([...new Set(grammarArticles.map(article=>article.level))],['A1','A2','B1','B2','C1','C2']);
 for(const article of grammarArticles){
  if(article.lessonId)assert.ok(lessons.has(article.lessonId),article.id);else assert.ok(writingQuests.some(q=>q.id===article.writingQuest),article.id);
  assert.ok(article.related.every(id=>id!==article.id&&ids.has(id)),article.id);
  for(const key of ['rule','formula','example','negative','question','exception','mistake','comparison','dialect'])assert.ok(article[key]?.length>8);
 }
 assert.deepEqual(searchGrammarArticles('yesterday ключ','B1').map(article=>article.id),['perfect']);
 assert.equal(searchGrammarArticles('yesterday ключ','A1').length,0);
 assert.deepEqual(searchGrammarArticles('наречие','C1',new Set(['inversion'])).map(article=>article.id),['inversion']);
 assert.deepEqual(Object.keys(grammarSkillArticles),grammarSkills.map(skill=>skill.id));
 assert.ok(Object.values(grammarSkillArticles).every(id=>ids.has(id)));
});

test('reference favorites and notes are account scoped and retain unsaved local edits on storage failure',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test'});
 const host=dom.window.document.querySelector('div'),stored=new Map(),opened=[];
 let blocked=false;
 const guide=mountGrammarEncyclopedia(host,{
  escape:value=>value,storage:{getItem:key=>stored.get(key),setItem(key,value){if(blocked)throw Error('offline');stored.set(key,value);}},
  goLesson:id=>opened.push(id),getMastery:()=> 'Discovered'
 });
 const find=key=>host.querySelector('[data-ge-'+key+']');
 const input=(key,value)=>{find(key).value=value;find(key).dispatchEvent(new dom.window.Event('input'));};
 try{
  guide.setAccount('one');
  input('search','yesterday ключ');assert.match(find('detail').textContent,/Present Perfect/);
  input('note','Сохранённая заметка');find('star').click();find('favorites').click();
  assert.equal(find('star').getAttribute('aria-pressed'),'true');
  find('practice').click();assert.deepEqual(opened,['campaign-1-3']);
  blocked=true;input('note','Временная заметка');
  assert.match(find('storage').textContent,/до выхода/);
  find('related').click();input('search','yesterday ключ');assert.equal(find('note').value,'Временная заметка');
  guide.setAccount('two');input('search','yesterday ключ');assert.equal(find('note').value,'');assert.equal(find('star').getAttribute('aria-pressed'),'false');
  guide.setAccount('one');input('search','yesterday ключ');assert.equal(find('note').value,'Сохранённая заметка');assert.equal(find('star').getAttribute('aria-pressed'),'true');
  guide.setAccount(null);assert.equal(find('note'),null);
 }finally{dom.window.close();}
});

test('comparison reference has a meaningful writing exercise without inventing a campaign exam',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test'});const host=dom.window.document.querySelector('div'),opened=[];
 const guide=mountGrammarEncyclopedia(host,{escape:x=>String(x),storage:dom.window.localStorage,goLesson:id=>{throw Error('Standalone reference must not link to exam '+id);},getMastery:id=>{assert.ok(id);return 'Discovered';},goWritingQuest:id=>opened.push(id)});
 try{
  guide.setAccount('learner');assert.deepEqual(searchGrammarArticles('most cheapest','A2').map(x=>x.id),['comparison']);
  assert.ok(guide.openArticle('comparison'));assert.match(host.textContent,/Самостоятельная тема · без экзамена и XP/);
  assert.match(host.textContent,/as wide as/);assert.equal(host.querySelector('[data-ge-practice]'),null);
  host.querySelector('[data-ge-writing]').click();assert.deepEqual(opened,['model-three-jackets']);
  const q=writingQuests.find(q=>q.id===opened[0]);assert.equal(q.source.length,3);assert.equal(q.checks.length,5);assert.match(q.model,/both cost sixty euros/);assert.ok(countWritingWords(q.model)>=q.min&&countWritingWords(q.model)<=q.max);
  host.querySelector('[data-ge-related="quantifiers"]').click();assert.ok(host.querySelector('[data-ge-practice]'));
 }finally{dom.window.close();}
});


test('time relations reference distinguishes deadlines, duration and starting points and opens the real writing quest',()=>{
 const doc=new JSDOM('<div></div>',{url:'https://example.test'}),host=doc.window.document.querySelector('div'),opened=[];
 const guide=mountGrammarEncyclopedia(host,{escape:String,storage:doc.window.localStorage,goLesson:()=>assert.fail('standalone reference must not invent a lesson'),getMastery:()=> 'Discovered',goWritingQuest:id=>opened.push(id)});
 try{
  guide.setAccount('one');assert.ok(searchGrammarArticles('крайний срок until','A2').some(x=>x.id==='time-relations'));
  assert.ok(guide.openArticle('time-relations'));
  assert.match(host.textContent,/By 12:00 — не позднее полудня/);
  assert.match(host.textContent,/Until 12:00 — действие продолжается/);
  assert.match(host.textContent,/during \+ существительное/);
  assert.match(host.textContent,/since \+ начальная точка/);
  assert.equal(host.querySelector('[data-ge-practice]'),null);
  host.querySelector('[data-ge-writing]').click();assert.deepEqual(opened,['model-time-window']);
  const q=writingQuests.find(x=>x.id===opened[0]);assert.equal(q.source.length,2);assert.equal(q.checks.length,5);
  assert.match(q.model,/by eleven/);assert.match(q.model,/until 12:30/);assert.match(q.model,/at about 10:15/);
  assert.ok(countWritingWords(q.model)>=q.min&&countWritingWords(q.model)<=q.max);
  host.querySelector('[data-ge-related="prepositions"]').click();assert.ok(host.querySelector('[data-ge-related="time-relations"]'));
 }finally{doc.window.close();}
});
