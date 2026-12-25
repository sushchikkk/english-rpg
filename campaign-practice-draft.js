// Preserve the existing draft key, and remember the latest acknowledged journal version.
// No XP or mastery change occurs here.
export function createCampaignPracticeDrafts({storage,getUser,saveRecord}){
 const states=new Map();let binding=null;
 const key=(uid,lesson)=>'english-rpg-draft:'+uid+':'+lesson.id;
 const savedKey=id=>id+':last-saved';
 function read(id){
  if(states.has(id))return states.get(id);
  let draft='',saved='',storageOK=true;
  try{draft=storage.getItem(id)||'';saved=storage.getItem(savedKey(id))||'';}catch{storageOK=false;}
  const state={draft,saved,busy:false,draftStorageOK:storageOK,savedStorageOK:storageOK,message:''};states.set(id,state);return state;
 }
 function persist(id,state,field){
  try{storage.setItem(field==='saved'?savedKey(id):id,state[field]);state[field+'StorageOK']=true;}
  catch{state[field+'StorageOK']=false;}
 }
 function refresh(state){
  const b=binding;if(!b||b.state!==state||!b.text.isConnected||getUser()?.id!==b.uid)return;
  const value=state.draft.trim(),same=!!value&&value===state.saved;
  b.count.textContent=(value.match(/\S+/g)||[]).length+' слов';
  b.button.disabled=state.busy||value.length<15||same;
  b.button.textContent=state.busy?'Сохраняю…':same?'✓ Эта версия в журнале':'Сохранить работу';
  b.status.textContent=state.busy?'Сохранение в учебный журнал…':state.message||(same?'Эта версия уже сохранена. Можно продолжить редактирование.':'');
  b.storageStatus.textContent=state.draftStorageOK&&state.savedStorageOK?'Черновик хранится для этого аккаунта в этом браузере.':'Локальное сохранение недоступно. Скопируй текст перед уходом.';
 }
 function mount(lesson,{text,count,button,status,storageStatus}){
  const uid=getUser()?.id;if(!uid){binding=null;return;}
  const id=key(uid,lesson),state=read(id),b={uid,state,text,count,button,status,storageStatus};binding=b;
  text.value=state.draft;
  const current=()=>binding===b&&text.isConnected&&getUser()?.id===uid;
  text.oninput=()=>{if(!current())return;state.draft=text.value;state.message='';persist(id,state,'draft');refresh(state);};
  button.onclick=async()=>{
   if(!current()||state.busy)return;const value=state.draft.trim();
   if(value.length<15||value===state.saved)return;
   state.busy=true;state.message='';refresh(state);
   const skill=lesson.skill.includes('Listening')?'listening':lesson.skill.includes('Speaking')?'speaking':lesson.skill.includes('Reading')?'reading':'grammar';
   // An account or lesson change does not erase the submitted version or a newer draft.
   // The detached status is owned by this request, not the next editor.
   const feedback={textContent:''};
   try{
    const ok=await saveRecord(skill,'Campaign practice · '+lesson.title,value,{kind:'campaign_practice',lesson_id:lesson.id,review:'pending',verified:false},feedback);
    if(ok){
     state.saved=value;persist(id,state,'saved');
     state.message=state.draft.trim()===value?'✓ Работа сохранена. Ожидает проверки преподавателем; XP не начислены.':'✓ Предыдущая версия сохранена. Новый черновик остался и ещё не отправлен.';
    }else state.message=(feedback.textContent||'Не удалось сохранить.')+' Черновик остался. Можно повторить.';
   }catch{state.message='Не удалось сохранить. Черновик остался. Можно повторить.';}
   finally{state.busy=false;refresh(state);}
  };
  refresh(state);
 }
 return {mount};
}
