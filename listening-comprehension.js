// Original, local-only comprehension practice. Browser speech is synthetic.
// Each item checks a specific interpretation; no proficiency, XP or cloud writes.
const scenario=(id,level,title,script,questions)=>({id,level,title,script,questions:questions.map(([question,options,correct,why])=>({question,options,correct,why}))});
export const listeningComprehension=[
 scenario('borrowed-bike','A1–A2','A borrowed bicycle',
  "Hi, it's Rosa. I've left the bicycle outside the library, not outside the supermarket. The front light doesn't work, so please bring your own if you're coming after sunset. I need the bike back on Sunday morning. If I'm out, leave it with my neighbour, Paul. He lives at number twenty-six.",
  [
   ['Where is the bicycle?',['Outside the supermarket','Outside the library','At Paul’s house'],1,'Роза исправляет место: not outside the supermarket, а outside the library.'],
   ['What should you bring after sunset?',['A lock','A helmet','A light'],2,'Передний фонарь не работает.'],
   ['When does Rosa need it back?',['Sunday morning','Saturday evening','Monday afternoon'],0,'Она прямо называет Sunday morning.'],
   ['What should you do if Rosa is out?',['Wait outside','Leave it with Paul','Bring it to the supermarket'],1,'Paul — сосед, которому можно передать велосипед.']
  ]),
 scenario('market-order','A2–B1','A change at the market',
  "I went to collect our fruit order this morning, but the woman at the stall said the pears hadn't arrived yet. She could offer us apples instead, but we already had some at home. In the end, I took the oranges and asked her to keep the pears until tomorrow. She said she'd call before lunch, so there's no point going back until we've heard from her.",
  [
   ['What was unavailable?',['Oranges','Apples','Pears'],2,'Pears hadn’t arrived yet — груши ещё не привезли.'],
   ['Why did the speaker turn down the apples?',['There were already apples at home','They were too expensive','The stall had run out'],0,'The speaker says we already had some at home.'],
   ['What did the speaker actually collect?',['Pears','Oranges','Nothing'],1,'In the end I took the oranges.'],
   ['What should happen before returning?',['The speaker must pay','The market must close','The seller should call'],2,'Until we’ve heard from her: сначала дождаться звонка.']
  ]),
 scenario('record-collection','B1','A record collection',
  "I wasn't expecting to buy anything when I went to the record fair. I was there to help my friend carry some boxes. But one of the sellers had a collection of albums by musicians I'd never heard of, and instead of recommending the most expensive one, he played me two tracks from a cheap record. I ended up taking that record home. My friend bought nothing, although we'd originally gone for her.",
  [
   ['Why did the speaker originally attend?',['To help a friend','To sell an album','To hear a favourite band'],0,'Первоначальная цель — помочь подруге с коробками, а не покупка.'],
   ['What surprised the speaker about the seller?',['He refused to play music','He recommended an inexpensive record','He knew the speaker’s favourite band'],1,'Он не пытался продать самый дорогой альбом.'],
   ['Who actually bought something?',['Both friends','Neither friend','The speaker only'],2,'My friend bought nothing; the speaker took the record home.'],
   ['What is the main idea?',['An unplanned visit led to an unexpected discovery','The fair was too expensive','The friends could not find the fair'],0,'Unexpected discovery, rather than the original plan, drives the story.']
  ]),
 scenario('repair-shift','B1–B2','The workshop rota',
  "We had promised to finish repairing the donated chairs by Friday, but two of our volunteers became ill. I suggested cancelling the Saturday event, whereas Mira proposed opening only the smaller room. That meant we could finish ten chairs rather than twenty and leave the rest for next week. No one was thrilled about reducing the number of seats, but we agreed it was better than asking our remaining volunteers to work through the night.",
  [
   ['Why did the original plan become difficult?',['Two volunteers became ill','The chairs were stolen','The room was unavailable'],0,'Двое волонтёров заболели.'],
   ['What did Mira suggest?',['Keeping both rooms open','Opening only the smaller room','Moving the event to Sunday'],1,'Whereas противопоставляет два предложения: Mira предложила открыть только маленькую комнату.'],
   ['How many chairs were they aiming to finish?',['Twenty','None','Ten'],2,'Ten rather than twenty.'],
   ['Why did the group accept the compromise?',['They considered it ideal','They wanted to avoid overworking the volunteers','They had no chairs left'],1,'Оставшиеся волонтёры не должны работать всю ночь.']
  ]),
 scenario('delivery-window','B2','A more convenient delivery',
  "The company advertised its new delivery system as more convenient because customers would no longer have to choose a particular time. What the announcement failed to mention was that someone would still need to be at home during a much wider window. For people working from home, that might not be a problem. For those who work shifts, however, the loss of a fixed time could make the service considerably less convenient. The improvement, in other words, depends on whose situation we are considering.",
  [
   ['What was the advertised advantage?',['Lower prices','No need to choose a precise delivery time','Free weekend deliveries'],1,'The advertised advantage: не надо выбирать определённое время.'],
   ['What remained necessary?',['Collecting the parcel in person','Paying a new fee','Being at home during a wider window'],2,'Someone would still need to be at home, причём дольше.'],
   ['Who might find the change inconvenient?',['People working shifts','People working from home','The delivery driver only'],0,'Говорящий противопоставляет shift workers тем, кто работает дома.'],
   ['What is the speaker’s conclusion?',['The change is good for everyone','The change is equally bad for everyone','Convenience depends on the customer’s circumstances'],2,'Это не универсальная оценка: зависит от обстоятельств.']
  ]),
 scenario('gallery-report','C1','A misleading success',
  "The gallery's director welcomed the survey as proof that the new exhibition had appealed to a wider audience. The results were indeed encouraging: visitors described the displays as accessible and the explanations as unusually clear. Yet the survey had been sent exclusively to people who had purchased annual passes. Its findings tell us something about the experience of people already committed to the gallery, but very little about whether the exhibition succeeded in attracting those who normally stayed away. A broader conclusion would require rather different evidence.",
  [
   ['What did the director infer?',['The exhibition reached a wider audience','The annual passes were too cheap','The displays were difficult to understand'],0,'Director welcomed the survey as proof of wider appeal — это именно его вывод.'],
   ['Who actually received the survey?',['All local residents','People who bought annual passes','Only first-time visitors'],1,'Exclusively to people who purchased annual passes.'],
   ['What limitation does the speaker identify?',['The wording of the questionnaire was incomprehensible','The survey had no positive answers','It does not establish whether outsiders were attracted'],2,'Данные относятся к уже вовлечённым посетителям.'],
   ['What is the speaker’s attitude towards the results?',['They are useless','They are useful within a narrower scope','They establish the director’s claim beyond doubt'],1,'Они информативны, но не доказывают расширение аудитории.']
 ]),
 scenario('front-desk','A0–A1','At the front desk',
  "Good morning. Welcome to Oak House. Breakfast is in the small room on the left. It starts at seven. Your room is number twelve, on the second floor. Here is your key. The lift is next to the stairs.",
  [
   ['Where is breakfast?',['In the room on the left','In room twelve','Next to the lift'],0,'Breakfast is in the small room on the left — завтрак в комнате слева.'],
   ['When does breakfast start?',['At twelve','At seven','At two'],1,'It starts at seven: семь часов.'],
   ['What is the room number?',['Two','Seven','Twelve'],2,'Your room is number twelve — номер комнаты двенадцать.'],
   ['Where is the lift?',['Next to the stairs','Outside the building','In the breakfast room'],0,'The lift is next to the stairs — лифт рядом с лестницей.']
  ]),
 scenario('late-train','A2','A station announcement',
  "Attention, passengers travelling to Westbridge. The six fifteen service will now leave from platform four, not platform two. It is running ten minutes late. Passengers for the airport should remain on platform two, as their train is on time. If you have a ticket to Westbridge, you do not need to buy another one.",
  [
   ['Which train changes platform?',['The airport service','The Westbridge service','Both services'],1,'Westbridge — направление поезда, для которого объявили смену платформы.'],
   ['Where should Westbridge passengers go?',['Platform four','Platform two','The ticket office'],0,'Platform four, not platform two.'],
   ['When is the delayed train expected to leave?',['Six fifteen','Six ten','Six twenty-five'],2,'Six fifteen плюс десять минут задержки — 6:25.'],
   ['What should a Westbridge ticket holder do?',['Buy a new ticket','Keep the existing ticket','Wait for the airport train'],1,'You do not need to buy another one: прежний билет действует.']
  ]),
 scenario('shift-swap','B1','A change of shift',
  "Hi, this is Nia from the café. I know you're covering the closing shift on Thursday, but I'm trying to arrange a swap. I can finish at ten on Thursday if you could start at eight on Friday instead. Don't change anything in the rota yet, though. Sam has to approve the swap first. If he can't, we'll both keep our original shifts. Could you let me know by tomorrow lunchtime?",
  [
   ['What does Nia want to arrange?',['An extra paid holiday','A change of workplace','A swap of shifts'],2,'Arrange a swap — договориться об обмене сменами.'],
   ['When would Nia finish under the proposed arrangement?',['Thursday at ten','Friday at eight','Friday at ten'],0,'I can finish at ten on Thursday.'],
   ['What must happen before the rota changes?',['The café must close','Sam must approve the swap','Both workers must arrive early'],1,'Sam has to approve the swap first.'],
   ['What should the listener do by tomorrow lunchtime?',['Change the rota','Find a different employer','Tell Nia whether the proposed swap works'],2,'Could you let me know by tomorrow lunchtime? Ниа просит ответить, а не самостоятельно менять расписание.']
  ]),
 scenario('repair-estimate','B1–B2','The repair estimate',
  "When you brought the headphones in, we suspected the charging socket was broken. After testing them, we found the socket is fine; the battery is the problem. A replacement battery costs thirty-five euros including labour, but we would have to order it. You can try cleaning the contacts at home, although that won't fix a worn-out battery. We won't order anything without your approval. If you'd rather not proceed, the diagnostic check is free this week.",
  [
   ['What did the repair shop initially suspect?',['A broken charging socket','A worn-out battery','Dirty contacts'],0,'Initially suspected — изначально предполагали, что проблема в разъёме.'],
   ['What did the test reveal?',['Both components are broken','The charging socket is fine but the battery is faulty','The headphones cannot be repaired'],1,'After testing: socket is fine; battery is the problem.'],
   ['What does the thirty-five-euro estimate include?',['The diagnostic check only','A new pair of headphones','The battery and labour'],2,'Including labour — в цену входит работа.'],
   ['What will the shop do without approval?',['Not order the battery','Automatically replace it','Charge the full repair cost'],0,'We won’t order anything without your approval — сначала требуется согласие.']
  ]),
 scenario('community-podcast','C1','A change in the figures',
  "A local radio report described the community centre's weekend clubs as considerably more popular this year. Apparently, registrations rose by forty percent. That figure is accurate, but it doesn't quite mean what the report implies. Last year, members could register once for the whole season; this year they have to register for each session separately. The centre hasn't counted unique participants under the new system yet. It is perfectly plausible that more people are taking part, but we cannot establish that from the registration figures alone. What we can say is that the centre is processing substantially more registrations.",
  [
   ['Why does the speaker question the radio report?',['It wrongly identified the community centre','It used a correct figure to support an unproven conclusion','It made up the forty percent rise'],1,'Цифра верна, но вывод о числе участников не следует из неё автоматически.'],
   ['What changed this year?',['The number of clubs was halved','Members stopped registering','Participants register for individual sessions'],2,'Each session separately, вместо одной регистрации на весь сезон.'],
   ['What would be needed to assess participation more directly?',['A count of unique participants','The number of registration forms printed','The number of radio reports'],0,'Центр ещё не посчитал отдельных участников, не повторные регистрации.'],
   ['What conclusion is supported by the evidence?',['Fewer people certainly attend','The centre handles more registrations','The clubs are definitely more popular'],1,'Последнее предложение ограничивает вывод числом обработанных регистраций.']
  ]),
 scenario('museum-panel','C2+','A disputed restoration',
  "The museum's restoration proposal has been criticised on the grounds that it would erase the work's history. I have some sympathy with that objection, but it risks conflating two rather different things: alterations genuinely made during the artist's lifetime and damage subsequently caused by poor storage. Neither category, incidentally, tells us on its own whether an intervention is justified. Even a later repair may carry historical significance if it shaped how the public came to understand the object. My concern is therefore not with restoration as such, but with the assumption that returning the work to an apparently original condition is a neutral act. It is itself an interpretation. A defensible proposal would establish which layers carry significance and make any irreversible decisions explicit, rather than present the result as a simple recovery of the past.",
  [
   ['Which position best describes the speaker?',['All restoration destroys history','The original state should always take priority','Restoration may be justified, but its interpretative choices must be acknowledged'],2,'My concern is not with restoration as such: автор не отвергает реставрацию, а критикует представление о ней как нейтральной.'],
   ['What distinction does the speaker initially make?',['Lifetime alterations versus subsequent storage damage','Public museums versus private collectors','Reversible repairs versus digital reproductions'],0,'Two rather different things: изменения при жизни художника и позднейшие повреждения.'],
   ['Why might a later repair still matter?',['It necessarily increases the object’s market value','It may shape the public understanding of the object','It proves the artist approved it'],1,'Later repair may carry historical significance if it shaped public understanding.'],
   ['What should a defensible proposal do?',['Remove every later layer automatically','Avoid mentioning irreversible decisions','Identify significant layers and disclose irreversible choices'],2,'Последнее предложение прямо формулирует критерий: establish which layers carry significance and make irreversible decisions explicit.']
  ]),
 scenario('appointment-change','A2–B1','A changed appointment',
  "Hello, this is a message about your appointment. It was booked for Tuesday the sixteenth at quarter past ten. We now need to move it to Thursday the eighteenth, at ten to eleven. You don't need to make a new booking, but please reply before Tuesday evening to confirm the new time. Bring the same documents as before. If you cannot come on Thursday, tell us when you are available; don't simply arrive on Tuesday.",
  [
   ['When was the original appointment?',['Tuesday the sixteenth at 10:15','Thursday the eighteenth at 11:10','Tuesday the sixteenth at 10:50'],0,'Quarter past ten — 10:15; Tuesday the sixteenth относится к старой записи.'],
   ['What is the new appointment time?',['Thursday at 11:10','Thursday at 10:50','Tuesday at 10:50'],1,'Ten to eleven = за десять минут до одиннадцати, то есть 10:50.'],
   ['What should the listener do before Tuesday evening?',['Book a completely new appointment','Collect a new set of documents','Reply to confirm the new appointment'],2,'Reply before Tuesday evening to confirm — ответить для подтверждения, а не создавать новую запись.'],
   ['What should you do if Thursday is impossible?',['Tell the office when you are available','Arrive on Tuesday as planned','Wait without replying'],0,'If you cannot come on Thursday, tell us when you are available.']
  ]),
 scenario('ticket-choice-voice','B1','A ticket with a catch',
  "I've found two possible routes for our fictional day trip. The direct train costs eighteen euros each way. The cheaper ticket is twelve euros for the return journey, but it's only valid on the bus and we would have to change at the library. It leaves twenty minutes earlier than the train and arrives forty minutes later. I know you want to get home quickly, so I would rather take the bus there and the train back, provided that we can buy a single bus ticket at the station. I haven't checked that yet.",
  [
   ['What is the quoted price of a return journey by direct train?',['Eighteen euros','Twelve euros','Thirty-six euros'],2,'Each way — в одну сторону: 18 × 2 = 36 евро за туда-обратно.'],
   ['What does the twelve-euro ticket cover?',['The return bus journey','A return journey on the direct train','A single bus ticket'],0,'Twelve euros for the return journey, only valid on the bus.'],
   ['Which route does the speaker prefer?',['Train both ways','Bus there, train back','Bus both ways'],1,'I would rather take the bus there and the train back.'],
   ['What is still uncertain?',['Whether the bus needs a transfer','Whether the direct train exists','Whether a single bus ticket can be bought at the station'],2,'Provided that — при условии, что. I haven’t checked that yet означает, что покупка билета не подтверждена.']
  ]),
 scenario('quiet-recommendation','B1–B2','A recommendation between the lines',
  "A colleague asked whether I'd recommend the language course I took last month. I enjoyed the conversations, and the teacher never made us feel embarrassed about mistakes. The problem was that everyone in the group worked at a different level, so we spent much of the lesson waiting for each other. I wouldn't say it was a waste of money. Still, if my colleague mainly wants to work on grammar, I'd suggest trying a smaller group first. For someone who is afraid of speaking, the course might be exactly what they need.",
  [
   ['What did the speaker appreciate?',['The teacher made mistakes feel safe','Every learner had the same level','Lessons focused entirely on grammar'],0,'Never made us feel embarrassed about mistakes — преподаватель создавал комфортную атмосферу.'],
   ['What made the lessons inefficient for the speaker?',['The course was cancelled','The group contained different levels','The teacher gave no speaking practice'],1,'Different levels meant learners waited for one another.'],
   ['Why does the speaker recommend a smaller group to the colleague?',['The original course was definitely a waste of money','Smaller groups are always cheaper','The colleague mainly wants grammar practice'],2,'Условие if my colleague mainly wants to work on grammar определяет рекомендацию.'],
   ['What is the speaker implying about the original course?',['It can be useful depending on the learner’s needs','Nobody should take it','It guarantees fluent speech'],0,'Still и might выражают взвешенную оценку, а не безусловную рекомендацию.']
  ]),
 scenario('exchange-jacket','A2','An exchange at the clothes shop',
  "You can exchange the jacket for a different size within thirty days, as long as you have the receipt and the jacket has not been worn. We have a large in the same colour, but it is at our other branch. I can ask them to send it here by Friday. If you would rather have your money back, you will need to bring the card you paid with.",
  [
   ['How long is the exchange period?',['Fourteen days','Thirty days','Until Friday'],1,'Within thirty days означает в течение тридцати дней. Friday относится к доставке вещи из другого филиала.'],
   ['What must the customer have for an exchange?',['The receipt and an unworn jacket','A new bank card','A printed online advertisement'],0,'As long as вводит условия: чек и куртку не носили.'],
   ['Where is the large jacket now?',['At the same shop','With the customer','At another branch'],2,'At our other branch — в другом филиале.'],
   ['What is needed for a refund?',['A larger jacket','The original payment card','A different receipt'],1,'The card you paid with — именно карта, которой оплачивали покупку.']
  ]),
 scenario('viewing-voice-message','B1','A flat viewing voice message',
  "Hello, this is Daniel from Lake Street Properties. There's been a change to tomorrow's viewing. We can still show you the flat, but the current tenant won't be leaving until half past five, so the appointment has been moved back by forty-five minutes, from five to quarter to six. Please wait outside the main entrance rather than ringing the bell. I'll meet you there. The advertised rent includes water, but electricity is billed separately. If the new time doesn't suit you, reply before noon tomorrow and we'll try to arrange another one.",
  [
   ['When is the new viewing time?',['5:15 p.m.','5:30 p.m.','5:45 p.m.'],2,'Quarter to six — без четверти шесть, то есть 17:45. Half past five — время ухода жильца.'],
   ['What should the visitor do on arrival?',['Wait outside the main entrance','Ring the tenant’s bell','Enter the flat alone'],0,'Rather than ringing the bell означает вместо звонка в дверь.'],
   ['Which cost is separate from the advertised rent?',['Water','Electricity','Both water and electricity'],1,'Water is included; electricity is billed separately.'],
   ['What if the new time is unsuitable?',['Cancel without replying','Arrive at the original time','Reply before noon tomorrow'],2,'If the time doesn’t suit you — если время неудобно, нужно ответить до полудня.']
  ]),
 scenario('repair-cafe-evidence','B2–C1','A repair café interview',
  "The repair café claims to have reduced household waste: last year, volunteers repaired nearly six hundred objects. That sounds impressive, but the organiser was quick to point out that not every repair prevents something from being thrown away. Some visitors would have paid a professional to fix their belongings anyway. Others brought in objects they had already stopped using. The café has therefore started asking visitors what they would have done if the service had not been available. Even those answers may be imperfect, because people's intentions don't always match their actions. Nevertheless, the new survey could help distinguish successful repairs from genuine reductions in waste.",
  [
   ['What is the initial claim based on?',['A fall in household bills','The number of repairs completed','A survey of professional repairers'],1,'Число почти 600 отремонтированных предметов — исходный показатель.'],
   ['Why might a successful repair not reduce waste?',['Some owners would have arranged a repair anyway','Volunteers refuse to fix broken objects','The café only repairs brand-new items'],0,'Would have paid a professional anyway — владельцы и без кафе починили бы вещь.'],
   ['What is the new survey trying to establish?',['Which volunteer is fastest','How much every object originally cost','What visitors would otherwise have done'],2,'Условный вопрос о том, что случилось бы без сервиса, помогает оценить его дополнительный эффект.'],
   ['How does the speaker view the survey?',['It is useless in every respect','It can help, but its answers have limitations','It provides exact proof of waste reduction'],1,'Nevertheless выражает умеренно положительный вывод, несмотря на несовпадение намерений и действий.']
  ]),
 scenario('bus-diversion','A2','A bus diversion',
  "This is a message for passengers travelling to the harbour. The usual stop outside the station is closed today. Bus eight will leave from the library, on the other side of the square. The bus still follows its normal route after the bridge. If you have already bought a ticket, you can use it on the diverted service. Please allow an extra ten minutes to reach the new stop.",
  [
   ['Where should passengers board?',['Outside the station','At the library','At the harbour'],1,'The usual station stop is closed; the announcement names the library as the boarding point.'],
   ['When does the bus return to its normal route?',['After the bridge','After the harbour','Before the square'],0,'After the bridge — после моста.'],
   ['What should someone with a ticket do?',['Buy another ticket','Ask for a refund','Use the same ticket'],2,'You can use it on the diverted service — билет остаётся действительным в этом вымышленном сценарии.'],
   ['What does the extra ten minutes refer to?',['Waiting for the driver','Walking to the new stop','The whole bus journey'],1,'Allow extra time to reach the new stop, not the journey itself.']
  ]),
 scenario('secondhand-collection','B1','Collecting a second-hand jacket',
  "I arranged to collect the jacket on Saturday, but the seller sent me a message saying she had to leave unexpectedly. She offered to post it instead, although that would have made it more expensive. Since I was going past her neighbourhood on Monday anyway, we agreed to meet outside a café near the tram stop. I asked her to send me the measurements first, because a large label doesn't necessarily mean a loose fit. She agreed to send them that evening.",
  [
   ['Why was Saturday no longer possible?',['The jacket had been sold','The seller had to leave','The café was closed'],1,'The seller had to leave unexpectedly — ей неожиданно пришлось уехать.'],
   ['Why did they not choose postage?',['It would cost more','It was illegal','The jacket was too heavy'],0,'Although that would have made it more expensive.'],
   ['Where will they meet?',['Inside the tram','At the seller’s house','Outside a café near the tram stop'],2,'The café is near the tram stop; they meet outside it.'],
   ['Why did the speaker request measurements?',['To check the actual fit','To complain about the label','To calculate postage'],0,'A large label does not guarantee a loose fit, so measurements are useful.']
  ]),
 scenario('film-screening','B1–B2','What the cinema announcement means',
  "The film society received several complaints about its programme. Readers thought that an English-language screening would automatically have English subtitles. In fact, the programme only specified the language of the soundtrack. The organisers have therefore listed the spoken language and the subtitle language separately. They have also introduced one accessible screening for each film, although they cannot guarantee that every screening will use the same format. The change should make the information clearer, even if it does not increase the number of subtitled screenings.",
  [
   ['What did readers initially assume?',['Every film was dubbed','English sound meant English subtitles','The society showed only silent films'],1,'The first assumption concerns subtitles, not dubbing.'],
   ['What did the old programme actually specify?',['Only the soundtrack language','All accessibility details','The subtitle language only'],0,'Only specified the language of the soundtrack.'],
   ['What is the new policy?',['All screenings have identical subtitles','No screenings have subtitles','Sound and subtitle languages are listed separately'],2,'Separately distinguishes the two kinds of language information.'],
   ['What improvement is the speaker certain about?',['More subtitled screenings','Clearer information','Lower prices'],1,'Even if signals that clearer information does not necessarily mean more screenings.']
  ]),
 scenario('parcel-counter','B1','A parcel at the collection point',
  "Your parcel was delivered to our shop yesterday, but it won't be available at the counter until this afternoon. We have to scan the entire delivery first. If you come before five, bring the collection code and either your passport or a driving licence. You don't need the card you paid with. If someone else collects it on your behalf, they'll need their own identification as well as the code. We'll hold the parcel until next Tuesday, not including Tuesday itself.",
  [
   ['Why can the customer not collect the parcel immediately?',['The delivery has not arrived','The shop has not finished scanning the delivery','The collection code has expired'],1,'It was delivered yesterday, but the staff must scan the delivery before collection.'],
   ['What must the customer bring?',['The payment card and the code','Both passport and driving licence','The code and one accepted ID'],2,'Either means one of the two documents, plus the code; the payment card is unnecessary.'],
   ['If a friend collects it, whose identification is required?',['The friend’s','The original buyer’s only','The delivery driver’s'],0,'Their own refers to the person collecting on your behalf.'],
   ['When is the last day the parcel can be collected?',['Tuesday','Monday','Wednesday'],1,'Until next Tuesday, not including Tuesday itself: Monday is the last day.']
  ]),
 scenario('headphone-return','B2','What the return policy covers',
  "I bought a pair of headphones because the website advertised a thirty-day trial. When I read the conditions, however, I discovered that returning them free of charge was only possible if the company had sent the wrong model or if they were faulty. If I simply disliked the sound, I could still return them within thirty days, but I would have to cover the postage myself. I decided to keep them for another week before making up my mind. What annoyed me wasn't the policy itself so much as the fact that the advertisement made no distinction between the right to return something and the cost of doing so.",
  [
   ['What did the advertisement promise?',['A thirty-day trial','A thirty-day replacement warranty','Free postage in every case'],0,'The stated promise is a trial; free postage in every case is not stated.'],
   ['What happens if the headphones work but the buyer dislikes the sound?',['The buyer cannot return them','The company pays return postage','The buyer may return them but pays postage'],2,'The buyer can still return them within thirty days, but covers postage.'],
   ['What has the speaker decided to do?',['Send them back immediately','Try them for another week','Request a replacement instead'],1,'The speaker decides to keep them another week before deciding.'],
   ['What is the main criticism?',['The trial should last longer','The sound quality was unacceptable','The advertisement obscured a distinction between eligibility and cost'],2,'Not the policy itself so much as the missing distinction between the right and its cost.']
  ]),
 scenario('market-footfall','C1','A promising market report',
  "The organisers of an independent market reported a twelve percent rise in visitor numbers after they moved indoors. At first glance, the figure appears to vindicate their decision. What complicates that interpretation is that the indoor venue stayed open two hours longer than the old one. Once attendance is expressed per hour, visitor numbers actually fall slightly. That does not necessarily mean the relocation was a mistake: traders reported fewer weather-related cancellations, and several said they sold more than usual. The problem is that we cannot attribute those sales increases to the change in venue alone, since the event also featured a wider range of exhibitors. The figures justify further investigation, rather than a definitive verdict.",
  [
   ['What makes the twelve percent rise harder to interpret?',['The indoor event ran for longer','The previous venue was larger','Organisers excluded some visitors'],0,'The comparison ignores a two-hour difference in opening hours.'],
   ['What happened to visitors per hour?',['They rose by twelve percent','They stayed unchanged','They fell slightly'],2,'Once figures are adjusted for time, the rate falls slightly.'],
   ['Why is the speaker cautious about attributing higher sales to the relocation?',['Traders reported no sales increase','The range of exhibitors also changed','The old market was never open'],1,'Since introduces another changed factor, so the venue cannot be isolated as the cause.'],
   ['Which conclusion best reflects the speaker’s position?',['The relocation was definitely successful','There are encouraging signs but the causal claim is not established','The relocation should immediately be reversed'],1,'Further investigation rather than a definitive verdict: promising evidence, not proof.']
  ])



,
 scenario("cafe-order-basics","A0–A1","At a café","Hello! We have tea, coffee and orange juice. Tea is two euros, and coffee is three euros. You can have a sandwich for four euros. Please pay at the counter. Your drinks will be ready in five minutes.",
  [
   ["How much is tea?", ["One euro", "Two euros", "Three euros"], 1, "Tea is two euros: чай стоит два евро."],
   ["What costs four euros?", ["A sandwich", "Coffee", "Orange juice"], 0, "A sandwich for four euros — сэндвич за четыре евро."],
   ["Where do you pay?", ["At the table", "Outside", "At the counter"], 2, "Pay at the counter: платить у стойки."],
   ["When will the drinks be ready?", ["In three minutes", "In five minutes", "In ten minutes"], 1, "In five minutes означает через пять минут."]
  ]),
 scenario("shop-hours-basics","A0–A1","The shop is closed","Hi, this is Green Street Books. Today is Monday, and our shop is closed. We open again tomorrow at nine in the morning. We close at six in the evening. If you have an order, please bring your receipt. Thank you.",
  [
   ["What day is it today?", ["Monday", "Tuesday", "Wednesday"], 0, "Today is Monday — сегодня понедельник."],
   ["When does the shop open tomorrow?", ["At six", "At nine", "At ten"], 1, "Tomorrow at nine in the morning."],
   ["What time does it close?", ["Six in the evening", "Nine in the evening", "Six in the morning"], 0, "Six in the evening — шесть вечера."],
   ["What should customers with an order bring?", ["A book", "Their passport", "Their receipt"], 2, "Bring your receipt — принести чек."]
  ]),
 scenario("archive-interview-inference","C2+","Whose archive is it?","The curator insisted that removing the original handwritten labels would make the collection less intimidating. In fairness, one can see why a visitor unfamiliar with the terminology might welcome a plain-language explanation. But what was described as a neutral act of simplification was anything but: several of the labels recorded the names used by communities whose contributions had previously gone unrecognised. I would not argue that every historical description deserves to stand unchallenged, nor that retaining it precludes a modern explanation. Indeed, displaying both versions might invite readers to interrogate the differences. My objection is to the assumption that an editorial choice ceases to be interpretive merely because the resulting text sounds less technical.",
  [
   ["Which concession does the speaker make?", ["All historical terminology is inaccurate", "Plain-language explanations can help unfamiliar visitors", "Removing labels always improves accessibility"], 1, "In fairness signals the limited concession that newcomers may benefit from clearer explanations."],
   ["Why might removing the original labels be consequential?", ["They identify overlooked community contributions", "They are the only surviving physical artefacts", "They give precise dates for every object"], 0, "The labels recorded community names; removal risks losing recognition, not merely difficult vocabulary."],
   ["What does the speaker suggest as a possible alternative?", ["Remove both labels and explanations", "Treat the old wording as unquestionable", "Display the original alongside a modern explanation"], 2, "Displaying both versions might invite readers to examine the differences."],
   ["What is the central objection?", ["All editing should be prohibited", "Simplification is wrongly treated as non-interpretive", "Visitors cannot understand historical language"], 1, "The final sentence rejects the assumption that simpler wording is inherently neutral."]
  ]),
 scenario('locker-key-message','A1–A2','The spare locker key',
  "Hi, this is Ben from the sports centre. Your locker key is at the reception desk. The desk closes at half past six, but the centre is open until eight. If you arrive later than half past six, ask the person at the side entrance for the spare key. Please return the key before you leave.",
  [
   ['Where is the locker key now?',['At the side entrance','At the reception desk','Inside the locker'],1,'The key is at reception; the side entrance is the later alternative.'],
   ['When does the reception desk close?',['At eight','At six','At half past six'],2,'Half past six — 6:30, not the closing time of the centre.'],
   ['Where should you go if you arrive at seven?',['To the side entrance','To the reception desk','To the main sports hall'],0,'Later than half past six: ask at the side entrance for the spare key.'],
   ['What should you do before leaving?',['Book another locker','Return the key','Pay for the spare key'],1,'Before you leave — до ухода необходимо вернуть ключ.']
  ]),
 scenario('trial-shift-details','B1–B2','Clarifying a trial shift',
  "Thanks for getting in touch about the position in our kitchen. The trial shift is on Tuesday, from ten in the morning until two in the afternoon, and it will be paid. You do not need to bring your own uniform, although we do ask you to wear closed shoes. I should point out that the trial is not a guarantee of a job. If it goes well, we can discuss a regular schedule, but I cannot confirm the weekly hours until the manager returns on Wednesday. Please reply by Monday evening so we know whether to expect you.",
  [
   ['How long is the trial shift?',['Two hours','Four hours','Six hours'],1,'From ten until two: four hours.'],
   ['What should the applicant wear?',['A uniform from home','A new apron','Closed shoes'],2,'Uniform is not needed, although closed shoes are requested.'],
   ['What is still uncertain even if the trial goes well?',['Whether the trial is paid','How many regular weekly hours will be offered','Which day the trial takes place'],1,'A regular schedule can be discussed, but weekly hours are not confirmed until the manager returns.'],
   ['What is the applicant asked to do now?',['Reply by Monday evening','Wait until Wednesday without replying','Accept a permanent contract'],0,'Reply by Monday evening — the immediate request is confirmation, not a job commitment.']
  ]),
 scenario('night-bus-pilot','B2–C1','What makes a pilot worth keeping?',
  "The council has been trialling a late-night bus on Fridays. Some residents argue that it should be withdrawn because only a handful of passengers have used it so far. The operators, however, say that the first timetable was published after the trial had already started, which may partly account for the low uptake. They propose advertising the service properly for another month before evaluating it. I would support that extension, provided the council also records how many passengers would otherwise have taken a taxi or stayed at home. A service can be lightly used yet still make a meaningful difference to people who have few alternatives. That said, its wider benefits need to be weighed against the cost of running it.",
  [
   ['Why do some residents want the bus withdrawn?',['Very few passengers have used it','The route is longer than advertised','The buses are full of tourists'],0,'Only a handful means very few, so low ridership motivates their argument.'],
   ['What might partly explain the low uptake?',['Taxi fares fell during the trial','The original timetable appeared late','The bus ran every night'],1,'The timetable was published after the trial began; the speaker presents this as a possible contributing factor, not proof.'],
   ['What would the speaker require if the trial were extended?',['A promise to keep the service forever','A record of only the busiest journeys','Information about what passengers would otherwise have done'],2,'Provided introduces a condition: record whether passengers would have used a taxi or stayed home.'],
   ['What is the speaker’s overall position?',['Extend the trial with better evidence and compare benefits with costs','Cancel the service regardless of who uses it','Keep the bus permanently regardless of costs'],0,'The speaker supports a conditional extension and explicitly says that benefits must be weighed against costs.']
  ]),
 scenario('delivery-count-correction','A2–B1','A delivery that does not match the list',
  "Hi, this is Noor from the stockroom. We received twelve boxes this morning, but the delivery note says fourteen. Two of the boxes we did receive have damaged packaging, although the products inside seem fine. Please put those two boxes on the separate shelf and leave the other ten where they are. The supplier has asked for a photo of the delivery note rather than a photo of every box. I will contact them after we have checked the count again. Until then, please do not mark the delivery as complete.",
  [
   ['How many boxes actually arrived?',['Fourteen','Twelve','Ten'],1,'We received twelve; fourteen is the number on the delivery note.'],
   ['What should happen to the two damaged boxes?',['Send them back immediately','Open all of the products','Put them on the separate shelf'],2,'Those two boxes refers to the boxes with damaged packaging.'],
   ['What has the supplier requested?',['A photo of the delivery note','A photo of each individual box','A new delivery address'],0,'Rather than contrasts the requested document with photographs of every box.'],
   ['Why should the delivery not yet be marked complete?',['The delivery note has been cancelled','The count still needs to be checked','All products have been rejected'],1,'After we have checked the count again and until then express the expected order of actions.']
  ]),
 scenario('automation-trial-report','B2','Testing a scheduling assistant',
  "We have been testing a tool that automatically suggests staff schedules. Initially, the results looked impressive because managers spent less time preparing the rota. However, several workers reported that the software had suggested shifts at times they had already marked as unavailable. The developers have traced some of those errors to outdated information rather than to the scheduling rules themselves. That does not mean the problem has been resolved. Before expanding the trial, I would ask managers to review each suggested shift against the latest availability, and record how often the suggestion needs correcting. If the software saves time overall without increasing scheduling mistakes, we can consider a wider rollout. Until we have that evidence, I would keep the final decision with a human manager.",
  [
   ['What initially made the tool look successful?',['Managers prepared schedules more quickly','The tool eliminated all mistakes','Workers received more shifts'],0,'Reduced time preparing the rota is the initial benefit, not proof of overall success.'],
   ['What problem did some workers report?',['Their wages were calculated incorrectly','Their shifts appeared without a location','Proposed shifts conflicted with their availability'],2,'They had already marked those times as unavailable.'],
   ['What did the developers establish?',['Every scheduling error had been fixed','Some errors were linked to outdated information','The scheduling rules were entirely wrong'],1,'Some limits the claim; the following sentence explicitly says the problem is not resolved.'],
   ['What is the speaker’s recommendation?',['Adopt the tool immediately everywhere','Stop the trial and discard the tool','Check suggestions against current availability and retain human approval until there is evidence'],2,'The final three sentences set a condition for expansion and retain human oversight in the meantime.']
  ])
];
export function checkComprehension(scenario,answers){
 if(!scenario||!Array.isArray(answers)||answers.length!==scenario.questions.length||answers.some((a,i)=>!Number.isInteger(a)||a<0||a>=scenario.questions[i].options.length))return null;
 return scenario.questions.map((q,i)=>({match:answers[i]===q.correct,selected:q.options[answers[i]],answer:q.options[q.correct],why:q.why}));
}
// Describe only a valid, current attempt. Never infer CEFR, mastery or XP from this local record.
export function comprehensionAttemptStatus(scenario,draft){
 if(!scenario||!draft||!Array.isArray(draft.answers)||draft.answers.length!==scenario.questions.length||
    !draft.answers.every((a,i)=>a===''||scenario.questions[i].options.some((_,j)=>String(j)===a)))return {kind:'new',answered:0};
 const answered=draft.answers.filter(a=>a!=='').length;
 if(draft.checked===true&&answered===scenario.questions.length){
  const result=checkComprehension(scenario,draft.answers.map(Number));
  if(result)return {kind:'checked',answered,score:result.filter(r=>r.match).length,total:result.length};
 }
 return {kind:answered>0||Number.isSafeInteger(draft.plays)&&draft.plays>0?'draft':'new',answered};
}
// Review only existing checked attempts; open them intact before any deliberate retry.
export function weakestComprehensionAttempt(entries,currentId,currentLevel){
 return entries.filter(e=>e.scenario.id!==currentId&&e.kind==='checked'&&e.score<e.total)
  .sort((a,b)=>a.score/a.total-b.score/b.total||Number(b.scenario.level===currentLevel)-Number(a.scenario.level===currentLevel))[0]??null;
}
// Keep option IDs canonical so changing display order never changes scores.
export function shuffleComprehensionOptions(count,previous=[],random=Math.random){
 const order=Array.from({length:count},(_,i)=>i);
 for(let i=order.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 if(order.length>1&&order.every((v,i)=>v===previous[i]))order.push(order.shift());
 return order;
}
// Split only these original scripts into complete, reusable review excerpts.
export function comprehensionSentences(script){return String(script??"").trim().split(/(?<=[.!?])\s+/).filter(Boolean);}
// Editorial links from each existing question to the original supporting sentences.
// Keep separate from the question signature so existing saved attempts remain valid.
const evidenceIndices={
 'borrowed-bike':[[1],[2],[3],[4]],
 'market-order':[[0],[1],[2],[3]],
 'record-collection':[[0,1],[2],[3,4],[0,1,2,3]],
 'repair-shift':[[0],[1],[2],[3]],
 'delivery-window':[[0],[1],[2,3],[3,4]],
 'gallery-report':[[0],[2],[2,3],[3,4]],
 'front-desk':[[2],[2,3],[4],[6]],
 'late-train':[[0,1],[1],[1,2],[4]],
 'shift-swap':[[1],[2],[3,4,5],[1,2,6]],
 'repair-estimate':[[0],[1],[2],[4]],
 'community-podcast':[[0,1,2,3,4,5],[3],[4,5],[6]],
 'museum-panel':[[4,5,6],[1],[3],[6]],
 'appointment-change':[[1],[2],[3],[5]],
 'ticket-choice-voice':[[1],[2],[4],[4,5]],
 'quiet-recommendation':[[1],[2],[4],[3,4,5]],
 'exchange-jacket':[[0],[0],[1],[3]],
 'viewing-voice-message':[[2],[3,4],[5],[6]],
 'repair-cafe-evidence':[[0],[1,2],[4],[5,6]],
 'bus-diversion':[[1,2],[3],[4],[5]],
 'secondhand-collection':[[0],[1,2],[2],[3]],
 'film-screening':[[1],[2],[3],[5]],
 'parcel-counter':[[0,1],[2],[4],[5]],
 'headphone-return':[[0],[2],[3],[4]],
 'market-footfall':[[0,2],[3],[5],[4,5,6]],
 'cafe-order-basics':[[2],[3],[4],[5]],
 'shop-hours-basics':[[1],[1,2],[3],[4]],
 'archive-interview-inference':[[1],[2],[3,4],[5]],
 'locker-key-message':[[1],[2],[2,3],[4]],
 'trial-shift-details':[[1],[2],[3,4],[5]],
 'night-bus-pilot':[[1],[2],[3,4],[3,4,5,6]],
 'delivery-count-correction':[[1],[2,3],[4],[5,6]],
 'automation-trial-report':[[1],[2],[3,4],[5,6,7]]
};
// Return actual source sentences, never generated paraphrases or answer-option text.
export function comprehensionEvidence(scenario,index){
 const excerpts=comprehensionSentences(scenario?.script),indices=evidenceIndices[scenario?.id]?.[index];
 if(!Array.isArray(indices)||!indices.length||indices.some(i=>!Number.isInteger(i)||i<0||i>=excerpts.length))return [];
 return indices.map(i=>({number:i+1,text:excerpts[i]}));
}
// Notes are learner-authored, not an automatically verified transcript or assessment.
export function listeningNotesPacket(scenario,notes){
 const chosen=String(notes??'').trim().slice(0,2000);
 if(!scenario||!chosen)return '';
 return ['English RPG · Listening vocabulary','Сценарий: '+scenario.title+' · '+scenario.level,'Я записал слова и фразы, которые не понял на слух. Объясни их смысл в контексте, произношение и естественное употребление. Исправь мои возможные ошибки восприятия по оригиналу, но не додумывай, что я слышал. Не выставляй уровень или оценку понимания по этим заметкам.','--- Мои записи ---',chosen,'--- Оригинал учебного текста ---',scenario.script,'--- Конец ---'].join('\n');
}
export function mountListeningComprehension(host,{speak=()=>false,cancel=()=>{},isCurrent=()=>true,beforePlay=()=>{},random=Math.random,storage=null,accountId=null}={}){
 const doc=host.ownerDocument,panel=doc.createElement('div');panel.className='rpg-studio';panel.innerHTML='<div class="eyebrow">LISTENING · COMPREHENSION</div><h2>Понять на слух</h2><p class="rpg-note">Прослушай целиком без текста, пойми основную мысль и детали, затем ответь на четыре вопроса. Озвучка синтезируется браузером. Результат — проверка понимания конкретного текста, не CEFR и не XP.</p><div class="rpg-controls"><label>Сценарий <select data-lc-choice></select></label><label>Скорость <select data-lc-speed><option value=".85">0.85×</option><option value="1" selected>1×</option><option value="1.15">1.15×</option></select></label><label>Акцент <select data-lc-accent><option>en-GB</option><option>en-US</option></select></label></div><div class="academy-toolbar"><button type="button" data-lc-play>▶ Прослушать</button><button type="button" data-lc-stop>■ Стоп</button><button type="button" data-lc-reset>Начать заново</button></div><p data-lc-audio role="status" class="muted">Готов к прослушиванию.</p><p data-lc-count class="muted"></p><div class="academy-toolbar"><p data-lc-catalog-status class="muted" role="status"></p><button type="button" data-lc-next-level>Новый на этом уровне</button><button type="button" data-lc-next>Следующий новый сценарий</button><button type="button" data-lc-resume>Продолжить другой черновик</button><button type="button" data-lc-weak>Открыть сценарий с ошибками</button><p class="muted" data-lc-weak-status role="status"></p><p class="muted" data-lc-level-status role="status"></p></div><div data-lc-questions></div><details data-lc-notes-panel><summary>Мои слова и выражения на слух</summary><p class="rpg-note">Записывай незнакомые слова или то, как они услышались. После проверки можно составить пакет для преподавателя с оригиналом. Заметки остаются отдельными от оценки.</p><label>Мои записи<textarea data-lc-notes rows="4" maxlength="2000" spellcheck="false" class="academy-note"></textarea></label><p data-lc-notes-status class="muted" role="status"></p><button type="button" data-lc-notes-build disabled>Подготовить разбор</button><div data-lc-notes-preview hidden><p class="rpg-note">Проверь текст перед отправкой. Ничего не отправляется автоматически.</p><label>Запрос для преподавателя<textarea data-lc-notes-packet rows="8" readonly class="academy-note"></textarea></label><button type="button" data-lc-notes-copy>Скопировать</button> <button type="button" data-lc-notes-close>Закрыть</button><p data-lc-notes-copy-status role="status"></p></div></details><button type="button" data-lc-check>Проверить понимание</button> <button type="button" data-lc-retry disabled>Повторить ошибки</button><p class="muted" data-lc-progress aria-live="polite"></p><div data-lc-feedback class="studio-result" aria-live="polite"></div><p data-lc-draft class="muted" role="status"></p>';
 panel.id='listeningComprehension';host.append(panel);
 const q=s=>panel.querySelector(s),choice=q('[data-lc-choice]'),questions=q('[data-lc-questions]'),feedback=q('[data-lc-feedback]'),audio=q('[data-lc-audio]');
 const retry=q('[data-lc-retry]'),progress=q('[data-lc-progress]'),catalogStatus=q('[data-lc-catalog-status]'),nextScenario=q('[data-lc-next]'),nextLevel=q('[data-lc-next-level]'),resume=q('[data-lc-resume]'),weak=q('[data-lc-weak]'),weakStatus=q('[data-lc-weak-status]'),levelStatus=q('[data-lc-level-status]');
 const speed=q('[data-lc-speed]'),accent=q('[data-lc-accent]'),count=q('[data-lc-count]');
 const notes=q('[data-lc-notes]'),notesStatus=q('[data-lc-notes-status]'),notesBuild=q('[data-lc-notes-build]'),notesPreview=q('[data-lc-notes-preview]'),notesPacket=q('[data-lc-notes-packet]'),copyStatus=q('[data-lc-notes-copy-status]'),notesPanel=q('[data-lc-notes-panel]');
 const notesMemory=new Map(),notesUnsaved=new Set();let notesGeneration=0;

 function updateCount(){count.textContent='Полных воспроизведений в текущей попытке: '+plays+'. Это не оценка понимания.';}

 let fields=[],epoch=0,playing=false,plays=0,last=null,orders=[],orderScenario=null,activeReviewStatus=null;
 const valid=()=>panel.isConnected&&isCurrent(),current=()=>listeningComprehension.find(s=>s.id===choice.value);
 for(const s of listeningComprehension){const opt=doc.createElement('option');opt.value=s.id;opt.textContent=s.level+' · '+s.title;choice.append(opt);}
 const draftStatus=q('[data-lc-draft]'),prefix=accountId&&storage?'rpg-listening-comprehension-v1:'+encodeURIComponent(accountId)+':':null;
 const signature=scenario=>JSON.stringify([scenario.script,scenario.questions]);
 const read=key=>{try{return storage?.getItem(key)??null;}catch{return null;}};
 const warn=()=>{draftStatus.textContent='Локальное сохранение недоступно. Ответы могут потеряться при смене задания.';};
 const notesKey=scenario=>prefix+'notes:'+scenario.id;
 function closeNotes(){notesGeneration++;notesPreview.hidden=true;notesPacket.value='';copyStatus.textContent='';}
 function refreshNotes(){notesBuild.disabled=!last||!notes.value.trim();}
 function loadNotes(scenario){
  closeNotes();let value=notesMemory.get(scenario.id),readFailed=false;
  if(value===undefined){try{const saved=prefix?JSON.parse(storage.getItem(notesKey(scenario))||'null'):null;value=saved?.signature===signature(scenario)&&typeof saved.text==='string'&&saved.text.length<=2000?saved.text:'';}catch{value='';readFailed=true;}}
  notes.value=value??'';notesPanel.open=!!notes.value;notesStatus.textContent=(readFailed||notesUnsaved.has(scenario.id))?'Локальное сохранение заметок недоступно.':prefix?'Заметки сохраняются отдельно для сценария в этом браузере.':'Без входа заметки не сохраняются после закрытия страницы.';
  refreshNotes();
 }
 notes.oninput=()=>{
  if(!valid())return;closeNotes();const scenario=current(),value=notes.value.slice(0,2000);notes.value=value;notesMemory.set(scenario.id,value);
  try{if(prefix){storage.setItem(notesKey(scenario),JSON.stringify({signature:signature(scenario),text:value}));notesUnsaved.delete(scenario.id);notesStatus.textContent='Заметки сохранены в этом браузере.';}else notesStatus.textContent='Без входа заметки сохраняются только до закрытия страницы.';}
  catch{notesUnsaved.add(scenario.id);notesStatus.textContent='Не удалось сохранить локально. Скопируй заметки перед выходом.';}
  refreshNotes();
 };
 notesBuild.onclick=()=>{if(!valid()||!last||!notes.value.trim())return;closeNotes();notesPacket.value=listeningNotesPacket(current(),notes.value);notesPreview.hidden=false;notesPacket.focus();};
 q('[data-lc-notes-close]').onclick=()=>{closeNotes();notesBuild.focus();};
 q('[data-lc-notes-copy]').onclick=async()=>{
  if(!valid()||notesPreview.hidden||!last||!notesPacket.value)return;const generation=notesGeneration,text=notesPacket.value;
  try{await doc.defaultView.navigator.clipboard.writeText(text);if(valid()&&generation===notesGeneration)copyStatus.textContent='Скопировано.';}
  catch{if(valid()&&generation===notesGeneration){notesPacket.focus();notesPacket.select();copyStatus.textContent='Текст выделен. Скопируй его вручную.';}}
 };

 function persist(){
  if(!valid())return;
  if(!prefix){refreshCatalog();return;}
  try{
   storage.setItem(prefix+'last',current().id);
   storage.setItem(prefix+current().id,JSON.stringify({signature:signature(current()),answers:fields.map(f=>f.value),checked:!!last,speed:speed.value,accent:accent.value,plays}));
   draftStatus.textContent='Ответы и настройки озвучки хранятся для этого аккаунта в этом браузере.';
  }catch{warn();}
  refreshCatalog();
 }
 function restore(scenario){
  if(!prefix)return null;
  try{
   const draft=JSON.parse(read(prefix+scenario.id)||'null');
   if(draft?.signature!==signature(scenario)||!Array.isArray(draft.answers)||draft.answers.length!==scenario.questions.length||
    !draft.answers.every((a,i)=>a===''||scenario.questions[i].options.some((_,j)=>String(j)===a)))return null;
   return draft;
  }catch{return null;}
 }
 // Use live editor state for the open scenario and signature-checked saved drafts for others.
 function catalogEntries(){
  return listeningComprehension.map(s=>{
   const live=s.id===choice.value?{answers:fields.map(f=>f.value),checked:!!last,plays}:restore(s);
   return {scenario:s,...comprehensionAttemptStatus(s,live)};
  });
 }
 function refreshCatalog(){
  const entries=catalogEntries();
  for(const entry of entries){
   const {scenario,kind,answered,score,total}=entry;
   const opt=Array.from(choice.options).find(o=>o.value===scenario.id);
   if(!opt)continue;
   const label=kind==='checked'?'Проверено '+score+'/'+total:kind==='draft'?(answered?'Черновик '+answered+'/'+scenario.questions.length:'Начато'):'Новый';
   opt.textContent=label+' · '+scenario.level+' · '+scenario.title;
  }
  const checked=entries.filter(e=>e.kind==='checked').length,drafts=entries.filter(e=>e.kind==='draft').length;
  catalogStatus.textContent='Текущие попытки в этом браузере: проверено '+checked+'/'+entries.length+' · черновики '+drafts+' · новые '+(entries.length-checked-drafts)+'.';
  const same=entries.filter(e=>e.scenario.level===current().level);
  const sameNew=same.filter(e=>e.kind==='new'&&e.scenario.id!==choice.value).length;
  nextLevel.disabled=sameNew===0;
  nextScenario.disabled=!entries.some(e=>e.kind==='new'&&e.scenario.id!==choice.value);
  resume.disabled=!entries.some(e=>e.kind==='draft'&&e.scenario.id!==choice.value);
  const weakest=weakestComprehensionAttempt(entries,choice.value,current().level);
  weak.disabled=!weakest;
  weakStatus.textContent=weakest?'К повторению: '+weakest.scenario.title+' · '+weakest.score+'/'+weakest.total+'. Ответы и разбор останутся открытыми.':'Других проверенных сценариев с ошибками пока нет.';

  levelStatus.textContent='Уровень '+current().level+': проверено '+same.filter(e=>e.kind==='checked').length+'/'+same.length+' · других новых '+sameNew+'.';
 }
 const remembered=prefix?read(prefix+'last'):null;
 choice.value=listeningComprehension.some(s=>s.id===remembered)?remembered:'market-order';
 function stop(message='Готов к прослушиванию.'){epoch++;const active=playing;playing=false;if(activeReviewStatus){activeReviewStatus.textContent=message;activeReviewStatus=null;}if(active)cancel();audio.textContent=message;}
 function updateProgress(){progress.textContent=fields.filter(f=>f.value!=='').length+' из '+fields.length+' вопросов заполнено.';}
 function invalidate(){if(activeReviewStatus)stop('Готов к прослушиванию.');last=null;retry.disabled=true;feedback.replaceChildren();closeNotes();refreshNotes();updateProgress();}
 function render(retained=null){
  stop();fields=[];questions.replaceChildren();
  const scenario=current(),saved=restore(scenario),draft=retained===null?saved:null,answers=retained??draft?.answers??[];loadNotes(scenario);
  const prefs=retained===null?saved:{speed:speed.value,accent:accent.value};
  speed.value=['.85','1','1.15'].includes(prefs?.speed)?prefs.speed:'1';
  accent.value=['en-GB','en-US'].includes(prefs?.accent)?prefs.accent:'en-GB';
  plays=Number.isSafeInteger(draft?.plays)&&draft.plays>=0&&draft.plays<=9999?draft.plays:0;updateCount();
  const prior=orderScenario===scenario.id?orders:[];orderScenario=scenario.id;
  orders=scenario.questions.map((q,i)=>shuffleComprehensionOptions(q.options.length,prior[i],random));
  scenario.questions.forEach((question,i)=>{
   const label=doc.createElement('label');label.className='studio-label';label.textContent=(i+1)+'. '+question.question;
   const field=doc.createElement('select');field.className='academy-note';field.setAttribute('aria-label',question.question);
   const empty=doc.createElement('option');empty.value='';empty.textContent='Выбери ответ';field.append(empty);
   orders[i].forEach(j=>{const opt=doc.createElement('option');opt.value=String(j);opt.textContent=question.options[j];field.append(opt);});
   field.value=answers[i]??'';field.onchange=()=>{if(!valid()||!field.isConnected)return;invalidate();persist();};fields.push(field);label.append(field);questions.append(label);
  });invalidate();
  if(draft?.checked===true&&fields.every(f=>f.value!==''))check();else persist();
 }
 function playText(text,reviewStatus=null){
  if(!valid()||reviewStatus&&(!last||!reviewStatus.isConnected))return;
  stop();beforePlay();const version=++epoch;
  activeReviewStatus=reviewStatus;
  playing=true;const starting=reviewStatus?'Воспроизведение фрагмента…':'Воспроизведение…';
  audio.textContent=starting;if(reviewStatus)reviewStatus.textContent=starting;
  const finish=ok=>{
   if(!valid()||version!==epoch||!playing)return;
   playing=false;activeReviewStatus=null;
   if(ok&&!reviewStatus){plays=Math.min(9999,plays+1);updateCount();persist();}
   const message=ok?(reviewStatus?'Фрагмент прослушан. Полное воспроизведение не засчитано.':'Прослушано полностью: '+plays):'Не удалось воспроизвести. Проверь звук и поддержку озвучки.';
   audio.textContent=message;if(reviewStatus?.isConnected)reviewStatus.textContent=message;
  };
  if(speak(text,Number(speed.value),accent.value,finish)===false)finish(false);
 }
 function play(){playText(current().script);}
 function sentenceReview(scenario){
  const excerpts=comprehensionSentences(scenario.script),box=doc.createElement('div');box.className='rpg-controls';
  const label=doc.createElement('label');label.textContent='Повторить предложение ';
  const selector=doc.createElement('select');selector.setAttribute('data-lc-sentence','');selector.style.maxWidth='100%';
  excerpts.forEach((sentence,i)=>{const option=doc.createElement('option');option.value=String(i);option.textContent=(i+1)+' / '+excerpts.length+' · '+(sentence.length>65?sentence.slice(0,62)+'…':sentence);selector.append(option);});
  label.append(selector);box.append(label);
  const excerpt=doc.createElement('p');excerpt.setAttribute('data-lc-excerpt','');excerpt.textContent=excerpts[0]??'';
  const toolbar=doc.createElement('div');toolbar.className='academy-toolbar';
  const makeButton=(key,title,handler)=>{const button=doc.createElement('button');button.type='button';button.setAttribute('data-lc-'+key,'');button.textContent=title;button.onclick=handler;toolbar.append(button);return button;};
  const status=doc.createElement('p');status.className='muted';status.setAttribute('data-lc-review-status','');status.setAttribute('role','status');status.textContent='Фрагменты не увеличивают счётчик полных прослушиваний.';
  const selected=()=>Number(selector.value);
  const update=()=>{excerpt.textContent=excerpts[selected()]??'';previous.disabled=selected()===0;next.disabled=selected()>=excerpts.length-1;};
  const move=value=>{if(!valid()||!last||!box.isConnected)return;if(activeReviewStatus)stop('Остановлено.');selector.value=String(value);update();status.textContent='Готов к разбору предложения '+(selected()+1)+'.';};
  const previous=makeButton('sentence-prev','‹ Предыдущее',()=>move(Math.max(0,selected()-1)));
  makeButton('sentence-play','▶ Прослушать предложение',()=>{if(excerpts[selected()])playText(excerpts[selected()],status);});
  const next=makeButton('sentence-next','Следующее ›',()=>move(Math.min(excerpts.length-1,selected()+1)));
  makeButton('sentence-stop','■ Стоп',()=>{if(valid()&&box.isConnected)stop('Остановлено.');});
  selector.onchange=()=>move(selected());update();
  box.append(excerpt,toolbar,status);
  return box;
 }
 function check(){
  if(!valid())return;
  invalidate();
  if(fields.some(f=>f.value==='')){feedback.textContent='Ответь на все четыре вопроса.';fields.find(f=>f.value==='')?.focus();return;}
  const result=checkComprehension(current(),fields.map(f=>Number(f.value)));if(!result)return;
  last=result;retry.disabled=result.every(r=>r.match);refreshNotes();
  stop('Проверка завершена. Можно прослушать снова.');
  const heading=doc.createElement('h3');heading.textContent=result.filter(r=>r.match).length+' / '+result.length+' верных ответов';feedback.append(heading);
  const list=doc.createElement('ol');result.forEach((r,i)=>{
   const li=doc.createElement('li');li.textContent=(r.match?'✓ '+r.answer:'✗ Твой ответ: '+r.selected+'; правильный: '+r.answer)+' — '+r.why;
   const evidence=comprehensionEvidence(current(),i);
   if(evidence.length){
    const details=doc.createElement('details');details.setAttribute('data-lc-evidence',String(i));
    const summary=doc.createElement('summary');summary.textContent='Где это прозвучало? · '+evidence.map(e=>e.number).join(', ');details.append(summary);
    for(const entry of evidence){const line=doc.createElement('p');line.textContent=entry.number+'. '+entry.text;details.append(line);}
    const button=doc.createElement('button');button.type='button';button.textContent='▶ Прослушать доказательство';button.setAttribute('data-lc-evidence-play',String(i));
    const status=doc.createElement('p');status.className='muted';status.setAttribute('role','status');status.textContent='Только выбранные предложения из оригинала, не полное прослушивание.';
    button.onclick=()=>{if(valid()&&last===result&&details.isConnected)playText(evidence.map(e=>e.text).join(' '),status);};
    details.append(button,status);li.append(details);
   }
   list.append(li);
  });feedback.append(list);
  const transcript=doc.createElement('details');transcript.open=true;const tag=doc.createElement('summary');tag.textContent='Оригинал · свернуть / раскрыть';const original=doc.createElement('p');original.textContent=current().script;transcript.append(tag,original,sentenceReview(current()));feedback.append(transcript);
  const next=doc.createElement('p');next.className='rpg-note';next.textContent='Прослушай ещё раз, закрыв оригинал, и перескажи главную мысль своими словами. Это самостоятельная практика.';feedback.append(next);persist();
 }
 function navigate(predicate,preferLevel=false){
  if(!valid())return;
  const entries=catalogEntries(),index=entries.findIndex(e=>e.scenario.id===choice.value);
  const alternatives=entries.slice(index+1).concat(entries.slice(0,index)).filter(predicate);
  const next=(preferLevel?alternatives.find(e=>e.scenario.level===current().level):null)??alternatives[0];
  if(next){open(next.scenario.id);choice.focus();}
 }
 nextScenario.onclick=()=>navigate(e=>e.kind==='new');
 nextLevel.onclick=()=>navigate(e=>e.kind==='new'&&e.scenario.level===current().level);
 resume.onclick=()=>navigate(e=>e.kind==='draft',true);
 weak.onclick=()=>{
  if(!valid())return;
  const target=weakestComprehensionAttempt(catalogEntries(),choice.value,current().level);
  if(target&&open(target.scenario.id))choice.focus();
 };

 choice.onchange=()=>render();q('[data-lc-play]').onclick=play;q('[data-lc-stop]').onclick=()=>stop('Остановлено.');q('[data-lc-reset]').onclick=()=>render([]);q('[data-lc-check]').onclick=check;
 retry.onclick=()=>{if(!valid()||!last)return;const kept=last.map((r,i)=>r.match?fields[i].value:'');render(kept);fields.find(f=>f.value==='')?.focus();};
 speed.onchange=accent.onchange=()=>{if(!valid())return;stop();persist();};
 function open(id){
  if(!valid()||!listeningComprehension.some(s=>s.id===id))return false;
  if(choice.value!==id){choice.value=id;render();}
  return true;
 }
 render();return{stop,reset:()=>render([]),open};
}
