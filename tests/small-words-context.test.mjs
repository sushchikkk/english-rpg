import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {smallWordContexts,checkSmallWordContext,mountSmallWordContexts} from '../small-words-context.js';
test('each original contextual story has eight answerable gaps and a complete model',()=>{
 assert.equal(smallWordContexts.length,16);
 assert.equal(smallWordContexts.flatMap(c=>c.gaps).length,128);assert.equal(new Set(smallWordContexts.map(c=>c.id)).size,16);
 for(const c of smallWordContexts){assert.equal(c.parts.length,c.gaps.length+1);assert.equal(c.gaps.length,8);assert.ok(checkSmallWordContext(c,c.gaps.map(g=>g.answer)).every(r=>r.match));assert.equal(checkSmallWordContext(c,c.gaps.map(()=>'')),null);}
 assert.ok(checkSmallWordContext(smallWordContexts[0],[' ON ','to','an','the','at','for','-','to']).every(r=>r.match));
 assert.ok(!checkSmallWordContext(smallWordContexts[0],['at','to','an','the','at','for','-','to'])[0].match);
});
test('context widget checks complete answers, clears stale feedback, and resets private drafts',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');const controller=mountSmallWordContexts(host);
 const q=s=>host.querySelector(s),fields=()=>[...host.querySelectorAll('input')],btn=q('[data-swc-check]'),feedback=q('[data-swc-feedback]');
 assert.equal(fields().length,8);assert.equal(feedback.textContent,'');btn.click();assert.match(feedback.textContent,/Заполни/);
 const c=smallWordContexts[0];fields().forEach((f,i)=>{f.value=c.gaps[i].answer;});btn.click();assert.match(feedback.textContent,/8 \/ 8/);assert.match(feedback.querySelector('details').textContent,/went home/);
 fields()[0].value='in';fields()[0].dispatchEvent(new dom.window.Event('input'));assert.equal(feedback.textContent,'');btn.click();assert.match(feedback.textContent,/7 \/ 8/);
 q('[data-swc-choice]').value='repair-room';q('[data-swc-choice]').dispatchEvent(new dom.window.Event('change'));assert.ok(fields().every(f=>!f.value));assert.equal(feedback.textContent,'');
 q('[data-swc-choice]').value='first-week';q('[data-swc-choice]').dispatchEvent(new dom.window.Event('change'));const advanced=smallWordContexts.find(x=>x.id==='first-week');assert.ok(!feedback.textContent.includes('getting used to'));fields().forEach((f,i)=>f.value=advanced.gaps[i].answer);btn.click();assert.match(feedback.querySelector('details').textContent,/getting used to working/);
 fields()[0].value='since';controller.reset();assert.equal(q('[data-swc-choice]').value,'missed-train');assert.ok(fields().every(f=>!f.value));dom.window.close();
});
test('account-scoped drafts restore checks, retry only incorrect gaps, and isolate stories',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test/'}),host=dom.window.document.querySelector('div'),storage=dom.window.localStorage;
 let controller=mountSmallWordContexts(host,{storage});
 const q=key=>host.querySelector('[data-swc-'+key+']'),fields=()=>[...host.querySelectorAll('input')],c=smallWordContexts[0];
 const type=(i,value)=>{fields()[i].value=value;fields()[i].dispatchEvent(new dom.window.Event('input'));};
 const select=id=>{q('choice').value=id;q('choice').dispatchEvent(new dom.window.Event('change'));};
 controller.setAccount('one');c.gaps.forEach((g,i)=>type(i,i===0?'in':g.answer));q('check').click();
 assert.match(q('feedback').textContent,/7 \/ 8/);assert.match(q('feedback').textContent,/Твой ответ: in · Модель: on/);
 const detached=fields()[0];select(smallWordContexts[1].id);type(1,'another draft');detached.value='stale';detached.dispatchEvent(new dom.window.Event('input'));
 select(c.id);assert.equal(fields()[0].value,'in');assert.match(q('feedback').textContent,/7 \/ 8/);
 host.replaceChildren();controller=mountSmallWordContexts(host,{storage});controller.setAccount('one');
 assert.match(q('feedback').textContent,/7 \/ 8/);q('retry').click();assert.equal(fields()[0].value,'');assert.equal(fields()[1].value,c.gaps[1].answer);assert.equal(q('feedback').textContent,'');assert.equal(dom.window.document.activeElement,fields()[0]);
 controller.setAccount('two');assert.ok(fields().every(f=>!f.value));type(0,'two');
 controller.reset();assert.ok(fields().every(f=>!f.value));controller.setAccount('one');assert.equal(fields()[0].value,'');assert.equal(fields()[1].value,c.gaps[1].answer);
 q('reset').click();assert.ok(fields().every(f=>!f.value));select(smallWordContexts[1].id);assert.equal(fields()[1].value,'another draft');
 controller.setAccount('two');assert.equal(fields()[0].value,'two');
 storage.setItem('english-rpg:small-word-drafts:v1:two:'+c.id,JSON.stringify({signature:'outdated',values:c.gaps.map(g=>g.answer),checked:true}));controller.reset();controller.setAccount('two');assert.ok(fields().every(f=>!f.value));assert.equal(q('feedback').textContent,'');
 dom.window.close();
});
test('blocked storage warns and retains current account answers only in memory',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
 const controller=mountSmallWordContexts(host,{storage:{getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}}});
 const q=key=>host.querySelector('[data-swc-'+key+']'),fields=()=>[...host.querySelectorAll('input')];
 controller.setAccount('one');assert.match(q('status').textContent,/недоступно/);
 fields()[0].value='on';fields()[0].dispatchEvent(new dom.window.Event('input'));assert.match(q('status').textContent,/1\/8.*недоступно/);
 controller.setAccount('another');assert.ok(fields().every(f=>!f.value));dom.window.close();
});

