import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {listeningComprehension,checkComprehension,mountListeningComprehension,shuffleComprehensionOptions,comprehensionSentences,comprehensionEvidence,listeningNotesPacket} from '../listening-comprehension.js';
test('listening bank has original scenarios, specific answers, and feedback',()=>{
 assert.equal(listeningComprehension.length,32);
 assert.equal(new Set(listeningComprehension.map(s=>s.id)).size,32);
 assert.equal(listeningComprehension.flatMap(s=>s.questions).length,128);
 assert.ok(listeningComprehension.some(s=>s.level==='A0–A1'));assert.ok(listeningComprehension.some(s=>s.level==='C2+'));
 for(const s of listeningComprehension){
  assert.ok(s.script.length>100);assert.equal(s.questions.length,4);
  for(const q of s.questions){assert.equal(q.options.length,3);assert.equal(new Set(q.options).size,3);assert.ok(q.options[q.correct]);assert.ok(q.why.length>10);}
  assert.ok(checkComprehension(s,s.questions.map(q=>q.correct)).every(r=>r.match));
  assert.equal(checkComprehension(s,[0,1,null,2]),null);
  assert.equal(checkComprehension(s,[0,1,3,2]),null);
 }
});
test('comprehension gates transcript, resets changed answers, and handles stale speech events',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
 let cancelCount=0,started=0,events=[],valid=true;
 const controller=mountListeningComprehension(host,{speak:(script,rate,lang,finish)=>{events.push({script,rate,lang,finish});return true;},cancel:()=>cancelCount++,beforePlay:()=>started++,isCurrent:()=>valid});
 const q=s=>host.querySelector(s),fields=()=>[...q('[data-lc-questions]').querySelectorAll('select')],f=q('[data-lc-feedback]');
 const s=listeningComprehension[1];assert.ok(!host.textContent.includes(s.script));q('[data-lc-check]').click();assert.match(f.textContent,/Ответь/);assert.ok(!f.textContent.includes(s.script));assert.equal(fields().length,4);
 q('[data-lc-play]').click();assert.equal(started,1);assert.equal(events[0].script,s.script);assert.equal(events[0].rate,1);assert.equal(events[0].lang,'en-GB');
 q('[data-lc-stop]').click();assert.equal(cancelCount,1);events[0].finish(true);assert.equal(q('[data-lc-audio]').textContent,'Остановлено.');
 q('[data-lc-play]').click();events[1].finish(true);assert.match(q('[data-lc-audio]').textContent,/1/);
 fields().forEach((el,i)=>el.value=String(s.questions[i].correct));q('[data-lc-check]').click();assert.match(f.textContent,/4 \/ 4/);assert.ok(f.textContent.includes(s.script));
 fields()[0].value='0';fields()[0].dispatchEvent(new dom.window.Event('change'));assert.equal(f.textContent,'');q('[data-lc-check]').click();assert.match(f.textContent,/3 \/ 4/);
 q('[data-lc-play]').click();q('[data-lc-choice]').value='gallery-report';q('[data-lc-choice]').dispatchEvent(new dom.window.Event('change'));assert.equal(cancelCount,2);events[2].finish(true);assert.equal(q('[data-lc-audio]').textContent,'Готов к прослушиванию.');assert.equal(f.textContent,'');assert.ok(fields().every(el=>el.value===''));
 q('[data-lc-play]').click();controller.stop();assert.equal(cancelCount,3);valid=false;events[3].finish(true);assert.equal(q('[data-lc-audio]').textContent,'Готов к прослушиванию.');q('[data-lc-play]').click();assert.equal(events.length,4);dom.window.close();
});
test('unsupported synthetic audio presents a clear failure',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
 mountListeningComprehension(host,{speak:()=>false});
 host.querySelector('[data-lc-play]').click();assert.match(host.querySelector('[data-lc-audio]').textContent,/Не удалось/);dom.window.close();
});

