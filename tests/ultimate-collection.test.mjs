import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createUltimate} from '../ultimate-engine.js';

const settle=()=>new Promise(r=>setTimeout(r,0));
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function setup(words=[{id:1,word:'apple',translation:'яблоко'}]){
 const dom=new JSDOM('<div id="ultimateCollection"></div><div id="ultimateTrainer"></div><div id="lesson"><div class="lesson-lexicon"></div></div>',{url:'https://example.test'});
 const $=id=>dom.window.document.getElementById(id);
 let user={id:'a'},rows=[],reads=[],writes=[],ratings=[];
 const api={$,e:safe,getUser:()=>user,getWords:()=>words,
  loadRows:()=>new Promise(r=>reads.push(r)),
  db:{from:table=>({upsert:row=>new Promise(r=>writes.push({table,row,finish:err=>{if(!err){rows=rows.filter(x=>x.user_id!==row.user_id||x.kind!==row.kind||x.item_key!==row.item_key);rows.push(row);}r({error:err?{message:'offline'}:null});}}))})},
  review:(id,rating)=>new Promise(r=>ratings.push({id,rating,finish:r})),
 };
 const ultimate=createUltimate(api);ultimate.render();
 const f=()=>$('ultimateAddWord'),field=k=>f().elements.namedItem(k);
 const input=(el,v)=>{el.value=v;el.dispatchEvent(new dom.window.Event('input',{bubbles:true}));};
 const submit=el=>el.dispatchEvent(new dom.window.Event('submit',{bubbles:true,cancelable:true}));
 const startLoad=()=>ultimate.load(),finishLoad=async(data=rows.filter(x=>x.user_id===user.id))=>{reads.shift()(data);await settle();};
 return {dom,$,f,field,input,submit,ultimate,writes,ratings,startLoad,finishLoad,change:id=>{ultimate.reset();user={id};ultimate.render();}};
}
test('collection saves one stable draft across sync and retry, never overwriting newer local writes with a stale load',async()=>{
 const s=setup();try{
 await Promise.all([s.startLoad(),s.finishLoad()]);
 s.input(s.field('word'),'new phrase');s.input(s.field('translation'),'новая фраза');
 const form=s.f(),pending=s.startLoad();
 s.input(s.$('ultimateCollectionSearch'),'new');s.ultimate.render();assert.equal(s.f(),form);assert.equal(s.field('word').value,'new phrase');assert.equal(s.$('ultimateCollectionSearch').value,'new');
 s.submit(form);s.submit(form);s.ultimate.render();assert.equal(s.writes.length,1);assert.equal(s.field('word').disabled,true);
 s.writes[0].finish(true);await settle();assert.equal(s.field('word').value,'new phrase');assert.match(s.$('ultimateWordStatus').textContent,/Не удалось/);s.submit(form);
 assert.equal(s.writes[1].row.item_key,s.writes[0].row.item_key);s.writes[1].finish(false);await settle();await s.finishLoad([]);await pending;
 assert.equal(s.field('word').value,'');assert.match(s.$('ultimateCollectionList').textContent,/new phrase/);assert.match(s.$('ultimateWordStatus').textContent,/добавлена/);
 s.input(s.field('word'),'private a');s.change('b');assert.equal(s.field('word').value,'');s.change('a');assert.equal(s.field('word').value,'private a');
 s.$('ultimateWordClear').click();s.change('a');assert.equal(s.field('word').value,'');
 }finally{s.dom.window.close();}
});
test('recall preserves typed answer and locks all ratings during save, with retry and account isolation',async()=>{
 const s=setup();try{
 s.$('ultimateStart').click();s.input(s.$('ultimateAnswer'),'apple');s.ultimate.render();assert.equal(s.$('ultimateAnswer').value,'apple');s.submit(s.$('ultimateRecall'));
 const good=()=>s.dom.window.document.querySelector('[data-recall-rate="good"]');
 good().click();s.ultimate.render();assert.equal(good().disabled,true);assert.equal(s.$('ultimateExit').disabled,true);
 s.dom.window.document.querySelector('[data-recall-rate="easy"]').click();assert.equal(s.ratings.length,1);
 s.ratings[0].finish(false);await settle();assert.match(s.$('ultimateRecallStatus').textContent,/не сохранено/);assert.equal(good().disabled,false);
 good().click();s.ratings[1].finish(true);await settle();assert.match(s.$('ultimateTrainer').textContent,/1 \/ 1/);
 s.$('ultimateRestart').click();s.$('ultimateStart').click();s.input(s.$('ultimateAnswer'),'secret');s.change('b');assert.equal(s.$('ultimateAnswer'),null);
 }finally{s.dom.window.close();}
});
test('a late lesson save cannot write remaining words into another account',async()=>{
 const s=setup();try{
 await Promise.all([s.startLoad(),s.finishLoad()]);
 s.ultimate.attachLesson(s.$('lesson'),{title:'Lesson',words:[['one','один'],['two','два']]});
 s.$('lesson').querySelector('button').click();assert.equal(s.writes.length,1);s.change('b');await Promise.all([s.startLoad(),s.finishLoad()]);s.writes[0].finish(false);await settle();assert.equal(s.writes.length,1);assert.equal(s.writes[0].row.user_id,'a');
 }finally{s.dom.window.close();}
});

