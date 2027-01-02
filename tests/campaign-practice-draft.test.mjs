import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createCampaignPracticeDrafts} from '../campaign-practice-draft.js';
const lesson={id:'lesson1',skill:'Writing',title:'Story'};
function fixture(){
 const dom=new JSDOM('<main></main>',{url:'https://example.test'}),doc=dom.window.document;
 const root=doc.querySelector('main'),storage=dom.window.localStorage;let uid='one',requests=[],readBlocked=false,writeBlocked=false,ready=true;
 const controller=()=>createCampaignPracticeDrafts({storage:{getItem:key=>{if(readBlocked&&key.endsWith(':pending'))throw Error('blocked');return storage.getItem(key);},setItem:(key,val)=>{if(writeBlocked&&key.endsWith(':pending'))throw Error('quota');storage.setItem(key,val);}},canRecover:()=>ready,getUser:()=>({id:uid}),saveRecord:(...args)=>new Promise(resolve=>requests.push({args,resolve}))});
 let current=controller();
 function mount(l=lesson){
  root.innerHTML='<textarea></textarea><button></button><span class="count"></span><span class="status"></span><span class="storage"></span>';
  const fields={text:root.querySelector('textarea'),button:root.querySelector('button'),count:root.querySelector('.count'),status:root.querySelector('.status'),storageStatus:root.querySelector('.storage')};
  current.mount(l,fields);return fields;
 }
 function type(fields,value){fields.text.value=value;fields.text.dispatchEvent(new dom.window.Event('input'));}
 return {dom,storage,requests,mount,type,blockRead:value=>readBlocked=value,blockWrite:value=>writeBlocked=value,setReady:value=>ready=value,account:id=>{uid=id;},reload:()=>{current=controller();}};
}
test('in-flight practice save preserves edits, survives rerender and prevents resending acknowledged version',async()=>{
 const f=fixture();try{
  let view=f.mount();f.type(view,'First substantial fictional draft.');const pending=view.button.onclick();assert.equal(view.button.disabled,true);
  f.type(view,'A newer substantial fictional draft.');view=f.mount();assert.equal(view.text.value,'A newer substantial fictional draft.');assert.equal(view.button.disabled,true);
  f.requests[0].resolve(true);await pending;
  assert.equal(view.button.disabled,false);assert.match(view.status.textContent,/Новый черновик/);
  assert.equal(f.requests[0].args[2],'First substantial fictional draft.');
  assert.equal(f.storage.getItem('english-rpg-draft:one:lesson1'),'A newer substantial fictional draft.');
  const saving=view.button.onclick();f.requests[1].resolve(true);await saving;assert.equal(view.button.disabled,true);
  f.reload();view=f.mount();assert.equal(view.text.value,'A newer substantial fictional draft.');assert.equal(view.button.disabled,true);
  assert.equal(f.requests.length,2);
 }finally{f.dom.window.close();}
});
test('failed save can be retried, and a late success does not update a second account',async()=>{
 const f=fixture();try{
  let view=f.mount();f.type(view,'First private fictional draft.');let pending=view.button.onclick();f.requests[0].resolve(false);await pending;
  assert.match(view.status.textContent,/Черновик остался/);assert.equal(view.button.disabled,false);
  pending=view.button.onclick();f.account('two');const other=f.mount();f.type(other,'Second private fictional draft.');
  f.requests[1].resolve(true);await pending;
  assert.equal(other.text.value,'Second private fictional draft.');assert.equal(other.button.disabled,false);assert.ok(!other.status.textContent.includes('✓'));
  f.account('one');view=f.mount();assert.equal(view.text.value,'First private fictional draft.');assert.equal(view.button.disabled,true);
  assert.equal(f.requests[1].args[3].kind,'campaign_practice');assert.equal(f.requests[1].args[3].verified,false);
 }finally{f.dom.window.close();}
});
test('reload blocks a duplicate until the previous journal version is explicitly confirmed',async()=>{
 const f=fixture();try{
  let view=f.mount();f.type(view,'Submitted story before interruption.');const pending=view.button.onclick();
  f.type(view,'A newer story after the submission.');
  const marker=JSON.parse(f.storage.getItem('english-rpg-draft:one:lesson1:pending'));
  assert.equal(marker.value,'Submitted story before interruption.');
  f.reload();view=f.mount();assert.equal(view.text.value,'A newer story after the submission.');assert.equal(view.button.disabled,true);
  const recovery=f.dom.window.document.querySelector('.writing-review');assert.equal(recovery.hidden,false);
  assert.match(recovery.textContent,/Submitted story before interruption/);
  await view.button.onclick();assert.equal(f.requests.length,1);
  // A second account cannot see the previous submission.
  f.account('two');const other=f.mount();assert.equal(other.text.value,'');assert.equal(f.dom.window.document.querySelector('.writing-review').hidden,true);
  f.account('one');view=f.mount();f.dom.window.document.querySelector('[data-practice-recovery=true]').click();
  assert.equal(view.button.disabled,false);assert.equal(view.text.value,'A newer story after the submission.');
  assert.equal(f.storage.getItem('english-rpg-draft:one:lesson1:last-saved'),marker.value);
  assert.equal(f.storage.getItem('english-rpg-draft:one:lesson1:pending'),'null');
  // Simulate the abandoned request: no need to await a network response after a reload.
  void pending;
 }finally{f.dom.window.close();}
});
test('recovered absent record requires manual retry and retains a deliberately emptied draft',async()=>{
 const f=fixture();try{
  let view=f.mount();f.type(view,'A submitted but unacknowledged draft.');void view.button.onclick();
  f.type(view,'');f.reload();view=f.mount();
  assert.equal(view.text.value,'');assert.equal(view.button.disabled,true);
  f.dom.window.document.querySelector('[data-practice-recovery=false]').click();assert.equal(view.button.disabled,true);
  f.type(view,'My revised story after checking the journal.');assert.equal(view.button.disabled,false);
  const saving=view.button.onclick();assert.equal(f.requests.length,2);
  f.requests[1].resolve(true);await saving;assert.equal(view.button.disabled,true);
  assert.equal(f.storage.getItem('english-rpg-draft:one:lesson1:pending'),'null');
 }finally{f.dom.window.close();}
});