test('choice order changes even when random produces the previous permutation',()=>{
 const first=shuffleComprehensionOptions(3,[],()=>0);
 const second=shuffleComprehensionOptions(3,first,()=>0);
 assert.notDeepEqual(first,second);assert.deepEqual([...second].sort(),[0,1,2]);
});
test('focused retry retains correct selections, hides transcript and reshuffles canonical options',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
 mountListeningComprehension(host,{random:()=>0});
 const q=key=>host.querySelector('[data-lc-'+key+']'),fields=()=>[...q('questions').querySelectorAll('select')],f=q('feedback'),s=listeningComprehension[1];
 const before=[...fields()[0].options].slice(1).map(o=>o.value);
 fields().forEach((el,i)=>{el.value=String(i===0?0:s.questions[i].correct);el.dispatchEvent(new dom.window.Event('change'));});
 assert.match(q('progress').textContent,/4 из 4/);
 q('check').click();assert.match(f.textContent,/3 \/ 4/);assert.match(f.textContent,/Твой ответ: Oranges; правильный: Pears/);assert.ok(f.textContent.includes(s.script));assert.equal(q('retry').disabled,false);
 q('retry').click();assert.equal(fields()[0].value,'');assert.equal(fields()[1].value,String(s.questions[1].correct));assert.equal(f.textContent,'');assert.match(q('progress').textContent,/3 из 4/);
 assert.notDeepEqual(before,[...fields()[0].options].slice(1).map(o=>o.value));
 fields()[0].value=String(s.questions[0].correct);fields()[0].dispatchEvent(new dom.window.Event('change'));q('check').click();assert.match(f.textContent,/4 \/ 4/);assert.equal(q('retry').disabled,true);
 q('reset').click();assert.ok(fields().every(el=>el.value===''));assert.match(q('progress').textContent,/0 из 4/);assert.equal(f.textContent,'');dom.window.close();
});

test('listening drafts resume per scenario and account and retain only valid checked feedback',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test'}),host=dom.window.document.querySelector('div'),storage=dom.window.localStorage;
 const q=key=>host.querySelector('[data-lc-'+key+']'),fields=()=>[...q('questions').querySelectorAll('select')];
 const mount=accountId=>{host.replaceChildren();return mountListeningComprehension(host,{storage,accountId,random:()=>0});};
 const update=(i,value)=>{fields()[i].value=value;fields()[i].dispatchEvent(new dom.window.Event('change'));};
 const s=listeningComprehension.find(s=>s.id==='market-order');
 let c=mount('alice');update(0,String(s.questions[0].correct));c.open('gallery-report');update(1,'1');c.open(s.id);
 assert.equal(fields()[0].value,String(s.questions[0].correct));assert.equal(fields()[1].value,'');assert.equal(q('feedback').textContent,'');
 fields().forEach((_,i)=>update(i,String(s.questions[i].correct)));q('check').click();assert.match(q('feedback').textContent,/4 \/ 4/);
 c=mount('alice');assert.equal(q('choice').value,s.id);assert.match(q('feedback').textContent,/4 \/ 4/);assert.ok(q('feedback').textContent.includes(s.script));
 c.open('gallery-report');assert.equal(fields()[1].value,'1');assert.equal(q('feedback').textContent,'');
 q('reset').click();assert.ok(fields().every(f=>f.value===''));c.open(s.id);assert.match(q('feedback').textContent,/4 \/ 4/);
 c=mount('bob');assert.ok(fields().every(f=>f.value===''));assert.equal(q('feedback').textContent,'');
 const key='rpg-listening-comprehension-v1:alice:'+s.id;
 const damaged=JSON.parse(storage.getItem(key));damaged.signature='old scenario';storage.setItem(key,JSON.stringify(damaged));
 c=mount('alice');assert.ok(fields().every(f=>f.value===''));assert.equal(q('feedback').textContent,'');
 dom.window.close();
});

test('blocked storage keeps practice usable and shows warning',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
 const storage={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};
 mountListeningComprehension(host,{storage,accountId:'alice'});
 const q=key=>host.querySelector('[data-lc-'+key+']'),fields=[...q('questions').querySelectorAll('select')];
 assert.match(q('draft').textContent,/недоступно/);
 const s=listeningComprehension.find(s=>s.id==='market-order');
 fields.forEach((f,i)=>f.value=String(s.questions[i].correct));q('check').click();assert.match(q('feedback').textContent,/4 \/ 4/);
 dom.window.close();
});


test('new practical listening tasks test spoken time, return fare and implied recommendations accurately',()=>{
 const appointment=listeningComprehension.find(s=>s.id==='appointment-change'),ticket=listeningComprehension.find(s=>s.id==='ticket-choice-voice'),recommendation=listeningComprehension.find(s=>s.id==='quiet-recommendation');
 assert.ok(appointment&&ticket&&recommendation);
 assert.match(appointment.script,/ten to eleven/);assert.equal(appointment.questions[1].options[appointment.questions[1].correct],'Thursday at 10:50');
 assert.match(ticket.script,/eighteen euros each way/);assert.equal(ticket.questions[0].options[ticket.questions[0].correct],'Thirty-six euros');assert.match(ticket.questions[3].why,/не подтверждена/);
 assert.equal(recommendation.questions[3].options[recommendation.questions[3].correct],'It can be useful depending on the learner’s needs');
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');let spoken,done;
 const controller=mountListeningComprehension(host,{speak:(script,rate,lang,finish)=>{spoken=script;done=finish;return true;}});
 assert.equal(controller.open(appointment.id),true);assert.ok(!host.textContent.includes(appointment.script));host.querySelector('[data-lc-play]').click();assert.equal(spoken,appointment.script);done(true);
 [...host.querySelector('[data-lc-questions]').querySelectorAll('select')].forEach((el,i)=>el.value=String(appointment.questions[i].correct));
 host.querySelector('[data-lc-check]').click();assert.match(host.querySelector('[data-lc-feedback]').textContent,/4 \/ 4/);assert.ok(host.querySelector('[data-lc-feedback]').textContent.includes(appointment.script));dom.window.close();
});