const custom=(key,word,translation,collection,example='',extra={})=>({user_id:'a',kind:'custom_word',item_key:key,updated_at:'2026-01-02T10:00:00Z',data:{word,translation,collection,example,...extra}});

test('a filtered collection starts only its own bilingual cards, preserves context and never changes dictionary SRS for custom items',async()=>{
 const s=setup();try{
  const mode=direction=>s.dom.window.document.querySelector('[data-collection-mode="'+direction+'"]');
  assert.equal(mode('ru-en').disabled,true);
  const items=[custom('a','go on','продолжать','Lesson A','Please go on.'),custom('b','apple','яблоко','Lesson A','Eat an apple.',{id:1}),custom('c','go on','происходить','Lesson A'),custom('d','take off','взлетать','Lesson B'),custom('e','go on','продолжать','Lesson A')];
  await Promise.all([s.startLoad(),s.finishLoad(items)]);
  const filter=s.$('ultimateCollectionFilter');assert.equal(filter.options[1].textContent,'Lesson A (4)');filter.value='Lesson A';filter.dispatchEvent(new s.dom.window.Event('change'));
  assert.match(s.$('ultimateCollectionList').textContent,/Please go on/);assert.doesNotMatch(s.$('ultimateCollectionList').textContent,/take off/);assert.match(s.$('ultimateCollectionPracticeStatus').textContent,/3 из 3/);
  s.input(s.$('ultimateCollectionSearch'),'Eat an apple');assert.match(s.$('ultimateCollectionPracticeStatus').textContent,/1 из 1/);
  mode('en-ru').click();assert.equal(s.dom.window.document.querySelector('.flash-front h2').textContent,'apple');assert.match(s.$('ultimateTrainer').textContent,/Lesson A/);assert.equal(mode('ru-en').disabled,true);
  s.input(s.$('ultimateAnswer'),'яблоко');s.submit(s.$('ultimateRecall'));s.dom.window.document.querySelector('[data-recall-rate="good"]').click();await settle();
  assert.match(s.$('ultimateTrainer').textContent,/1 \/ 1/);assert.equal(s.ratings.length,0);assert.equal(s.writes.length,0);assert.equal(mode('ru-en').disabled,false);
  mode('ru-en').click();assert.equal(s.dom.window.document.querySelector('.flash-front h2').textContent,'яблоко');s.change('b');assert.equal(s.$('ultimateAnswer'),null);assert.doesNotMatch(s.$('ultimateCollectionList').textContent,/apple/);assert.equal(mode('ru-en').disabled,true);
 }finally{s.dom.window.close();}
});

