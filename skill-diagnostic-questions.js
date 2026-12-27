// Separate question banks for focused practice, with original examples.
const rows={
 grammar:[
  ['Word order','A1','How often ___ the bus to work?','do you take',['you take','do you takes'],'В вопросе с How often перед подлежащим стоит do.','campaign-0-4'],
  ['Word order','A2','Where ___ the blue folder yesterday?','did Max put',['did Max puts','Max did put'],'Did ставится перед подлежащим, put остаётся в начальной форме.','campaign-7-2'],
  ['Word order','B1','I wonder when ___.','the next train leaves',['does the next train leave','leaves the next train'],'Во встроенном вопросе сначала подлежащее, затем глагол.','campaign-2-3'],
  ['Time and aspect','A1','Alice usually ___ at home, but today she is working in the office.','works',['is working','worked'],'Usually задаёт привычку, которую выражает Present Simple.','campaign-7-1'],
  ['Time and aspect','A2','We ___ the receipt last Tuesday.','lost',['have lost','lose'],'Законченный момент last Tuesday требует Past Simple.','campaign-1-3'],
  ['Time and aspect','B2','By the time the meeting began, the chair ___ the main documents.','had already read',['already reads','has already read'],'Чтение состоялось до другой точки в прошлом.','campaign-2-0'],
  ['Small words','A2','We waited for ___ hour.','an',['a','the'],'H в hour не произносится, поэтому an.','campaign-7-5'],
  ['Small words','A2','The package should arrive ___ Thursday morning.','on',['in','at'],'On употребляется с днём и конкретной частью этого дня.','campaign-7-8'],
  ['Small words','B1','There are ___ chairs left, so the three of us can sit down.','a few',['a little','much'],'Chairs — счётное существительное во множественном числе.','campaign-7-4'],
  ['Clauses and voice','B1','The new lock ___ yesterday.','was installed',['installed','has installed'],'Замок был установлен кем-то. Нужен Past Simple Passive.','campaign-2-2'],
  ['Clauses and voice','B2','My only brother, ___ lives abroad, is visiting this weekend.','who',['that','which'],'Для человека во вводном относительном придаточном употребляется who.','campaign-2-4'],
  ['Clauses and voice','B2','If we had left sooner, we ___ the opening.','would have seen',['would see','will have seen'],'Условие и результат относятся к нереальному прошлому.','campaign-2-1']
 ],
 vocabulary:[
  ['Everyday meaning','A1','Please ___ the door. It’s cold outside.','close',['wear','draw'],'Close здесь означает «закрыть».','campaign-0-5'],
  ['Everyday meaning','A2','If the bus is ___, it will arrive later than planned.','delayed',['empty','direct'],'Delayed означает «задержан».','campaign-7-8'],
  ['Everyday meaning','B1','The jacket is too small. Can I ___ it for a larger one?','exchange',['explain','include'],'Exchange for описывает обмен одного предмета на другой.','campaign-1-6'],
  ['Collocations','A2','Can you ___ me a favour and water my plants?','do',['make','take'],'Устойчивое сочетание: do someone a favour.','campaign-1-6'],
  ['Collocations','B1','Please ___ an eye on the soup while I answer the phone.','keep',['hold','take'],'Keep an eye on означает «присмотреть за».','campaign-2-6'],
  ['Collocations','B2','The new operating rules will ___ effect gradually as each system comes back online.','take',['make','reach'],'Take effect — начать действовать или давать результат.','campaign-2-6'],
  ['Phrasal verbs','A2','The music is too loud. Can you ___ it down?','turn',['look','put'],'Turn down здесь означает «сделать тише».','campaign-1-6'],
  ['Phrasal verbs','B1','I ___ an old classmate at the market. Neither of us planned it.','ran into',['looked after','took over'],'Run into someone означает «встретить случайно».','campaign-2-6'],
  ['Phrasal verbs','B2','We need to ___ the cost of the new service before approving it.','work out',['give away','come by'],'Work out the cost означает «рассчитать стоимость».','campaign-2-6'],
  ['Meaning and register','B1','Which wording fits a neutral message to a customer?','Please let us know if the parcel has arrived.',['So, did your stuff show up or what?','Tell us now whether it’s there.'],'Please let us know передаёт нейтральную вежливую просьбу.','campaign-3-7'],
  ['Meaning and register','B2','The supplier was ___ to promise a date before checking stock.','reluctant',['eligible','identical'],'Reluctant — неохотно готовый что-то делать.','campaign-3-3'],
  ['Meaning and register','C1','A reviewer called the conclusion ___ because the trial used only one site.','tentative',['inevitable','redundant'],'Tentative — предварительный и недостаточно подтверждённый.','campaign-4-3']
 ]
};
export const skillDiagnosticQuestions=Object.fromEntries(Object.entries(rows).map(([skill,items])=>[
 skill,items.map(([topic,band,prompt,answer,distractors,why,lesson],i)=>({
  id:skill+'-diagnostic-'+(i+1),skill,topic,band,prompt,options:[answer,...distractors],why,lesson
 }))
]));
