import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {phraseContexts,mountPhraseContexts} from '../phrase-context.js';
import {checkSmallWordContext} from '../small-words-context.js';
test('connected phrase tasks have eight targeted answers and cues each',()=>{
 assert.equal(phraseContexts.length,12);
 for(const c of phraseContexts){assert.equal(c.parts.length,9);assert.equal(c.gaps.length,8);assert.ok(c.gaps.every(g=>g.cue&&g.why));assert.ok(checkSmallWordContext(c,c.gaps.map(g=>g.answer)).every(r=>r.match));}
});
test('vocabulary context practice saves per account, retries misses and reveals models only after complete answer',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test/'}),host=dom.window.document.querySelector('div'),storage=dom.window.localStorage;
 const q=key=>host.querySelector('[data-swc-'+key+']'),fields=()=>[...q('text').querySelectorAll('input')],c=phraseContexts[0];
 const controller=mountPhraseContexts(host,{storage});controller.setAccount('one');
 assert.match(fields()[0].getAttribute('aria-label'),/с нетерпением/);
 assert.equal(q('feedback').textContent,'');q('check').click();assert.match(q('feedback').textContent,/Заполни все/);
 c.gaps.forEach((g,i)=>{fields()[i].value=i===0?'look forward':g.answer;fields()[i].dispatchEvent(new dom.window.Event('input'));});
 q('check').click();assert.match(q('feedback').textContent,/7 \/ 8/);assert.match(q('feedback').textContent,/looking forward to/);
 q('retry').click();assert.equal(fields()[0].value,'');assert.equal(fields()[1].value,c.gaps[1].answer);
 controller.setAccount('other');assert.ok(fields().every(f=>!f.value));controller.setAccount('one');assert.equal(fields()[1].value,c.gaps[1].answer);
 assert.ok(storage.getItem('english-rpg:phrase-context-drafts:v1:one:'+c.id));assert.equal(storage.getItem('english-rpg:small-word-drafts:v1:one:'+c.id),null);
 dom.window.close();
});

test('new stories practise inflected phrasal verbs and accepted alternatives in context',()=>{
 const shopping=phraseContexts.find(c=>c.id==='second-hand-find'),workshop=phraseContexts.find(c=>c.id==='community-workshop-phrases');
 assert.match(shopping.parts[0],/had already/);assert.equal(shopping.gaps[0].answer,'run out of');
 assert.match(shopping.parts[3],/trying to/);assert.equal(shopping.gaps[3].answer,'make up her mind');
 const models=workshop.gaps.map(g=>g.answer);models[3]='calculate';models[4]='contribute';assert.ok(checkSmallWordContext(workshop,models).every(r=>r.match));
 models[1]='went up';assert.equal(checkSmallWordContext(workshop,models)[1].match,false);
});

test('phrase context remembers its own story without changing small-word story selection',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test/'}),host=dom.window.document.querySelector('div'),storage=dom.window.localStorage;
 storage.setItem('english-rpg:small-word-drafts:v1:one:@selected','first-week');
 let controller=mountPhraseContexts(host,{storage});controller.setAccount('one');
 const q=key=>host.querySelector('[data-swc-'+key+']');
 q('choice').value='second-hand-find';q('choice').dispatchEvent(new dom.window.Event('change'));
 host.replaceChildren();controller=mountPhraseContexts(host,{storage});controller.setAccount('one');assert.equal(q('choice').value,'second-hand-find');
 controller.setAccount('other');assert.equal(q('choice').value,phraseContexts[0].id);
 assert.equal(storage.getItem('english-rpg:small-word-drafts:v1:one:@selected'),'first-week');dom.window.close();
});

test('new reading and festival stories require meaningful phrasal verb forms and accept natural alternatives',()=>{
 const [book,festival]=phraseContexts.slice(4,6);assert.equal(book.id,'book-club-discussion');assert.equal(festival.id,'festival-team-plan');
 assert.match(book.parts[2],/look it $/);assert.equal(book.gaps[2].answer,'up');
 assert.equal(book.gaps[0].answer,'take up');assert.equal(book.gaps[5].answer,'catch up');
 const values=festival.gaps.map(g=>g.answer);values[2]='postponed';values[4]='reach';values[6]='showed up';
 assert.ok(checkSmallWordContext(festival,values).every(r=>r.match));values[5]='stick to';
 assert.equal(checkSmallWordContext(festival,values)[5].match,false);
});