test('last selected context survives remount, remains isolated by account and rejects unknown IDs',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test/'}),host=dom.window.document.querySelector('div'),storage=dom.window.localStorage;
 const q=key=>host.querySelector('[data-swc-'+key+']'),fields=()=>[...host.querySelectorAll('input')];
 let controller=mountSmallWordContexts(host,{storage});controller.setAccount('a');
 q('choice').value='first-week';q('choice').dispatchEvent(new dom.window.Event('change'));
 fields()[0].value='to';fields()[0].dispatchEvent(new dom.window.Event('input'));
 host.replaceChildren();controller=mountSmallWordContexts(host,{storage});controller.setAccount('a');
 assert.equal(q('choice').value,'first-week');assert.equal(fields()[0].value,'to');
 controller.setAccount('b');assert.equal(q('choice').value,smallWordContexts[0].id);assert.ok(fields().every(f=>!f.value));
 controller.setAccount('a');assert.equal(q('choice').value,'first-week');assert.equal(fields()[0].value,'to');
 storage.setItem('english-rpg:small-word-drafts:v1:a:@selected','unknown-story');controller.reset();controller.setAccount('a');assert.equal(q('choice').value,smallWordContexts[0].id);
 dom.window.close();
});

test('both real entry paths use one cache-versioned context implementation',()=>{
 const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
 const entry=read('index.html'),version=entry.match(/small-words-guide\.js\?v=([\d.]+)/)?.[1];assert.ok(version);
 for(const module of ['small-words-guide.js','phrase-context.js']){
  assert.ok(entry.includes(module+'?v='+version));
  assert.ok(read(module).includes('small-words-context.js?v='+version));
 }
});

test('new connected texts test articles, time and dependent prepositions with valid alternatives',()=>{
 const [market,studio]=smallWordContexts.slice(7,9);assert.equal(market.id,'market-stall-time');assert.equal(studio.id,'studio-feedback');
 assert.deepEqual(market.gaps.slice(0,4).map(g=>g.answer),['at','on','an','the']);
 assert.deepEqual(studio.gaps.map(g=>g.answer),['on','with','from','with','with','of','on','on']);
 const answers=studio.gaps.map(g=>g.answer);answers[0]='upon';answers[2]='to';assert.ok(checkSmallWordContext(studio,answers).every(r=>r.match));
 answers[6]='for';assert.equal(checkSmallWordContext(studio,answers)[6].match,false);
});