test('new practical scenarios distinguish exchange conditions, spoken viewing times and evidence from claims',()=>{
 const scenarios=['exchange-jacket','viewing-voice-message','repair-cafe-evidence'].map(id=>listeningComprehension.find(s=>s.id===id));
 assert.equal(scenarios[0].questions[1].options[scenarios[0].questions[1].correct],'The receipt and an unworn jacket');
 assert.equal(scenarios[1].questions[0].options[scenarios[1].questions[0].correct],'5:45 p.m.');
 assert.equal(scenarios[2].questions[3].options[scenarios[2].questions[3].correct],'It can help, but its answers have limitations');
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');let spoken;
 const controller=mountListeningComprehension(host,{speak:(script,rate,lang,finish)=>{spoken=script;finish(true);return true;}});
 for(const scenario of scenarios){
  assert.equal(controller.open(scenario.id),true);assert.ok(!host.textContent.includes(scenario.script));
  host.querySelector('[data-lc-play]').click();assert.equal(spoken,scenario.script);
  [...host.querySelectorAll('[data-lc-questions] select')].forEach((el,i)=>el.value=String(scenario.questions[i].correct));
  host.querySelector('[data-lc-check]').click();assert.match(host.querySelector('[data-lc-feedback]').textContent,/4 \/ 4/);
  assert.ok(host.querySelector('[data-lc-feedback]').textContent.includes(scenario.script));
 }
 dom.window.close();
});

test('comprehension resumes audio preferences and completed plays, not interrupted playback, per scenario and account',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test'}),host=dom.window.document.querySelector('div'),storage=dom.window.localStorage;let events=[];
 const mount=accountId=>{host.replaceChildren();return mountListeningComprehension(host,{storage,accountId,speak:(script,rate,lang,finish)=>{events.push({rate,lang,finish});return true;}});};
 const q=k=>host.querySelector('[data-lc-'+k+']'),change=(k,v)=>{q(k).value=v;q(k).dispatchEvent(new dom.window.Event('change'));};
 let c=mount('one');change('speed','.85');change('accent','en-US');
 q('play').click();assert.equal(events[0].rate,.85);assert.equal(events[0].lang,'en-US');events[0].finish(true);assert.match(q('count').textContent,/: 1\./);
 q('play').click();c.stop();events[1].finish(true);assert.match(q('count').textContent,/: 1\./);
 c.open('gallery-report');assert.equal(q('speed').value,'1');assert.equal(q('accent').value,'en-GB');assert.match(q('count').textContent,/: 0\./);
 c.open('market-order');assert.equal(q('speed').value,'.85');assert.equal(q('accent').value,'en-US');assert.match(q('count').textContent,/: 1\./);
 c=mount('one');assert.equal(events.length,2);assert.equal(q('speed').value,'.85');assert.equal(q('accent').value,'en-US');assert.match(q('count').textContent,/: 1\./);assert.match(q('audio').textContent,/Готов/);
 c=mount('two');assert.equal(q('speed').value,'1');assert.equal(q('accent').value,'en-GB');assert.match(q('count').textContent,/: 0\./);
 c=mount('one');q('reset').click();assert.equal(q('speed').value,'.85');assert.equal(q('accent').value,'en-US');assert.match(q('count').textContent,/: 0\./);
 dom.window.close();
});

test('new listening scenarios test precise information using the actual interactive component',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),utterances=[];
 const ctl=mountListeningComprehension(host,{speak:(script,rate,lang,finish)=>{utterances.push(script);finish(true);return true;}});
 const q=key=>host.querySelector('[data-lc-'+key+']');
 for(const item of listeningComprehension.slice(18,21)){
  assert.ok(ctl.open(item.id));assert.ok(!host.textContent.includes(item.script));q('play').click();
  assert.equal(utterances.at(-1),item.script);
  [...q('questions').querySelectorAll('select')].forEach((el,i)=>el.value=String(item.questions[i].correct));
  q('check').click();assert.match(q('feedback').textContent,/4 \/ 4/);assert.ok(q('feedback').textContent.includes(item.script));
 }
 assert.deepEqual(listeningComprehension.slice(18,21).map(s=>s.id),['bus-diversion','secondhand-collection','film-screening']);
 dom.window.close();
});

