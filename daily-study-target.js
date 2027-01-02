// Device-local, account-scoped intention. It never writes study evidence or XP.
export const dailyStudyModes = Object.freeze([
 Object.freeze({id:'auto',label:'По календарю',minutes:null,detail:'60 минут в будни, 180 в выходные; можно выбрать нагрузку на сегодня.'}),
 Object.freeze({id:'minimum',label:'Тяжёлый день · 10 мин',minutes:10,detail:'Вспомни несколько слов или ошибок. Это запасной минимум, не обычный план обучения.'}),
 Object.freeze({id:'workday',label:'Обычный рабочий день · 45 мин',minutes:45,detail:'Повторение, одна основная тема и небольшая самостоятельная практика.'}),
 Object.freeze({id:'free',label:'Свободный день · 120 мин',minutes:120,detail:'Раздели время на два блока: повторение и практика, затем речь или письмо с обратной связью.'})
]);
const modeById=id=>dailyStudyModes.find(mode=>mode.id===id);
export const dailyStudyTargetKey=uid=>'rpg-study-target-v1:'+uid;
export function studyDayKey(date){
 const y=date.getFullYear(),m=String(date.getMonth()+1).padStart(2,'0'),d=String(date.getDate()).padStart(2,'0');
 return y+'-'+m+'-'+d;
}
export function readDailyStudyTarget(uid,date,storage=()=>globalThis.localStorage){
 let mode=dailyStudyModes[0];
 if(uid)try{
  const raw=JSON.parse(storage().getItem(dailyStudyTargetKey(uid)));
  if(raw?.day===studyDayKey(date)&&modeById(raw.mode))mode=modeById(raw.mode);
 }catch{}
 return {...mode,minutes:mode.minutes??([0,6].includes(date.getDay())?180:60)};
}
export function saveDailyStudyTarget(uid,date,mode,storage=()=>globalThis.localStorage){
 if(!uid||!modeById(mode)||!Number.isFinite(date.getTime()))return false;
 try{
  const value=JSON.stringify({day:studyDayKey(date),mode}),s=storage();
  s.setItem(dailyStudyTargetKey(uid),value);
  return s.getItem(dailyStudyTargetKey(uid))===value;
 }catch{return false;}
}
