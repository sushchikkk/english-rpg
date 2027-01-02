import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {verbPatternCards,verbPatternGroups,normalizePatternRatings,selectPatternCards,mountVerbPatternCards,verbPatternStorageKey} from '../verb-pattern-cards.js';
test('reference covers all 83 distinct constructions in original order and chooses balanced mixed rounds',()=>{
 assert.equal(verbPatternCards.length,83);assert.equal(new Set(verbPatternCards.map(c=>c.id)).size,83);
 assert.equal(verbPatternCards.filter(c=>c.pattern==='V-ing').length,42);
 assert.equal(verbPatternCards.filter(c=>c.pattern==='to + V1').length,41);
 for(const c of verbPatternCards){assert.ok(c.meaning&&c.chunk&&c.example);assert.ok(c.pattern==='to + V1'?c.chunk.includes(' to '):/ing\b/.test(c.chunk));}
 assert.deepEqual(selectPatternCards('g:0').map(c=>c.head),['admit','advise','appreciate','avoid',"can't help",'consider','delay','deny','dislike','enjoy']);
 assert.equal(selectPatternCards('g:4').length,2);assert.equal(selectPatternCards('i:4').length,1);
 assert.equal(verbPatternGroups.flatMap(g=>g.cards??[]).length,83);
 assert.deepEqual(normalizePatternRatings({g1:'known',i1:'again',bogus:'known',g2:'perfect'}),{g1:'known',i1:'again'});
 const round=selectPatternCards('mixed',{g42:'again',i41:'again',g1:'known',i1:'known'},()=>0.5);
 assert.equal(round.length,10);assert.equal(new Set(round.map(c=>c.id)).size,10);
 assert.equal(round.filter(c=>c.pattern==='V-ing').length,5);
 assert.ok(round.some(c=>c.id==='g42'));assert.ok(round.some(c=>c.id==='i41'));
 assert.ok(!round.some(c=>['g1','i1'].includes(c.id)));
});
test('recall cards conceal answers before reveal and keep confirmed marks isolated, including stale controls',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test'}),host=dom.window.document.querySelector('div'),store=dom.window.localStorage;
 const panel=mountVerbPatternCards(host,{storage:()=>store}),q=k=>host.querySelector('[data-vpc="'+k+'"]');
 panel.setAccount('a');assert.equal(q('heading').textContent,'admit');
 assert.equal(q('answer'),null);assert.equal(q('known'),null);assert.doesNotMatch(host.textContent,/признавать/);
 q('reveal').click();assert.match(q('answer').textContent,/признавать · V-ing/);
 const stale=q('known');stale.click();assert.equal(q('heading').textContent,'advise');
 assert.match(q('summary').textContent,/1 \/ 83/);assert.equal(JSON.parse(store.getItem(verbPatternStorageKey('a'))).g1,'known');
 stale.click();assert.equal(q('heading').textContent,'advise');
 q('reveal').click();q('again').click();assert.match(q('summary').textContent,/1 нужно повторить/);
 // Updated data from another tab remains intact when this tab rates the next card.
 const key=verbPatternStorageKey('a');store.setItem(key,JSON.stringify({...JSON.parse(store.getItem(key)),i20:'known'}));
 q('reveal').click();q('known').click();assert.equal(JSON.parse(store.getItem(key)).i20,'known');
 panel.setAccount('b');assert.match(q('summary').textContent,/0 \/ 83/);
 assert.equal(q('heading').textContent,'admit');assert.equal(q('answer'),null);
 panel.setAccount('a');assert.match(q('summary').textContent,/3 \/ 83/);assert.equal(q('answer'),null);
 panel.setAccount(null);assert.equal(q('heading'),null);assert.equal(q('summary'),null);
 dom.window.close();
});
test('blocked storage keeps practice usable and does not spill temporary ratings to another account',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
 const panel=mountVerbPatternCards(host,{storage:()=>{throw Error('disabled')}}),q=k=>host.querySelector('[data-vpc="'+k+'"]');
 panel.setAccount('a');q('reveal').click();q('known').click();assert.match(host.textContent,/Хранилище недоступно/);assert.match(q('summary').textContent,/1 \/ 83/);
 panel.setAccount('b');assert.match(q('summary').textContent,/0 \/ 83/);
 panel.setAccount('a');assert.match(q('summary').textContent,/0 \/ 83/);dom.window.close();
});
test('reverse recall conceals the English answer and review selects only difficult cards',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test'}),host=dom.window.document.querySelector('div'),store=dom.window.localStorage;
 const panel=mountVerbPatternCards(host,{storage:()=>store}),q=k=>host.querySelector('[data-vpc="'+k+'"]');
 store.setItem(verbPatternStorageKey('a'),JSON.stringify({g1:'again',i2:'known'}));
 panel.setAccount('a');q('direction').value='ru';q('direction').dispatchEvent(new dom.window.Event('change'));
 assert.equal(q('heading').textContent,'признавать');assert.equal(q('answer'),null);assert.doesNotMatch(host.textContent,/admit/);
 q('group').value='review';q('group').dispatchEvent(new dom.window.Event('change'));
 assert.equal(q('heading').textContent,'признавать');q('reveal').click();assert.match(q('answer').textContent,/admit · V-ing/);
 q('known').click();assert.match(q('heading').textContent,/Партия завершена/);q('restart').click();
 assert.match(q('heading').textContent,/Нет карточек/);assert.equal(q('reveal'),null);
 panel.setAccount('b');assert.equal(q('direction').value,'en');assert.equal(q('heading').textContent,'admit');
 assert.deepEqual(selectPatternCards('review',{g2:'known',g3:'again',i9:'again'}).map(c=>c.id).sort(),['g3','i9']);
 assert.equal(selectPatternCards('review',Object.fromEntries(verbPatternCards.map(c=>[c.id,'again']))).length,10);
 dom.window.close();
});