test('collecting and shared-house stories accept contextual alternatives but not incorrect inflections',()=>{
 const [market,neighbours]=phraseContexts.slice(6,8);
 assert.equal(market.id,'collectors-market');assert.equal(neighbours.id,'neighbours-arrangement');
 let answers=market.gaps.map(g=>g.answer);answers[0]='found';answers[2]='inspect';answers[4]='decline';answers[5]='reserve';
 assert.ok(checkSmallWordContext(market,answers).every(r=>r.match));
 answers[0]='come across';assert.equal(checkSmallWordContext(market,answers)[0].match,false);
 answers=neighbours.gaps.map(g=>g.answer);answers[0]='get on with';answers[2]='resolve';answers[5]='drew up';answers[7]='solve';
 assert.ok(checkSmallWordContext(neighbours,answers).every(r=>r.match));
 answers[1]='misunderstand';assert.equal(checkSmallWordContext(neighbours,answers)[1].match,false);
});


test('shift and evidence stories practise contextual form and meaning without changing existing IDs',()=>{
 const [shift,claim]=phraseContexts.slice(8);assert.equal(shift.id,'unexpected-shift-swap');assert.equal(claim.id,'reading-a-strong-claim');
 const a=shift.gaps.map(g=>g.answer);a[1]='check';a[3]='step in';a[7]='identifying';assert.ok(checkSmallWordContext(shift,a).every(r=>r.match));a[6]='hand over';assert.equal(checkSmallWordContext(shift,a)[6].match,false);a[7]='spot';assert.equal(checkSmallWordContext(shift,a)[7].match,false);
 const b=claim.gaps.map(g=>g.answer);b[1]='take into account';b[4]='substantiate';b[6]='keep in mind';assert.ok(checkSmallWordContext(claim,b).every(r=>r.match));b[2]='point out';assert.equal(checkSmallWordContext(claim,b)[2].match,false);
});

test('recall mode hides cues including accessible labels, keeps answers, feedback and local account isolation',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test/'}),host=dom.window.document.querySelector('div'),storage=dom.window.localStorage;
 const q=key=>host.querySelector('[data-swc-'+key+']'),fields=()=>[...q('text').querySelectorAll('input')];
 const ctrl=mountPhraseContexts(host,{storage});ctrl.setAccount('one');
 const initial=fields()[0];initial.value='looking forward to';initial.dispatchEvent(new dom.window.Event('input'));
 q('cue-toggle').click();assert.equal(q('cue-toggle').getAttribute('aria-pressed'),'false');
 assert.equal(initial,fields()[0]);assert.equal(initial.value,'looking forward to');assert.equal(initial.getAttribute('aria-label'),'Пропуск 1');
 assert.ok([...q('text').querySelectorAll('small')].every(el=>el.hidden));
 const c=phraseContexts[0];c.gaps.forEach((g,i)=>{fields()[i].value=g.answer;fields()[i].dispatchEvent(new dom.window.Event('input'));});
 q('check').click();assert.match(q('feedback').textContent,/8 \/ 8/);
 q('cue-toggle').click();assert.equal(q('cue-toggle').getAttribute('aria-pressed'),'true');
 assert.ok([...q('text').querySelectorAll('small')].every(el=>!el.hidden));
 assert.match(fields()[0].getAttribute('aria-label'),/с нетерпением/);assert.match(q('feedback').textContent,/8 \/ 8/);
 q('cue-toggle').click();q('choice').value='repairing-headphones';q('choice').dispatchEvent(new dom.window.Event('change'));assert.ok([...q('text').querySelectorAll('small')].every(el=>el.hidden));assert.equal(q('feedback').textContent,'');
 ctrl.setAccount('two');assert.equal(q('cue-toggle').getAttribute('aria-pressed'),'true');assert.ok(fields().every(f=>!f.value));
 ctrl.setAccount('one');assert.equal(q('choice').value,'repairing-headphones');assert.ok([...q('text').querySelectorAll('small')].every(el=>!el.hidden));dom.window.close();
});
test('new repair and museum contexts practise phrasal verbs, collocation and passive forms',()=>{
 const [repair,museum]=phraseContexts.slice(-2);assert.equal(repair.id,'repairing-headphones');assert.equal(museum.id,'museum-volunteer-debate');
 let a=repair.gaps.map(g=>g.answer);a[1]='caused by';a[5]='tested';a[6]='fix';assert.ok(checkSmallWordContext(repair,a).every(r=>r.match));
 a[3]='fall';assert.equal(checkSmallWordContext(repair,a)[3].match,false);
 const b=museum.gaps.map(g=>g.answer);b[1]='voiced';b[4]='make';b[5]='conducted';b[6]='learn';assert.ok(checkSmallWordContext(museum,b).every(r=>r.match));b[5]='carry out';assert.equal(checkSmallWordContext(museum,b)[5].match,false);
});
