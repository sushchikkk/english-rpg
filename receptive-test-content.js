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
 ,
 'reading-b1':[
  passage('b1-reading-tool-library','B1','A useful loan',
   'Marta wanted to put up some shelves, but she did not want to buy a drill for a single afternoon. A friend told her about the neighbourhood tool library. She registered online and reserved a drill for Friday. When she arrived, she learned that a short safety demonstration was required before her first loan. The next demonstration was on Saturday morning, so the volunteer offered to keep her reservation until then. Marta changed her plans and painted the shelves on Friday instead. The drill was ready when she returned the following day. She paid a small membership fee, but there was no extra charge for borrowing the drill. She decided to return it early because another member had booked it for Monday.',
   [
    ['Why did Marta reserve the drill?','She needed it for a short job.',['Her friend wanted to borrow it.','She wanted to sell her old drill.'],'Она не хотела покупать инструмент ради одной небольшой работы.'],
    ['Why could she not take the drill on Friday?','She had not attended the safety demonstration.',['Her membership had expired.','The drill was broken.'],'Перед первым займом нужно было пройти инструктаж.'],
    ['How did Marta use Friday?','She painted the shelves.',['She attended the demonstration.','She returned the drill.'],'Она изменила порядок работы и покрасила полки.'],
    ['Why did she return it early?','Someone else had reserved it.',['There was an extra fee for Monday.','She decided to buy a new one.'],'Другой участник забронировал инструмент на понедельник.']
   ]),
  passage('b1-reading-market-plan','B1','The market on Sunday',
   'The town market committee planned to hold a small outdoor food market on Sunday. In previous years, the event had been free for visitors, but the organisers were considering a small entrance fee to pay for extra rubbish bins and cleaning. They asked stallholders what they thought. Some worried that fewer customers would come, especially families with children. Others said that a cleaner market would make people more likely to stay. In the end, the committee decided to keep entry free and ask stallholders to pay five more euros for their space. It was not a permanent decision. The organisers would compare the visitor numbers and cleaning costs with last year’s figures before making a decision about the following event.',
   [
    ['Why was an entrance fee considered?','To cover the cost of cleaning and bins.',['To pay customers for coming.','To buy food for the stallholders.'],'Идея сбора возникла из-за дополнительных затрат на чистоту.'],
    ['What did some stallholders worry about?','The fee might discourage visitors.',['The market would start too early.','They would need to sell more kinds of food.'],'Некоторые опасались, что из-за платы придёт меньше людей.'],
    ['What did the committee actually decide?','Stallholders would pay a little more, and visitors would enter free.',['Every visitor would pay five euros.','The market would be cancelled.'],'Вход оставили бесплатным, а плату за место увеличили на пять евро.'],
    ['What will happen before the next decision?','The committee will compare costs and visitor numbers.',['The committee will end the market permanently.','The stallholders will choose all the new prices.'],'Решение временное; сначала сравнят посещаемость и расходы.']
   ])
 ],
 'listening-b1':[
  passage('b1-listening-bicycle-service','B1','The bicycle repair message',
   'Hello, this is a message from the repair shop about your bicycle. We have checked the brakes, and the back one needs a new part. We expected the part this afternoon, but the delivery has been delayed until tomorrow morning. That means your bicycle will not be ready before lunchtime tomorrow. If you need transport in the morning, we can lend you a spare bicycle at no extra cost. Please let us know by five today if you want to use it. The original price we agreed includes the new part, so there is no change to the bill. We will call again as soon as the repair is finished.',
   [
    ['What caused the delay?','A necessary part has not arrived.',['The shop cannot find the bicycle.','The customer did not pay.'],'Задерживается доставка детали для заднего тормоза.'],
    ['When is the repair expected to be ready at the earliest?','Around lunchtime tomorrow.',['This afternoon.','Before the shop opens tomorrow.'],'Раньше завтрашнего обеда ремонт готов не будет.'],
    ['What is the customer offered?','A spare bicycle free of extra charge.',['A discount on a new bicycle.','A taxi to the repair shop.'],'Мастерская предлагает временный велосипед без дополнительной платы.'],
    ['What has happened to the agreed price?','It has stayed the same.',['It has increased.','It has not yet been calculated.'],'Новая деталь уже включена в согласованную стоимость.']
   ]),
  passage('b1-listening-volunteer-day','B1','Preparing for a volunteer day',
   'Thanks for joining us for the river clean-up this weekend. We originally planned to meet at the north bridge, but the path there is closed, so please meet outside the sports centre at nine. We will work in small groups until about twelve, with a short break in the middle. Gloves and bags are provided. You should bring drinking water and shoes that are suitable for muddy paths. If the weather becomes too bad, we will move the activity indoors and sort donated equipment instead. Please check the group message on Saturday morning before you leave, because we will make the final decision at eight.',
   [
    ['Where should volunteers meet?','Outside the sports centre.',['At the north bridge.','At the indoor equipment store.'],'Место встречи изменилось из-за закрытой дорожки.'],
    ['What should volunteers bring themselves?','Water and suitable shoes.',['Gloves and bags.','Cleaning equipment and boxes.'],'Перчатки и мешки выдадут, но воду и обувь нужно взять.'],
    ['What is the plan if the weather is very bad?','Sort donated equipment indoors.',['Continue by the river all day.','Meet at the bridge instead.'],'Запасной вариант — работать в помещении с пожертвованным оборудованием.'],
    ['Why should volunteers check the message before leaving?','The final plan will be decided that morning.',['They need to pay a membership fee.','They will receive instructions to cancel their registration.'],'Организаторы примут окончательное решение в восемь утра.']
   ])
 ]
};
