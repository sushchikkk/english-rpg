// Original passages written for the Exam Center.
const passage=(id,band,title,text,questions)=>({
 id,band,title,text,questions:questions.map(([prompt,answer,distractors,why])=>({prompt,options:[answer,...distractors],why}))
});

export const receptivePassages={
 reading:[
  passage('plant-swap','A2','The Saturday plant swap',
   'The plant swap in Mill Lane usually takes place in the community garden. This Saturday, heavy rain is expected, so the organisers are moving it to the library hall. It will start at eleven as planned. Bring up to three healthy plants in pots with their names on the labels. If you have no plants to bring, you can still come and choose one after noon. Please use the library’s side entrance because the main doors will be busy with a children’s event.',
   [
    ['Where is the swap this Saturday?','In the library hall',['In the community garden','In the school hall'],'Из-за дождя обмен перенесли в зал библиотеки.'],
    ['What stays the same?','The start time',['The venue','The entrance'],'Время сохранилось: at eleven as planned.'],
    ['What can a visitor without plants do?','Choose a plant after noon',['Take three plants before noon','Borrow a plant from the library'],'Посетители без растений могут выбрать одно после полудня.'],
    ['Why use the side entrance?','A children’s event will make the main doors busy.',['The front doors are being repaired.','The side entrance leads to the garden.'],'Объявление объясняет просьбу детским мероприятием.']
   ]),
  passage('first-measure','B2','What the first survey missed',
   'When the neighbourhood workshop extended its opening hours, staff reported an increase in the number of visits. The committee initially took this as evidence that the change had brought in new users. But a researcher noticed that the visitor counter recorded each entry, even when the same person returned after lunch. Interviews suggested that several regulars were now coming twice in one day to finish longer projects. The increase was real, but its meaning was less clear than the committee had assumed. For the next month, the researcher proposed asking visitors whether it was their first visit and also counting how often people were turned away. Fewer refusals could show a benefit even if the group of users did not change.',
   [
    ['What did the committee initially infer?','More people had started using the workshop.',['Regulars were leaving earlier.','The counter had stopped working.'],'Комитет принял рост числа посещений за приток новых посетителей.'],
    ['What made the initial inference uncertain?','The counter could count the same person more than once.',['The workshop used paper tickets.','The committee interviewed every visitor.'],'Счётчик фиксировал входы, в том числе повторные.'],
    ['Why count people who were turned away?','It may reveal easier access even with the same users.',['It proves the counter is accurate.','It reveals how long each project takes.'],'Меньше отказов — возможный отдельный эффект продлённых часов.'],
    ['What is the passage mainly about?','A statistic may be accurate while its interpretation is uncertain.',['Interviews always contradict statistics.','Extending opening hours always increases new demand.'],'Автор отделяет наблюдаемое изменение от вывода о его причине или смысле.']
   ])
 ],
 listening:[
  passage('evening-class','A2','A message about an evening class',
   'Hi, Tom. This is a message about tonight’s cooking class. The usual classroom is being painted, so we’re meeting in room four, next to the garden. Please arrive at half past six. That’s ten minutes earlier than usual. The teacher will provide the ingredients, but we need to bring a container to take our food home. You can borrow one from reception if you forget. If you’re running late, call me before the class begins.',
   [
    ['Which room will the class use?','Room four',['Room six','The usual room'],'В сообщении прямо называют room four.'],
    ['What time should Tom arrive?','Half past six',['Twenty to seven','Six o’clock'],'Half past six означает 6:30.'],
    ['What should Tom bring?','A container',['The ingredients','A paintbrush'],'Продукты предоставит преподаватель. Контейнер нужно принести.'],
    ['What should Tom do if he will be late?','Call before the class starts.',['Go directly to reception after class.','Wait in the garden.'],'Говорящий просит позвонить до начала занятия.']
   ]),
  passage('repair-week','B2','The repair clinic trial',
   'I don’t think we should judge the repair clinic by how many things were fixed on the day. Several volunteers spent the morning showing people how to spot small faults, and some visitors decided to finish their repairs at home. That won’t appear in our totals. What we do know is that the afternoon queue was much longer than expected, which meant we turned people away. My suggestion is to offer smaller booked sessions next month and keep a few places free for people who turn up on the day. We could then contact participants a week later and ask which repairs they completed and whether they would try another one themselves.',
   [
    ['Why might the repair total miss some successes?','Some visitors finished repairs later at home.',['Volunteers repaired the wrong objects.','The clinic was closed in the morning.'],'Количество готовых ремонтов в день мероприятия не отражает работу, законченную дома.'],
    ['What problem occurred in the afternoon?','Some people were turned away.',['Participants had to repair the queue barrier.','There were no volunteers in the afternoon.'],'Из-за длинной очереди некоторых посетителей не приняли.'],
    ['What does the speaker propose for next month?','Booked groups plus a few places for walk-ins.',['Bookings only, with no exceptions.','One large unbooked session.'],'Предложены небольшие группы по записи и несколько свободных мест.'],
    ['Why follow up a week later?','To check completion and confidence about future repairs.',['To collect payment for the materials.','To find out which volunteers arrived first.'],'Вопросы касаются результата ремонта и готовности попробовать ещё раз.']
   ])
 ]
};