test('an uncertain cloud response retains the campaign marker without allowing a duplicate',async()=>{
 const f=fixture();try{
  let view=f.mount();f.type(view,'Submitted story with a lost response.');const sending=view.button.onclick();
  f.requests[0].args[4].uncertain=true;f.requests[0].resolve(false);await sending;
  assert.equal(view.button.disabled,true);assert.equal(JSON.parse(f.storage.getItem('english-rpg-draft:one:lesson1:pending')).value,view.text.value);
  f.reload();view=f.mount();assert.equal(view.button.disabled,true);await view.button.onclick();assert.equal(f.requests.length,1);
 }finally{f.dom.window.close();}
});

test('campaign refuses an unavailable durable marker and blocks recovery against stale history',async()=>{
 const f=fixture();try{
  const v=f.mount(),marker='english-rpg-draft:one:lesson1:pending';f.type(v,'A persistent fictional campaign draft.');
  f.blockWrite(true);await v.button.onclick();assert.equal(f.requests.length,0);assert.match(v.status.textContent,/Текст не отправлен/);
  f.blockWrite(false);f.blockRead(true);await v.button.onclick();assert.equal(f.requests.length,0);assert.match(v.status.textContent,/Текст не отправлен/);
  f.blockRead(false);const write=v.button.onclick();assert.equal(f.requests.length,1);f.requests[0].args[4].uncertain=true;f.requests[0].resolve(false);await write;
  f.setReady(false);f.dom.window.document.querySelector('[data-practice-recovery=false]').click();assert.equal(v.button.disabled,true);assert.match(v.status.textContent,/Повторить загрузку/);
  assert.ok(JSON.parse(f.storage.getItem(marker)));f.setReady(true);f.dom.window.document.querySelector('[data-practice-recovery=false]').click();assert.equal(f.storage.getItem(marker),'null');assert.equal(v.button.disabled,false);
 }finally{f.dom.window.close();}
});