test('listening navigator labels valid local attempts, preserves distinct drafts, and skips started texts',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test'}),host=dom.window.document.querySelector('div'),storage=dom.window.localStorage;
 const q=key=>host.querySelector('[data-lc-'+key+']'),fields=()=>[...q('questions').querySelectorAll('select')];
 const mount=accountId=>{host.replaceChildren();return mountListeningComprehension(host,{storage,accountId,random:()=>0});};
 const op=id=>[...q('choice').options].find(o=>o.value===id).textContent;
 const set=(i,value)=>{fields()[i].value=String(value);fields()[i].dispatchEvent(new dom.window.Event('change'));};
 const market=listeningComprehension[1],record=listeningComprehension[2];
 let c=mount('alice');
 assert.match(op(market.id),/^Новый/);
 assert.match(q('catalog-status').textContent,/проверено 0\/32.*новые 32/);
 set(0,market.questions[0].correct);assert.match(op(market.id),/^Черновик 1\/4/);
 c.open(record.id);set(0,record.questions[0].correct);c.open(market.id);
 assert.equal(fields()[0].value,String(market.questions[0].correct));
 market.questions.forEach((question,i)=>set(i,i===0?(question.correct+1)%3:question.correct));
 q('check').click();assert.match(op(market.id),/^Проверено 3\/4/);
 assert.match(q('catalog-status').textContent,/проверено 1\/32.*черновики 1.*новые 30/);
 q('next').click();assert.equal(q('choice').value,listeningComprehension[3].id);
 assert.equal(dom.window.document.activeElement,q('choice'));
 c=mount('alice');assert.match(op(market.id),/^Проверено 3\/4/);assert.match(op(record.id),/^Черновик 1\/4/);
 c.open(market.id);q('retry').click();assert.match(op(market.id),/^Черновик 3\/4/);
 set(0,market.questions[0].correct);q('check').click();assert.match(op(market.id),/^Проверено 4\/4/);
 q('reset').click();assert.match(op(market.id),/^Новый/);
 // Incorrect or stale saved drafts are never counted.
 const key='rpg-listening-comprehension-v1:alice:'+record.id;
 const damaged=JSON.parse(storage.getItem(key));damaged.signature='old';storage.setItem(key,JSON.stringify(damaged));
 c=mount('alice');assert.match(op(record.id),/^Новый/);assert.match(q('catalog-status').textContent,/проверено 0\/32.*новые 32/);
 c=mount('bob');assert.match(op(market.id),/^Новый/);
 dom.window.close();
});

test('navigator does not invent saved progress if storage is blocked and only suggests unstarted alternatives',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
 const storage={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};
 const c=mountListeningComprehension(host,{storage,accountId:'alice'});
 const q=k=>host.querySelector('[data-lc-'+k+']'),fields=()=>[...q('questions').querySelectorAll('select')];
 const s=listeningComprehension[1];fields().forEach((el,i)=>el.value=String(s.questions[i].correct));q('check').click();
 assert.match(q('catalog-status').textContent,/проверено 1\/32/);
 assert.match(q('draft').textContent,/недоступно/);
 q('next').click();assert.equal(q('choice').value,listeningComprehension[2].id);
 assert.match(q('catalog-status').textContent,/проверено 0\/32/);
 dom.window.close();
});

test('level navigator offers only unstarted scenarios at the selected level and resumes another valid draft',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test'}),host=dom.window.document.querySelector('div'),storage=dom.window.localStorage;
 const ctl=mountListeningComprehension(host,{storage,accountId:'alice'});
 const q=k=>host.querySelector('[data-lc-'+k+']'),fields=()=>[...q('questions').querySelectorAll('select')];
 const set=(i,v)=>{fields()[i].value=String(v);fields()[i].dispatchEvent(new dom.window.Event('change'));};
 const market=listeningComprehension.find(s=>s.id==='market-order');
 const appointment=listeningComprehension.find(s=>s.id==='appointment-change');
 assert.match(q('level-status').textContent,/A2–B1.*0\/3.*новых 2/);
 assert.equal(q('resume').disabled,true);
 set(0,market.questions[0].correct);q('next-level').click();
 assert.equal(q('choice').value,appointment.id);assert.equal(q('next-level').disabled,false);
 set(1,appointment.questions[1].correct);
 ctl.open('record-collection');set(0,0);ctl.open(market.id);
 assert.equal(q('resume').disabled,false);q('resume').click();assert.equal(q('choice').value,appointment.id);
 assert.equal(fields()[1].value,String(appointment.questions[1].correct));assert.equal(fields()[0].value,'');
 q('resume').click();assert.equal(q('choice').value,market.id);assert.equal(fields()[0].value,String(market.questions[0].correct));
 q('next-level').click();assert.equal(q('choice').value,'delivery-count-correction');set(0,0);assert.equal(q('next-level').disabled,true);
 ctl.open('museum-panel');assert.equal(q('next-level').disabled,false);q('next-level').click();assert.equal(q('choice').value,'archive-interview-inference');assert.equal(q('next-level').disabled,false);set(0,0);ctl.open('museum-panel');set(0,0);assert.equal(q('next-level').disabled,true);assert.equal(q('next').disabled,false);
 dom.window.close();
});

