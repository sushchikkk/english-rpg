import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {studioPracticeKey,studioPracticeStatus,localStudioStatus,studioOptions,refreshStudioOption,studioNavigation,speakingPracticeMark,speakingWrittenEvidence,speakingTurnNotes} from '../studio-selection.js';
const listen={name:'Message',level:'A1',text:'Good morning.'},speak={title:'Conversation',level:'B1'},read={id:'passage',name:'Passage',level:'C1',questions:[['Q',['A','B'],0],['Q2',['C','D'],1]]};
test('local practice markers never assert mastery and detect edits after save',()=>{
 const checked={attempt:'Good morning.',reference:listen.text,checked:true};
 assert.equal(studioPracticeStatus('listening',listen,checked),'Проверено локально');
 assert.equal(studioPracticeStatus('listening',listen,{...checked,lastSaved:JSON.stringify([listen.text,checked.attempt])}),'В журнале');
 assert.equal(studioPracticeStatus('listening',listen,{...checked,attempt:'New draft',checked:false,lastSaved:JSON.stringify([listen.text,checked.attempt])}),'Черновик');
 const reading={signature:JSON.stringify(read.questions.map(q=>[q[0],q[1]])),answers:[0,1],checked:true,retell:''};
 assert.equal(studioPracticeStatus('reading',read,reading),'Проверено локально');
 assert.equal(studioPracticeStatus('reading',read,{...reading,lastSaved:JSON.stringify(['',[0,1]])}),'В журнале');
 assert.equal(studioPracticeStatus('reading',read,{...reading,answers:[0,null]}),'Черновик');
 assert.equal(studioPracticeStatus('reading',read,{...reading,signature:'old'}),'Не начато');
 const speaking={notes:'My notes',idx:1,elapsed:12,lastSaved:JSON.stringify([speak.title,'My notes',12])};
 assert.equal(studioPracticeStatus('speaking',speak,speaking),'В журнале');
 assert.equal(studioPracticeStatus('speaking',speak,{...speaking,elapsed:13}),'Черновик');
 assert.equal(studioPracticeStatus('speaking',speak,{idx:1}),'Черновик');
});
test('grouped options retain original indices, selection and account-scoped local labels',()=>{
 const dom=new JSDOM('<select></select>',{url:'https://example.test'}),storage=dom.window.localStorage,select=dom.window.document.querySelector('select');
 const items=[{name:'Hard',level:'C1',text:'Hello'},{name:'Easy',level:'A1',text:'Hi'},{name:'Another',level:'C1',text:'Bye'}];
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 storage.setItem(studioPracticeKey('listening','one',items[1]),JSON.stringify({attempt:'draft'}));
 select.innerHTML=studioOptions(items,'listening','one',storage,escape);
 assert.deepEqual([...select.querySelectorAll('optgroup')].map(g=>g.label),['A1','C1']);
 assert.equal(select.value,'1');assert.match(select.selectedOptions[0].textContent,/Черновик/);assert.equal(select.selectedOptions[0].dataset.practiceStatus,'Черновик');
 assert.equal(localStudioStatus(storage,'listening','two',items[1]),'Не начато');
 storage.setItem(studioPracticeKey('listening','one',items[1]),'{bad');
 refreshStudioOption(select,items,'listening','one',storage);assert.match(select.selectedOptions[0].textContent,/Статус недоступен/);assert.equal(select.selectedOptions[0].dataset.practiceStatus,'Статус недоступен');
 assert.equal(select.value,'1');assert.equal(select.options.length,3);dom.window.close();
});

test('navigation skips unreadable and saved situations, preferring current level for drafts',()=>{
 const items=['B1','A2','B1','B1','B1','A2','B1'].map((level,i)=>({level,title:String(i)}));
 const status=new Map([[0,'Черновик'],[1,'Черновик'],[2,'Статус недоступен'],[3,'В журнале'],[4,'Не начато'],[5,'Не начато'],[6,'Черновик']]);
 assert.deepEqual(studioNavigation(items,0,status),{level:'B1',total:5,newCount:1,draftCount:2,savedCount:1,checkedCount:0,unknownCount:1,nextNew:4,nextDraft:6});
 status.set(4,'В журнале');assert.equal(studioNavigation(items,6,status).nextNew,null);
 assert.equal(studioNavigation(items,6,status).nextDraft,0);
 status.set(0,'В журнале');assert.equal(studioNavigation(items,6,status).nextDraft,1);
});

test('reading can resume a checked local exercise that is not yet logged',()=>{
 const items=[{level:'B1'},{level:'B1'},{level:'B2'},{level:'B1'}];
 const status=new Map([[0,'Не начато'],[1,'Проверено локально'],[2,'Черновик'],[3,'Статус недоступен']]);
 const nav=studioNavigation(items,0,status,{resumeChecked:true});
 assert.equal(nav.checkedCount,1);assert.equal(nav.nextDraft,1);assert.equal(nav.nextNew,null);
 assert.equal(studioNavigation(items,0,status).nextDraft,2);
});

test('reading vocabulary notes have account-scoped draft status and preserve old saved marks',()=>{
 const signature=JSON.stringify(read.questions.map(q=>[q[0],q[1]]));
 const base={signature,retell:'A summary',answers:[0,1],checked:true,lastSaved:JSON.stringify(['A summary',[0,1]])};
 assert.equal(studioPracticeStatus('reading',read,{...base,vocabularyNotes:''}),'В журнале');
 assert.equal(studioPracticeStatus('reading',read,{...base,vocabularyNotes:'new phrase'}),'Проверено локально');
 assert.equal(studioPracticeStatus('reading',read,{signature,vocabularyNotes:'new phrase'}),'Черновик');
 const marked={...base,vocabularyNotes:'new phrase',lastSaved:JSON.stringify(['A summary',[0,1],'new phrase'])};
 assert.equal(studioPracticeStatus('reading',read,marked),'В журнале');
 assert.equal(studioPracticeStatus('reading',read,{...marked,vocabularyNotes:'another phrase'}),'Проверено локально');
 assert.equal(studioPracticeStatus('reading',read,{...marked,signature:'old'}),'Черновик');
});

test('speaking notes are tied to the exact prompt, not the turn index, and preserve legacy saved marks',()=>{
 const role={title:'Conversation',turns:['First?','Second?']},raw={'Second?':'  A remembered answer.  ','old prompt':'Old','First?':'   '};
 const normalized=speakingTurnNotes(role,raw);
 assert.deepEqual(normalized,{'Second?':'  A remembered answer.  '});
 assert.equal(speakingWrittenEvidence(role,'',raw),'Question (scenario prompt): Second?\nMy remembered answer: A remembered answer.');
 assert.equal(speakingPracticeMark(role,'Old notes',10,{}),JSON.stringify(['Conversation','Old notes',10]));
 const savedMark=speakingPracticeMark(role,'',0,raw);
 assert.equal(studioPracticeStatus('speaking',role,{turnNotes:raw}),'Черновик');
 assert.equal(studioPracticeStatus('speaking',role,{turnNotes:raw,lastSaved:savedMark}),'В журнале');
 assert.equal(studioPracticeStatus('speaking',role,{turnNotes:{'Second?':'Changed'},lastSaved:savedMark}),'Черновик');
 assert.equal(speakingWrittenEvidence({...role,turns:['Second?','First?']},'',raw),speakingWrittenEvidence(role,'',raw));
 assert.equal(speakingTurnNotes(role,{'First?':'x'.repeat(1500)})['First?'].length,1000);
});