test('personal vocabulary includes all matching cards through pagination, counts and search',async()=>{
 const s=setup();try{
  const rows=Array.from({length:95},(_,i)=>custom('item'+i,'word '+String(i).padStart(3,'0'),'перевод '+i,'Study',i===94?'unique context':''));
  await Promise.all([s.startLoad(),s.finishLoad(rows)]);
  const list=s.$('ultimateCollectionList');assert.match(list.textContent,/40 из 95/);assert.equal(list.querySelectorAll('article').length,40);
  s.$('ultimateCollectionMore').click();assert.match(list.textContent,/80 из 95/);s.ultimate.render();assert.equal(list.querySelectorAll('article').length,80);
  s.$('ultimateCollectionMore').click();assert.match(list.textContent,/95 из 95/);assert.equal(list.querySelectorAll('article').length,95);
  assert.equal(s.$('ultimateCollectionMore'),null);
  s.input(s.$('ultimateCollectionSearch'),'unique context');assert.match(list.textContent,/1 из 1/);assert.match(list.textContent,/word 094/);assert.match(list.textContent,/unique context/);
  s.input(s.$('ultimateCollectionSearch'),'missing');assert.match(list.textContent,/0 из 0/);assert.equal(s.dom.window.document.querySelector('[data-collection-mode="ru-en"]').disabled,true);
  s.input(s.$('ultimateCollectionSearch'),'');assert.match(list.textContent,/40 из 95/);
 }finally{s.dom.window.close();}
});

test('forgotten vocabulary is counted honestly, partial results retain only rated cards, difficult retry does not reschedule SRS',async()=>{
 const s=setup([{id:1,word:'apple',translation:'яблоко'},{id:2,word:'peach',translation:'персик'}]);try{
  s.$('ultimateStart').click();
  const clue=s.dom.window.document.querySelector('.flash-front h2').textContent;
  s.$('ultimateForgot').click();assert.match(s.$('ultimateTrainer').textContent,/Ответ раскрыт без проверки/);
  const rating=s.dom.window.document.querySelectorAll('[data-recall-rate]');assert.equal(rating.length,1);assert.equal(rating[0].dataset.recallRate,'again');
  rating[0].click();assert.equal(s.ratings.length,1);assert.equal(s.ratings[0].rating,'again');s.ratings[0].finish(true);await settle();
  assert.notEqual(s.dom.window.document.querySelector('.flash-front h2').textContent,clue);
  s.input(s.$('ultimateAnswer'),'unfinished');
  s.$('ultimateExit').click();let summary=s.$('ultimateTrainer').textContent;
  assert.match(summary,/досрочно/);assert.match(summary,/0 \/ 1/);assert.match(summary,/Проверено 1 из 2/);assert.match(summary,/1 сложных/);assert.match(summary,/Не было ответа/);assert.doesNotMatch(summary,/unfinished/);
  s.$('ultimateRetryHard').click();assert.equal(s.dom.window.document.querySelector('.flash-front h2').textContent,clue);assert.match(s.$('ultimateTrainer').textContent,/Повтор без изменения SRS/);
  s.input(s.$('ultimateAnswer'),clue==='яблоко'?'apple':'peach');s.submit(s.$('ultimateRecall'));s.dom.window.document.querySelector('[data-recall-rate="good"]').click();await settle();
  assert.equal(s.ratings.length,1);assert.equal(s.writes.length,0);assert.match(s.$('ultimateTrainer').textContent,/1 \/ 1/);assert.match(s.$('ultimateTrainer').textContent,/интервалы SRS не изменены/);assert.equal(s.$('ultimateRetryHard'),null);
  s.change('b');assert.doesNotMatch(s.$('ultimateTrainer').textContent,/Твой ответ:/);
 }finally{s.dom.window.close();}
});