test('three new comprehension scenarios test conditions, implied costs, and causal reasoning',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
 const ctl=mountListeningComprehension(host,{speak:(script,rate,lang,finish)=>{finish(true);return true;}});
 const expected=[
  ['parcel-counter','The friend’s'],
  ['headphone-return','The buyer may return them but pays postage'],
  ['market-footfall','They fell slightly']
 ];
 for(const [id,answer] of expected){
  const scenario=listeningComprehension.find(s=>s.id===id);
  assert.ok(scenario.questions.some(q=>q.options[q.correct]===answer));
  assert.ok(ctl.open(id));assert.ok(!host.textContent.includes(scenario.script));
  host.querySelector('[data-lc-play]').click();
  [...host.querySelectorAll('[data-lc-questions] select')].forEach((el,i)=>el.value=String(scenario.questions[i].correct));
  host.querySelector('[data-lc-check]').click();
  assert.match(host.querySelector('[data-lc-feedback]').textContent,/4 \/ 4/);
  assert.ok(host.querySelector('[data-lc-feedback]').textContent.includes(scenario.script));
 }
 dom.window.close();
});

test('new listening scenarios broaden beginner and advanced practice without revealing transcripts early',()=>{
 const ids=['cafe-order-basics','shop-hours-basics','archive-interview-inference'];
 const scenarios=ids.map(id=>listeningComprehension.find(s=>s.id===id));
 assert.deepEqual(scenarios.map(s=>s.level),['A0–A1','A0–A1','C2+']);
 assert.equal(scenarios[0].questions[0].options[scenarios[0].questions[0].correct],'Two euros');
 assert.equal(scenarios[1].questions[1].options[scenarios[1].questions[1].correct],'At nine');
 assert.equal(scenarios[2].questions[3].options[scenarios[2].questions[3].correct],'Simplification is wrongly treated as non-interpretive');
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');let spoken;
 const controller=mountListeningComprehension(host,{speak:(script,rate,lang,finish)=>{spoken=script;finish(true);return true;}});
 for(const scenario of scenarios){
  assert.equal(controller.open(scenario.id),true);assert.ok(!host.textContent.includes(scenario.script));
  host.querySelector('[data-lc-play]').click();assert.equal(spoken,scenario.script);
  [...host.querySelectorAll('[data-lc-questions] select')].forEach((el,i)=>el.value=String(scenario.questions[i].correct));
  host.querySelector('[data-lc-check]').click();assert.match(host.querySelector('[data-lc-feedback]').textContent,/4 \/ 4/);
  assert.ok(host.querySelector('[data-lc-feedback]').textContent.includes(scenario.script));
 }
 dom.window.close();
});


test('every synthetic comprehension script can be reviewed as complete sentences without losing any words',()=>{
 for(const item of listeningComprehension){
  const segments=comprehensionSentences(item.script);
  assert.ok(segments.length>=3,item.id);
  assert.equal(segments.join(' '),item.script,item.id);
 }
 assert.deepEqual(comprehensionSentences(''),[]);
});

