// Original controlled prompts. Campaign IDs link practice to the existing lesson.
const rows = [
 ['aux-base', 'campaign-1-0', 'A1', 'DO / DOES + V1',
  'The printer works on Mondays. → Сделай общий вопрос.',
  'Does the printer work on Mondays?', 'Does стоит перед подлежащим, а works возвращается к форме work.'],
 ['past-base', 'campaign-1-1', 'A2', 'DID + V1',
  'I found the receipt under the desk. → Задай вопрос о месте, начиная с Where.',
  'Where did I find the receipt?', 'Did обозначает прошлое. После подлежащего нужна форма find.'],
 ['progressive', 'campaign-1-0', 'A1', 'BE + V-ing',
  'The neighbours are painting the fence. → Сделай общий вопрос.',
  'Are the neighbours painting the fence?', 'Перенеси are перед подлежащим и оставь painting.'],
 ['perfect', 'campaign-1-3', 'A2', 'HAVE / HAS + V3',
  'The manager has sent the new timetable. → Сделай отрицание.',
  'The manager has not sent the new timetable.', 'Not ставится после has. Sent остаётся третьей формой send.'],
 ['perfect-progressive', 'campaign-2-0', 'B1', 'HAVE BEEN + V-ing',
  'They have been waiting since noon. → Сделай общий вопрос.',
  'Have they been waiting since noon?', 'Перед подлежащим ставится первое вспомогательное have, а been waiting остаётся вместе.'],
 ['passive', 'campaign-2-2', 'B1', 'BE + V3',
  'The team checks the tickets at the door. → Начни с The tickets и убери исполнителя.',
  'The tickets are checked at the door.', 'Tickets — множественное число. Для Present Simple Passive нужны are и V3 checked.'],
 ['perfect-passive', 'campaign-2-2', 'B1', 'HAVE BEEN + V3',
  'Someone has repaired the lift. → Начни с The lift и убери исполнителя.',
  'The lift has been repaired.', 'Present Perfect Passive: has been и V3 repaired. Подлежащее the lift в единственном числе.'],
 ['future-base', 'campaign-1-2', 'A2', 'WILL + V1',
  'Mira will collect the keys after work. → Сделай отрицание.',
  'Mira will not collect the keys after work.', 'Will not или won’t, затем V1 collect.'],
 ['start-ing', 'campaign-1-8', 'A2', 'START + V-ing',
  'I started to label the boxes. → После started используй форму на -ing.',
  'I started labelling the boxes.', 'После start допустимы обе конструкции. Labelling — британское, labeling — американское написание.',
  ['I started labeling the boxes.']],
 ['start-infinitive', 'campaign-1-8', 'A2', 'START + to + V1',
  'Lena started sorting the files. → После started используй to + V1.',
  'Lena started to sort the files.', 'После start можно использовать to sort. Прошедшее время выражено формой started.']
];

export const architectureExercises = rows.map(([id, lessonId, level, topic, prompt, answer, explanation, alternatives=[]])=>({
 id:'architecture-'+id, lessonId, level, topic, prompt, answer, explanation, alternatives, version:1,
 type:'controlled-transformation', skill:'grammar', source:'original'
}));

// Explicit links from known campaign prompts to the construction they exercise.
const errorFocus = {
 'Listen! Someone ___ at the door.':'progressive',
 'Does he ___ English?':'aux-base',
 'Did you ___ the bus?':'past-base',
 'The phone is ringing. I ___ answer it.':'future-base',
 "I'm tired because I ___ all day.":'perfect-progressive',
 'The bridge ___ in 1990.':'passive'
};

export function architectureFocus(lessonId,prompt){
 return architectureExercises.find(item=>item.lessonId===lessonId&&item.id==='architecture-'+errorFocus[prompt]);
}
