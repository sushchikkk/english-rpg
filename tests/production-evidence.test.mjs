import test from 'node:test';
import assert from 'node:assert/strict';
import {productionEvidence} from '../production-evidence.js';

const date=(day,hour=12)=>new Date(2026,1,day,hour).toISOString();
const notes=(day,kind,type,stage)=>({
 created_at:date(day),record_type:type,content:'Practice',metadata:{kind,stage,review:'pending'}
});

test('writing and speaking use different journal evidence and calendar days',()=>{
 const revised=notes(10,'writing_quest','grammar','revision');
 const draft=notes(1,'writing_quest','grammar','draft');
 const roleplay=notes(10,'roleplay','speaking');
 const oral=notes(10,'world_oral','speaking');
 const notesOnly=notes(9,undefined,'speaking');
 const rows=[draft,notesOnly,roleplay,revised,oral,notes(10,'world_game','speaking'),
  notes(8,'campaign_practice','speaking'),notes(11,'writing_quest','grammar'),
  {...notes(10,'writing_quest','grammar'),created_at:date(10,20)}];
 const now=Date.parse(date(10,18));
 const writing=productionEvidence(rows,'writing','7',now);
 assert.deepEqual(writing.entries.map(entry=>entry.row),[revised]);
 assert.equal(writing.revisions,1);
 assert.equal(productionEvidence(rows,'writing','all',now).entries.length,2);
 const speaking=productionEvidence(rows,'speaking','7',now);
 assert.deepEqual(new Set(speaking.entries.map(entry=>entry.row)),new Set([roleplay,oral,notesOnly]));
 assert.equal(speaking.days,2);
 assert.equal(speaking.roleplays,1);
});

test('production history supports private search, clear stage filters, and stable disclosure through sync',async()=>{
 const {JSDOM}=await import('jsdom');
 const {createProductionHistory}=await import('../production-evidence.js');
 const dom=new JSDOM('<div id="history"></div>');
 const host=dom.window.document.getElementById('history');
 const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const history=createProductionHistory(host,'writing',escape);
 const today=new Date(Date.now()-1000).toISOString();
 const entry=(id,title,content,stage,correction)=>({id,title,content,correction,created_at:today,record_type:'grammar',metadata:{kind:'writing_quest',stage}});
 const original=entry(1,'Market Story','My handbag', 'draft','Use past simple');
 const revised=entry(2,'Market Story','My revised handbag', 'revision','Past perfect');
 history.update([original,revised]);
 const filter=host.querySelector('[data-history-kind]'),search=host.querySelector('[data-history-search]');
 const results=()=>[...host.querySelectorAll('details.record')];
 assert.equal(results().length,2);
 search.value='market PERFECT';search.dispatchEvent(new dom.window.Event('input'));
 assert.equal(results().length,1);assert.match(results()[0].textContent,/revised handbag/);
 results()[0].open=true;results()[0].querySelector('summary').focus();
 history.update([original,{...revised,content:'My revised handbag, updated'}]);
 assert.equal(results()[0].open,true);assert.match(results()[0].textContent,/updated/);
 assert.equal(dom.window.document.activeElement,results()[0].querySelector('summary'));
 filter.value='draft';filter.dispatchEvent(new dom.window.Event('change'));
 assert.equal(results().length,0);
 assert.match(host.textContent,/По этим фильтрам ничего не найдено/);
 host.querySelector('[data-history-clear]').click();
 assert.equal(search.value,'');assert.equal(filter.value,'all');assert.equal(results().length,2);
 search.value='handbag';search.dispatchEvent(new dom.window.Event('input'));
 history.reset();assert.equal(results().length,0);assert.equal(search.value,'');assert.doesNotMatch(host.textContent,/handbag/i);
 history.update([entry(3,'New account','A different text','draft','')]);
 assert.equal(results().length,1);assert.match(results()[0].textContent,/New account/);
 dom.window.close();
});

test('campaign work history has its own filters, full pagination, safe lesson links and no skill mastery claims',async()=>{
 const {JSDOM}=await import('jsdom');
 const {createProductionHistory,filterProductionEvidence}=await import('../production-evidence.js');
 const dom=new JSDOM('<div id="history"></div>');
 const host=dom.window.document.getElementById('history'),visited=[];
 const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const history=createProductionHistory(host,'campaign',escape,{lessons:[{id:'campaign-1-0'}],goLesson:id=>visited.push(id)});
 const row=(id,skill,lesson,content='First paragraph\nSecond paragraph')=>({id,record_type:skill,title:'Practice '+id,content,created_at:new Date(Date.now()-1000-id*1000).toISOString(),metadata:{kind:'campaign_practice',lesson_id:lesson,review:'pending',verified:false}});
 const rows=[...Array.from({length:10},(_,i)=>row(i+1,'grammar','campaign-1-0')),row(11,'speaking','old-lesson','different <img src=x>'),{...row(12,'grammar','campaign-1-0'),metadata:{kind:'writing_quest'}}];
 const base=productionEvidence(rows,'campaign');assert.equal(base.entries.length,11);
 assert.equal(filterProductionEvidence(base,{kind:'campaign:grammar'}).entries.length,10);
 assert.equal(productionEvidence(rows,'writing').entries.length,1);
 assert.equal(productionEvidence(rows,'speaking').entries.length,0);
 history.update(rows);
 assert.equal(host.querySelectorAll('details.record').length,8);
 host.querySelector('[data-production-more]').click();
 assert.equal(host.querySelectorAll('details.record').length,11);
 assert.equal(host.querySelectorAll('[data-campaign-work]').length,10);
 host.querySelector('[data-campaign-work]').click();assert.deepEqual(visited,['campaign-1-0']);
 assert.equal(host.querySelector('img'),null);
 const type=host.querySelector('[data-history-kind]');type.value='campaign:speaking';type.dispatchEvent(new dom.window.Event('change'));
 assert.equal(host.querySelectorAll('details.record').length,1);assert.equal(host.querySelector('[data-campaign-work]'),null);
 const search=host.querySelector('[data-history-search]');search.value='different';search.dispatchEvent(new dom.window.Event('input'));
 assert.match(host.textContent,/different <img src=x>/);assert.match(host.textContent,/Ожидает разбора/);
 history.reset();assert.doesNotMatch(host.textContent,/different/);assert.equal(type.value,'all');assert.equal(search.value,'');
 dom.window.close();
});
