import test from 'node:test';
import assert from 'node:assert/strict';
import {externalStudyLedger,renderExternalStudyLedger} from '../external-study-ledger.js';
import {JSDOM} from 'jsdom';

const row=(key,source,xp,extra={})=>({title:'Synthetic study',created_at:'2026-03-04T12:00:00Z',metadata:{import_key:key,external_source:source,external_xp:xp,lesson_date:'2026-03-04',...extra}});
test('external rewards are counted once; plans, native exams, invalid values and conflicting copies are excluded',()=>{
 const a=row('chat:one','ChatGPT',20,{score:4,total:5}),b=row('notion:two','Notion',15,{outcome:'partial'});
 const data=[a,b,{...a},row('notion:plan','Notion',0),row('chat:bad','ChatGPT',-3),
 row('chat:bad2','ChatGPT','30'),row('notion:bad3','ChatGPT',30),row('notion:conflict','Notion',10),row('notion:conflict','Notion',25),{metadata:{reward:100}}];
 const s=externalStudyLedger(data);
 assert.equal(s.total,35);assert.equal(s.entries.length,2);assert.equal(s.conflicts,1);
 assert.deepEqual(s.bySource,{ChatGPT:20,Notion:15});assert.equal(s.entries.find(x=>x.key==='chat:one').score,'4/5');
 assert.equal(s.entries.find(x=>x.key==='notion:two').outcome,'partial');
});
test('ledger uses private record data as text and resets to an empty account without awarding XP',()=>{
 const dom=new JSDOM('<div id="ledger"></div>'),host=dom.window.document.getElementById('ledger');
 renderExternalStudyLedger(host,[{...row('chat:one','ChatGPT',22,{outcome:'needs_review'}),title:'<img src=x onerror=alert(1)> Secret'}]);
 assert.match(host.textContent,/22 XP/);assert.match(host.textContent,/Требует повторения/);assert.match(host.textContent,/часть общего XP/);
 assert.equal(host.querySelector('img'),null);assert.match(host.textContent,/Secret/);
 renderExternalStudyLedger(host,[]);assert.doesNotMatch(host.textContent,/Secret/);assert.match(host.textContent,/Пока нет/);
 dom.window.close();
});
test('ledger filters completed rewards by date/source and pages all entries without changing the overall total',()=>{
 const dom=new JSDOM('<div id="ledger"></div>'),host=dom.window.document.getElementById('ledger');
 const entries=Array.from({length:25},(_,i)=>({...row((i%2?'chat:':'notion:')+i,i%2?'ChatGPT':'Notion',10,{lesson_date:i<15?'2026-03-04':'2026-03-05'}),title:'Practice '+i}));
 const change=(selector,value)=>{const input=host.querySelector(selector);input.value=value;input.dispatchEvent(new dom.window.Event('change'));};
 const buttons=()=>[...host.querySelectorAll('button')];
 const cards=()=>[...host.querySelectorAll('.record h3')].map(x=>x.textContent);
 renderExternalStudyLedger(host,entries,'one');
 assert.match(host.textContent,/250 XP/);assert.equal(cards().length,10);
 const first=cards();assert.equal(buttons()[0].disabled,true);buttons()[1].click();assert.equal(cards().length,10);assert.ok(cards().every(x=>!first.includes(x)));
 buttons()[1].click();assert.equal(cards().length,5);assert.equal(buttons()[1].disabled,true);
 change('select[aria-label="Дата занятия"]','2026-03-04');assert.match(host.textContent,/По фильтру: 150 XP/);assert.equal(cards().length,10);
 change('select[aria-label="Источник начисления"]','Notion');assert.match(host.textContent,/По фильтру: 80 XP/);assert.equal(cards().length,8);assert.ok(cards().every(x=>Number(x.split(' ')[1])%2===0));assert.match(host.textContent,/250 XP/);
 const old=host.querySelector('select[aria-label="Дата занятия"]');
 renderExternalStudyLedger(host,entries,'one');assert.equal(host.querySelector('select[aria-label="Дата занятия"]').value,'2026-03-04');assert.equal(host.querySelector('select[aria-label="Источник начисления"]').value,'Notion');
 old.value='all';old.dispatchEvent(new dom.window.Event('change'));assert.match(host.textContent,/По фильтру: 80 XP/);
 renderExternalStudyLedger(host,[row('chat:unique','ChatGPT',50)],'two');assert.equal(host.querySelector('select[aria-label="Дата занятия"]').value,'all');assert.equal(host.querySelector('select[aria-label="Источник начисления"]').value,'all');assert.match(host.textContent,/По фильтру: 50 XP/);assert.doesNotMatch(host.textContent,/Practice \d/);
 host.textContent='Загружаю данные аккаунта…';renderExternalStudyLedger(host,entries,'two');assert.equal(cards().length,10);
 dom.window.close();
});