test('sentence review is gated by a completed check; replay uses selected voice without crediting a full listen',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test'}),host=dom.window.document.querySelector('div'),storage=dom.window.localStorage;
 const events=[];let cancels=0,starts=0;
 const mount=()=>{host.replaceChildren();return mountListeningComprehension(host,{storage,accountId:'alice',speak:(script,rate,lang,finish)=>{events.push({script,rate,lang,finish});return true;},cancel:()=>cancels++,beforePlay:()=>starts++});};
 const q=k=>host.querySelector('[data-lc-'+k+']'),fields=()=>[...q('questions').querySelectorAll('select')],change=(k,v)=>{q(k).value=v;q(k).dispatchEvent(new dom.window.Event('change'));};
 let ctl=mount();const story=listeningComprehension.find(s=>s.id==='market-order'),segments=comprehensionSentences(story.script);
 assert.equal(q('sentence-play'),null);
 q('check').click();assert.equal(q('sentence-play'),null);
 change('speed','.85');change('accent','en-US');q('play').click();events[0].finish(true);
 assert.match(q('count').textContent,/: 1\./);
 fields().forEach((el,i)=>el.value=String(story.questions[i].correct));q('check').click();
 assert.equal(q('sentence-prev').disabled,true);assert.equal(q('excerpt').textContent,segments[0]);
 q('sentence-next').click();assert.equal(q('excerpt').textContent,segments[1]);
 q('sentence-play').click();assert.equal(events[1].script,segments[1]);assert.equal(events[1].rate,.85);assert.equal(events[1].lang,'en-US');
 events[1].finish(true);assert.match(q('review-status').textContent,/не засчитано/);assert.match(q('count').textContent,/: 1\./);
 q('sentence-play').click();q('sentence-next').click();assert.equal(cancels,1);events[2].finish(true);assert.match(q('review-status').textContent,/Готов к разбору предложения 3/);
 change('sentence',String(segments.length-1));assert.equal(q('sentence-next').disabled,true);q('sentence-play').click();q('sentence-stop').click();assert.equal(cancels,2);events[3].finish(true);assert.equal(q('review-status').textContent,'Остановлено.');
 // Revisiting a checked attempt restores its own review but not a phantom playback.
 ctl=mount();assert.equal(q('choice').value,story.id);assert.equal(q('excerpt').textContent,segments[0]);assert.match(q('count').textContent,/: 1\./);
 q('sentence-play').click();const stale=q('sentence-play');fields()[0].value='0';fields()[0].dispatchEvent(new dom.window.Event('change'));
 assert.equal(q('sentence-play'),null);assert.equal(cancels,3);events[4].finish(true);stale.click();assert.equal(events.length,5);
 assert.match(q('count').textContent,/: 1\./);q('check').click();assert.match(q('feedback').textContent,/3 \/ 4/);
 q('sentence-play').click();ctl.open('gallery-report');events[5].finish(true);assert.equal(cancels,4);assert.equal(q('sentence-play'),null);assert.match(q('count').textContent,/: 0\./);
 assert.equal(starts,6);dom.window.close();
});

test('unsupported fragment audio and focused retry preserve the normal comprehension workflow',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
 mountListeningComprehension(host,{speak:()=>false});
 const q=k=>host.querySelector('[data-lc-'+k+']'),s=listeningComprehension[1];
 [...q('questions').querySelectorAll('select')].forEach((f,i)=>f.value=String(i===0?0:s.questions[i].correct));
 q('check').click();q('sentence-play').click();assert.match(q('review-status').textContent,/Не удалось/);assert.match(q('count').textContent,/: 0\./);
 q('retry').click();assert.equal(q('sentence-play'),null);assert.equal(q('feedback').textContent,'');
 dom.window.close();
});

test('all 128 listening questions point to exact, ordered source sentences, including inference and numerical context',()=>{
 let count=0;
 for(const scenario of listeningComprehension){
  const sentences=comprehensionSentences(scenario.script);
  scenario.questions.forEach((_,i)=>{
   const evidence=comprehensionEvidence(scenario,i);
   assert.ok(evidence.length,scenario.id+':'+i);
   assert.deepEqual(evidence.map(e=>e.number),[...new Set(evidence.map(e=>e.number))].sort((a,b)=>a-b));
   for(const e of evidence)assert.equal(e.text,sentences[e.number-1]);
   count++;
  });
 }
 assert.equal(count,128);
 const train=listeningComprehension.find(s=>s.id==='late-train');
 const time=comprehensionEvidence(train,2).map(e=>e.text).join(' ');
 assert.match(time,/six fifteen/);assert.match(time,/ten minutes late/);
 const ticket=listeningComprehension.find(s=>s.id==='ticket-choice-voice');
 assert.match(comprehensionEvidence(ticket,3).map(e=>e.text).join(' '),/provided that.*haven't checked/);
 assert.deepEqual(comprehensionEvidence(train,9),[]);
 assert.deepEqual(comprehensionEvidence({id:'missing',script:'Hi.'},0),[]);
});

test('answer evidence is available after checking only, with exact multi-sentence audio, no fabricated playback credit, and stale controls invalidated',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test'}),host=dom.window.document.querySelector('div'),storage=dom.window.localStorage;
 let events=[],cancels=0;
 const ctl=mountListeningComprehension(host,{storage,accountId:'alice',speak:(script,rate,lang,finish)=>{events.push({script,rate,lang,finish});return true;},cancel:()=>cancels++});
 const q=k=>host.querySelector('[data-lc-'+k+']'),fields=()=>[...q('questions').querySelectorAll('select')];
 const story=listeningComprehension.find(s=>s.id==='late-train');ctl.open(story.id);
 assert.equal(q('evidence'),null);q('check').click();assert.equal(q('evidence'),null);
 fields().forEach((el,i)=>el.value=String(i===2?0:story.questions[i].correct));q('check').click();assert.match(q('feedback').textContent,/3 \/ 4/);
 const evidence=host.querySelector('[data-lc-evidence="2"]'),button=evidence.querySelector('button');assert.equal(evidence.open,false);assert.equal(host.querySelectorAll('[data-lc-evidence]').length,4);
 evidence.open=true;assert.match(evidence.textContent,/six fifteen.*ten minutes late/);
 q('speed').value='.85';q('accent').value='en-US';button.click();
 assert.equal(events[0].script,comprehensionEvidence(story,2).map(e=>e.text).join(' '));assert.equal(events[0].rate,.85);assert.equal(events[0].lang,'en-US');
 events[0].finish(true);assert.match(evidence.querySelector('[role=status]').textContent,/не засчитано/);assert.match(q('count').textContent,/: 0\./);
 button.click();q('sentence-play').click();assert.equal(cancels,1);const status=q('review-status');events[1].finish(true);assert.match(status.textContent,/Воспроизведение/);
 events[2].finish(true);assert.match(q('count').textContent,/: 0\./);
 button.click();q('retry').click();assert.equal(cancels,2);events[3].finish(true);button.click();assert.equal(events.length,4);assert.equal(q('evidence'),null);assert.equal(q('feedback').textContent,'');assert.equal(fields()[2].value,'');
 dom.window.close();
});

