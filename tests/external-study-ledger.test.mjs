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