test('tailor and book contexts teach dependent prepositions and distinguish deadlines',()=>{
 const [tailor,book]=smallWordContexts.slice(9,11);assert.equal(tailor.id,'tailor-measurements');assert.equal(book.id,'book-review-response');
 assert.deepEqual(tailor.gaps.map(g=>g.answer),['to','on','a','in','from','by','in','for']);
 assert.deepEqual(book.gaps.map(g=>g.answer),['of','by','with','to','with','of','to','in']);
 const answers=book.gaps.map(g=>g.answer);answers[1]='with';assert.ok(checkSmallWordContext(book,answers).every(r=>r.match));answers[7]='to';assert.equal(checkSmallWordContext(book,answers)[7].match,false);
});

test('story navigator distinguishes new, imperfect and complete local practice, skips unknown drafts',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test/'}),host=dom.window.document.querySelector('div'),storage=dom.window.localStorage;
 const contexts=smallWordContexts.filter(c=>c.level==='B1–B2').slice(0,3);assert.equal(contexts.length,3);
 const [a,b,c]=contexts;
 const controller=mountSmallWordContexts(host,{storage,contexts});
 const q=key=>host.querySelector('[data-swc-'+key+']'),fields=()=>[...q('text').querySelectorAll('input')];
 const signature=x=>JSON.stringify([x.parts,x.gaps.map(g=>[g.answer,g.alternatives])]);
 const key=x=>'english-rpg:small-word-drafts:v1:one:'+x.id;
 storage.setItem(key(b),JSON.stringify({signature:signature(b),values:b.gaps.map((g,i)=>i===0?'WRONG':g.answer),checked:true}));
 storage.setItem(key(c),'{unreadable');
 assert.equal(q('next').disabled,true);
 controller.setAccount('one');
 assert.match(q('choice').options[0].textContent,/Не начато/);
 assert.match(q('choice').options[1].textContent,/Проверено 7\/8/);
 assert.match(q('choice').options[2].textContent,/Статус недоступен/);
 assert.match(q('nav').textContent,/стоит повторить 1/);
 q('resume').click();assert.equal(q('choice').value,b.id);assert.match(q('feedback').textContent,/7 \/ 8/);
 fields()[0].value=b.gaps[0].answer;fields()[0].dispatchEvent(new dom.window.Event('input'));
 assert.match(q('choice').selectedOptions[0].textContent,/Черновик/);
 q('check').click();assert.match(q('choice').selectedOptions[0].textContent,/Проверено 8\/8/);
 assert.match(q('nav').textContent,/все ответы совпали 1/);
 q('next').click();assert.equal(q('choice').value,a.id);assert.equal(q('resume').disabled,true);
 controller.setAccount('two');assert.equal(q('choice').value,a.id);assert.match(q('choice').options[1].textContent,/Не начато/);
 q('next').click();assert.equal(q('choice').value,b.id);
 controller.reset();assert.equal(q('next').disabled,true);assert.equal(q('resume').disabled,true);dom.window.close();
});

test('context review identifies wrong fields and supports keyboard and feedback navigation without stale marks',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test/'}),host=dom.window.document.querySelector('div'),c=smallWordContexts[0];
 const ctrl=mountSmallWordContexts(host,{storage:dom.window.localStorage});ctrl.setAccount('one');
 const q=key=>host.querySelector('[data-swc-'+key+']'),fields=()=>[...q('text').querySelectorAll('input')];
 const enter=f=>f.dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
 fields()[0].value='in';enter(fields()[0]);assert.equal(dom.window.document.activeElement,fields()[1]);
 c.gaps.forEach((g,i)=>fields()[i].value=i===0?'in':g.answer);
 enter(fields().at(-1));assert.match(q('feedback').textContent,/7 \/ 8/);
 assert.equal(fields()[0].getAttribute('aria-invalid'),'true');assert.equal(fields()[1].hasAttribute('aria-invalid'),false);
 const jump=q('jump');jump.click();assert.equal(dom.window.document.activeElement,fields()[0]);
 fields()[0].value=c.gaps[0].answer;fields()[0].dispatchEvent(new dom.window.Event('input'));
 assert.equal(fields()[0].hasAttribute('aria-invalid'),false);assert.equal(q('feedback').textContent,'');
 fields()[0].value='in';q('check').click();const stale=q('jump');ctrl.setAccount('two');fields()[2].focus();stale.click();assert.equal(dom.window.document.activeElement,fields()[2]);assert.ok(fields().every(f=>!f.hasAttribute('aria-invalid')));
 dom.window.close();
});

