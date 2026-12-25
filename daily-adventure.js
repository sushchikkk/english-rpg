export const planDurations = [5, 10, 15, 20, 30, 45, 60, 90, 120, 180];

export function prioritizeAdventure(missions){
 const priority=mission=>mission.action==='recall'?0:mission.action==='review'?1:mission.id==='vocabulary:due'?2:3;
 return [...missions].sort((a,b)=>priority(a)-priority(b));
}

const extraPractice = [
 {id:'listening-notes', title:'Аудирование по фрагментам', detail:'Первый проход — общий смысл. На втором запиши ключевые детали и сравни с текстом.', page:'listening', minutes:25},
 {id:'reading-evidence', title:'Чтение с доказательствами', detail:'Прочитай текст, ответь на вопросы и найди фразу, на которую опирается каждый ответ.', page:'reading', minutes:25},
 {id:'speaking-retell', title:'Устный пересказ', detail:'Запиши пересказ без текста, прослушай себя и попробуй снова, меняя формулировки.', page:'speaking', minutes:25},
 {id:'writing-draft', title:'Письменный квест', detail:'Напиши первый черновик. Отложи его и вернись к редактированию после другого задания.', page:'writing', minutes:25},
 {id:'grammar-mixed', title:'Смешанная практика', detail:'Возьми новый раунд без подсказок и разбери две ошибки по объяснениям.', page:'training', minutes:25},
 {id:'writing-edit', title:'Редактирование черновика', detail:'Сверь черновик с заданием и чек-листом, сохрани отдельную исправленную версию.', page:'writing', minutes:20},
 {id:'vocabulary-active', title:'Активная лексика', detail:'Возьми несколько слов из сегодняшних заданий и используй их в собственных фразах.', page:'vocabulary', minutes:15}
];

export function fillAdventure(missions, target) {
 const [first, ...rest] = missions;
 if (!first) return [];
 const plan = [];
 let remaining = target;
 let sinceBreak = 0;
 let breaks = 0;
 const activities = [first, ...rest, ...extraPractice.map(task => ({
  ...task, kind:task.page, icon:'◇', action:'page'
 }))];
 for (const activity of activities) {
  if (!remaining) break;
  if (sinceBreak >= 35 && remaining >= 10) {
   plan.push({id:'break:'+ ++breaks, title:'Перерыв', kind:'пауза', icon:'◷', minutes:5,
    detail:'Встань, отдохни от экрана и возвращайся к следующему шагу.'});
   remaining -= 5;
   sinceBreak = 0;
  }
  const minutes = Math.min(remaining, activity.minutes);
  plan.push({...activity, minutes, included:true});
  sinceBreak += minutes;
  remaining -= minutes;
 }
 return plan;
}

export function clockSeconds(timer, now = Date.now()) {
 return Math.min(timer.limit, Math.max(0, timer.endsAt
  ? Math.ceil((timer.endsAt - now) / 1000)
  : timer.left));
}

export function adventureMonthBounds(month) {
 if(!/^20\d\d-(0[1-9]|1[0-2])$/.test(month))return null;
 const [year,number]=month.split('-').map(Number);
 const next=new Date(Date.UTC(year,number,1)).toISOString().slice(0,10);
 return {start:month+'-01',end:next};
}