test('learner notes persist by account and scenario; teacher packet is gated until all answers checked',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test/'}),host=dom.window.document.querySelector('div'),storage=dom.window.localStorage;
 const q=key=>host.querySelector('[data-lc-'+key+']'),fields=()=>[...q('questions').querySelectorAll('select')];
 const mount=accountId=>{host.replaceChildren();return mountListeningComprehension(host,{storage,accountId});};
 const setNotes=text=>{q('notes').value=text;q('notes').dispatchEvent(new dom.window.Event('input'));};
 const market=listeningComprehension.find(s=>s.id==='market-order');
 let c=mount('one');setNotes('unfamiliar phrase, maybe pears');assert.equal(q('notes-build').disabled,true);assert.equal(q('notes-packet').value,'');
 q('notes-build').click();assert.ok(q('notes-preview').hidden);assert.ok(!host.textContent.includes(market.script));
 c.open('gallery-report');assert.equal(q('notes').value,'');setNotes('gallery term');c.open(market.id);assert.equal(q('notes').value,'unfamiliar phrase, maybe pears');
 fields().forEach((el,i)=>{el.value=String(market.questions[i].correct);el.dispatchEvent(new dom.window.Event('change'));});q('check').click();
 assert.equal(q('notes-build').disabled,false);q('notes-build').click();assert.equal(q('notes-preview').hidden,false);assert.match(q('notes-packet').value,/unfamiliar phrase, maybe pears/);assert.ok(q('notes-packet').value.includes(market.script));
 assert.match(q('notes-packet').value,/Не выставляй уровень/);assert.equal(q('notes-packet').readOnly,true);
 setNotes('updated phrase');assert.ok(q('notes-preview').hidden);assert.equal(q('notes-packet').value,'');q('notes-build').click();assert.match(q('notes-packet').value,/updated phrase/);
 fields()[0].value='0';fields()[0].dispatchEvent(new dom.window.Event('change'));assert.ok(q('notes-preview').hidden);assert.equal(q('notes-packet').value,'');assert.equal(q('notes-build').disabled,true);
 q('reset').click();assert.equal(q('notes').value,'updated phrase');assert.equal(q('notes-build').disabled,true);
 c=mount('two');assert.equal(q('notes').value,'');assert.ok(q('notes-preview').hidden);c=mount('one');assert.equal(q('notes').value,'updated phrase');c.open('gallery-report');assert.equal(q('notes').value,'gallery term');
 dom.window.close();
});
test('notes packet accepts only learner-authored nonblank notes and exact source',()=>{
 const item=listeningComprehension[1];
 assert.equal(listeningNotesPacket(item,'   '),'');assert.equal(listeningNotesPacket(null,'word'),'');
 const packet=listeningNotesPacket(item,'my words');
 assert.ok(packet.includes(item.script));assert.ok(packet.includes('my words'));assert.ok(!packet.includes(item.questions[0].why));
});
test('notes on unavailable storage remain editable and warn on returning to the scenario',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),storage={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};
 const q=key=>host.querySelector('[data-lc-'+key+']');
 const c=mountListeningComprehension(host,{accountId:'one',storage});
 assert.match(q('notes-status').textContent,/недоступно/);
 q('notes').value='word I heard';q('notes').dispatchEvent(new dom.window.Event('input'));assert.match(q('notes-status').textContent,/Не удалось/);
 c.open('gallery-report');c.open('market-order');assert.equal(q('notes').value,'word I heard');assert.match(q('notes-status').textContent,/недоступно/);
 dom.window.close();
});