test('advanced connected practice covers precise formal constructions without awarding XP',()=>{
 const [museum,archive,funding]=smallWordContexts.slice(11);
 assert.deepEqual([museum.level,archive.level,funding.level],['B2–C1','C1–C2','C1–C2']);
 assert.deepEqual(museum.gaps.map(g=>g.answer),['with','of','to','in','to','to','from','of']);
 assert.deepEqual(archive.gaps.map(g=>g.answer),['of','Ø','from','that','the','no','in','of']);
 assert.deepEqual(funding.gaps.map(g=>g.answer),['of','as','to','with','of','of','to','of']);
 const answers=archive.gaps.map(g=>g.answer);answers[1]='-';assert.ok(checkSmallWordContext(archive,answers).every(r=>r.match));answers[1]='an';assert.equal(checkSmallWordContext(archive,answers)[1].match,false);
 const dom=new JSDOM('<div></div>',{url:'https://example.test/'}),host=dom.window.document.querySelector('div'),storage=dom.window.localStorage;
 const controller=mountSmallWordContexts(host,{storage});controller.setAccount('learner');
 const q=k=>host.querySelector('[data-swc-'+k+']'),fields=()=>[...q('text').querySelectorAll('input')];
 q('choice').value=archive.id;q('choice').dispatchEvent(new dom.window.Event('change'));
 assert.equal(q('feedback').textContent,'');assert.equal(fields().length,8);assert.ok(fields().every(f=>!f.value));
 archive.gaps.forEach((g,i)=>{fields()[i].value=g.answer;fields()[i].dispatchEvent(new dom.window.Event('input'));});
 q('check').click();assert.match(q('feedback').textContent,/8 \/ 8/);
 assert.match(q('feedback').querySelector('details').textContent,/admitted as evidence/);
 assert.match(q('feedback').querySelector('details').textContent,/Under no circumstances should/);
 q('next').click();assert.equal(q('choice').value,funding.id);assert.ok(fields().every(f=>!f.value));
 controller.setAccount('another');q('choice').value=archive.id;q('choice').dispatchEvent(new dom.window.Event('change'));assert.ok(fields().every(f=>!f.value));
 dom.window.close();
});

test('practical bank and warehouse contexts teach real collocations with accepted alternatives',()=>{
 const bank=smallWordContexts.find(c=>c.id==='bank-verification'),warehouse=smallWordContexts.find(c=>c.id==='warehouse-handover');
 assert.deepEqual(bank.gaps.map(g=>g.answer),['for','an','in','by','for','about','to','in']);
 assert.deepEqual(warehouse.gaps.map(g=>g.answer),['for','between','of','for','to','out','of','over']);
 assert.ok(checkSmallWordContext(bank,['for','an','via','by','for','about','with','through']).every(r=>r.match));
 assert.ok(checkSmallWordContext(warehouse,['for','between','about','for','to','out','of','on']).every(r=>r.match));
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
 mountSmallWordContexts(host);
 const choice=host.querySelector('[data-swc-choice]');
 for(const c of [bank,warehouse]){
  choice.value=c.id;choice.dispatchEvent(new dom.window.Event('change'));
  const fields=[...host.querySelectorAll('input')];
  fields.forEach((f,i)=>{f.value=c.gaps[i].answer;f.dispatchEvent(new dom.window.Event('input'));});
  host.querySelector('[data-swc-check]').click();
  assert.match(host.querySelector('[data-swc-feedback]').textContent,/8 \/ 8/);
 }
 dom.window.close();
});