test('new practical messages distinguish actual times, conditional offers, and evidence without early answer disclosure',()=>{
 const ids=['locker-key-message','trial-shift-details','night-bus-pilot'];
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');let spoken;
 const ctl=mountListeningComprehension(host,{speak:(script,rate,lang,finish)=>{spoken=script;finish(true);return true;}});
 const q=k=>host.querySelector('[data-lc-'+k+']');
 for(const id of ids){
  const scenario=listeningComprehension.find(s=>s.id===id);assert.ok(ctl.open(id));assert.ok(!host.textContent.includes(scenario.script));
  q('play').click();assert.equal(spoken,scenario.script);
  [...q('questions').querySelectorAll('select')].forEach((el,i)=>el.value=String(scenario.questions[i].correct));
  q('check').click();assert.match(q('feedback').textContent,/4 \/ 4/);assert.ok(q('feedback').textContent.includes(scenario.script));
 }
 const trial=listeningComprehension.find(s=>s.id===ids[1]),pilot=listeningComprehension.find(s=>s.id===ids[2]);
 assert.match(comprehensionEvidence(trial,2).map(e=>e.text).join(' '),/not a guarantee.*cannot confirm the weekly hours/);
 assert.match(comprehensionEvidence(pilot,3).map(e=>e.text).join(' '),/support that extension.*provided.*weighed against the cost/);
 dom.window.close();
});

test('workplace listening distinguishes actual inventory and conditional technology adoption',()=>{
 const ids=['delivery-count-correction','automation-trial-report'];
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');let spoken;
 const ctl=mountListeningComprehension(host,{speak:(script,rate,lang,finish)=>{spoken=script;finish(true);return true;}});
 const q=k=>host.querySelector('[data-lc-'+k+']');
 for(const id of ids){const scenario=listeningComprehension.find(s=>s.id===id);assert.ok(ctl.open(id));assert.ok(!host.textContent.includes(scenario.script));q('play').click();assert.equal(spoken,scenario.script);[...q('questions').querySelectorAll('select')].forEach((el,i)=>el.value=String(scenario.questions[i].correct));q('check').click();assert.match(q('feedback').textContent,/4 \/ 4/);assert.ok(q('feedback').textContent.includes(scenario.script));}
 const stock=listeningComprehension.find(s=>s.id===ids[0]),assistant=listeningComprehension.find(s=>s.id===ids[1]);
 assert.match(comprehensionEvidence(stock,0)[0].text,/twelve boxes.*fourteen/);assert.match(comprehensionEvidence(stock,3).map(e=>e.text).join(' '),/checked the count again.*Until then/);
 assert.match(comprehensionEvidence(assistant,2).map(e=>e.text).join(' '),/outdated information.*not mean the problem has been resolved/);assert.match(comprehensionEvidence(assistant,3).map(e=>e.text).join(' '),/latest availability.*human manager/);
 dom.window.close();
});


test('weak listening navigator opens the lowest incomplete checked result intact and isolates accounts',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test'}),host=dom.window.document.querySelector('div'),storage=dom.window.localStorage;
 const q=k=>host.querySelector('[data-lc-'+k+']'),fields=()=>[...q('questions').querySelectorAll('select')];
 const mount=accountId=>{host.replaceChildren();return mountListeningComprehension(host,{storage,accountId,random:()=>0});};
 let ctl=mount('alice');const [bike,market,record]=listeningComprehension;
 const finish=(s,wrong)=>{ctl.open(s.id);s.questions.forEach((question,i)=>{
  const field=fields()[i];field.value=String(i<wrong?(question.correct+1)%3:question.correct);field.dispatchEvent(new dom.window.Event('change'));
 });q('check').click();};
 assert.equal(q('weak').disabled,true);
 finish(bike,1);finish(market,2);finish(record,0);
 assert.match(q('weak-status').textContent,/A change at the market.*2\/4/);
 const saved=storage.getItem('rpg-listening-comprehension-v1:alice:'+market.id);
 q('weak').click();assert.equal(q('choice').value,market.id);assert.match(q('feedback').textContent,/2 \/ 4/);
 assert.equal(storage.getItem('rpg-listening-comprehension-v1:alice:'+market.id),saved);
 assert.equal(q('retry').disabled,false);assert.equal(dom.window.document.activeElement,q('choice'));
 assert.match(q('weak-status').textContent,/A borrowed bicycle.*3\/4/);
 q('retry').click();assert.equal(fields().filter(f=>f.value==='').length,2);
 q('weak').click();assert.equal(q('choice').value,bike.id);assert.match(q('feedback').textContent,/3 \/ 4/);
 assert.equal(q('weak').disabled,true);
 ctl=mount('bob');assert.equal(q('weak').disabled,true);
 ctl=mount('alice');assert.equal(q('choice').value,bike.id);assert.match(q('feedback').textContent,/3 \/ 4/);
 dom.window.close();
});
