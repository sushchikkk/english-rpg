// Original formative A2–B2 questions. Topic names are revealed only after an answer.
// This bank deliberately doesn't participate in the server-graded XP system.
const rows = [
 ['Present Simple / Continuous','My sister usually ___ the bus to work.','takes','is taking','take','has taken','Usually описывает привычку. С she глагол получает -s: takes.'],
 ['Present Simple / Continuous','Be quiet, please. The baby ___ right now.','is sleeping','sleeps','sleep','has slept','Right now и просьба о тишине показывают действие в данный момент.'],
 ['Present Simple / Continuous','Water ___ at 100°C at standard atmospheric pressure.','boils','is boiling','boil','has boiled','Общий научный факт: обычная форма Present Simple.'],
 ['Present Simple / Continuous','I normally cycle, but I ___ the bus right now because my bike is broken.','am taking','take','takes','have took','Right now показывает временное действие; normally относится к привычке.'],
 ['Present Simple / Continuous','I ___ what you mean, but I disagree.','understand','am understanding','understands','have understand','Understand здесь состояние понимания, а не действие в процессе.'],
 ['Present Simple / Continuous','Where ___ your parents live?','do','are','does','have','Вопрос о постоянном месте жительства: do + подлежащее + начальная форма.'],
 ['Present Perfect / Past Simple','We ___ the museum last Saturday.','visited','have visited','visit','had visit','Last Saturday — законченное время в прошлом.'],
 ['Present Perfect / Past Simple','She ___ in this town since 2021 and still lives here.','has lived','lived','lives','has living','Since 2021 и still lives here связывают прошлое с настоящим.'],
 ['Present Perfect / Past Simple','Have you ever ___ a night train?','taken','took','take','taking','После have используется третья форма глагола: take–took–taken.'],
 ['Present Perfect / Past Simple','I ___ my keys yesterday, but I found them this morning.','lost','have lost','lose','had lose','Yesterday — законченное время. Past Simple.'],
 ['Present Perfect / Past Simple','We ___ three lessons so far today, and the course continues.','have completed','had completed','complete','has completed','So far today — результат к настоящему моменту в продолжающемся периоде.'],
 ['Present Perfect / Past Simple','When ___ you move to the Netherlands?','did','have','were','does','When спрашивает о завершённом событии: did + move, не moved.'],
 ['Past Simple / Continuous / Perfect','At 8 p.m. yesterday, I ___ dinner when the doorbell rang.','was cooking','cook','have cooked','had cook','Длительный процесс в прошлом прерывается коротким событием.'],
 ['Past Simple / Continuous / Perfect','While they ___ home, it started to snow.','were walking','walks','have walked','was walking','While + процесс в прошлом; they требуют were.'],
 ['Past Simple / Continuous / Perfect','By the time we reached the platform, the train ___.','had already left','leaves','has already left','was leave','Поезд ушёл до другого события в прошлом: had + V3.'],
 ['Past Simple / Continuous / Perfect','I opened the door, ___ my coat and sat down.','took off','was take off','have taken off','takes off','Последовательность завершённых действий в прошлом.'],
 ['Past Simple / Continuous / Perfect','She could not enter because she ___ her key at home earlier.','had left','leaves','has leave','was left','Отсутствие ключа объясняется более ранним действием в прошлом.'],
 ['Past Simple / Continuous / Perfect','What ___ you doing when I called?','were','did','have','was','Процесс в определённый момент прошлого: were you doing?'],
 ['Future and plans','Look at those dark clouds! It ___ rain.','is going to','will to','going to','has to be','Видимый признак будущего события: be going to + инфинитив.'],
 ['Future and plans','The phone is ringing. Don’t worry, I ___ answer it.','will','am','will to','have','Решение принято прямо сейчас: will + начальная форма.'],
 ['Future and plans','We have booked the table. We ___ our friends at seven tonight.','are meeting','meet yesterday','have met tomorrow','is meeting','Подтверждённая договорённость с конкретным временем допускает Present Continuous.'],
 ['Future and plans','According to the timetable, the next train ___ at 14:10.','leaves','left tomorrow','is leave','will leaves','Официальное расписание выражается Present Simple.'],
 ['Future and plans','If it rains tomorrow, we ___ at home.','will stay','stayed','will staying','have stayed','Реальное условие в будущем: if + Present Simple, результат — will + V1.'],
 ['Future and plans','I’ll call you as soon as I ___ at the station.','arrive','will arrives','arrived','am arrive','После as soon as в придаточном времени о будущем используется настоящее.'],
 ['Articles and prepositions','I bought ___ umbrella because it was raining.','an','a','the one of','some','Umbrella начинается с гласного звука; первое упоминание одного предмета.'],
 ['Articles and prepositions','I found a wallet. ___ wallet was lying near the door.','The','A','An','Some','Повторное упоминание конкретного предмета: the wallet.'],
 ['Articles and prepositions','Our appointment is ___ Monday.','on','in','at','to','On употребляется с днями недели.'],
 ['Articles and prepositions','The appointment starts ___ 13:15.','at','on','in','to','At употребляется с точным временем.'],
 ['Articles and prepositions','He is interested ___ learning another language.','in','on','at','for','Устойчивое сочетание: interested in + существительное или V-ing.'],
 ['Articles and prepositions','We arrived ___ the airport just before noon.','at','to','on','for','Arrive at + конкретное место; arrive in + город или страна.'],
 ['Modals and conditionals','You ___ show your ID before entering. It is a legal requirement.','must','might','could possibly','should to','Обязательное требование: must + начальная форма.'],
 ['Modals and conditionals','You ___ bring your own pen; there are plenty available.','don’t have to','must not','cannot','should to','Don’t have to означает «необязательно»; must not — запрет.'],
 ['Modals and conditionals','If I had more free time, I ___ another language.','would learn','will learn','learned','would learned','Воображаемая ситуация: if + Past Simple, would + инфинитив.'],
 ['Modals and conditionals','She’s not answering. She ___ be asleep, but I’m not sure.','might','must definitely','has','should to','Might выражает возможность, а не уверенность.'],
 ['Modals and conditionals','When I was five, I ___ swim, but I can now.','couldn’t','can’t','wouldn’t to','mustn’t','Couldn’t выражает отсутствие способности в прошлом.'],
 ['Modals and conditionals','If you press this button, the screen ___ on automatically.','turns','turned yesterday','turn','has turn','Закономерность: if + Present Simple, Present Simple.'],
 ['Passive voice','These flowers ___ in the Netherlands every spring.','are grown','growed','is grown','are growing by growers','Подлежащее получает действие: are + V3.'],
 ['Passive voice','The bridge ___ in 1998.','was built','has built','builded','were built','Мост построили в законченное время: was built.'],
 ['Passive voice','The parcel ___ yet, so we are still waiting for it.','hasn’t been delivered','hasn’t delivered it','wasn’t deliver','isn’t deliver','Результат к настоящему моменту: has not been + V3.'],
 ['Passive voice','The new office ___ next month, according to the announcement.','will be opened','will opened','will be opening by staff','will opens','Будущее пассивное действие: will be opened.'],
 ['Passive voice','English ___ in many countries around the world.','is spoken','is speaking by everyone','are spoken','is spoke','Язык — объект действия; is + V3 (spoken).'],
 ['Passive voice','The documents must ___ before the deadline.','be signed','signed','be signing by us','to be signed','После модального must: be + V3, без to.'],
 ['Verb patterns and participles','I enjoy ___ books in English.','reading','to reading','read','to readed','Enjoy употребляется с V-ing.'],
 ['Verb patterns and participles','We decided ___ the earlier train.','to take','taking','take','to taking','Decide + to-infinitive.'],
 ['Verb patterns and participles','I’m looking forward to ___ you again.','seeing','see','to see','saw','В look forward to слово to — предлог, поэтому дальше V-ing.'],
 ['Verb patterns and participles','___ the report, Maya sent it to her manager.','Having finished','Having been finished','Have finishing','Was finished','Maya сама закончила отчёт до отправки: Having + V3.'],
 ['Verb patterns and participles','___ by the storm, the roof needed replacing.','Damaged','Damaging','Having damage','To damage','Крыша подверглась повреждению: пассивная сокращённая конструкция с V3.'],
 ['Verb patterns and participles','___ along the canal, I noticed a small café.','Walking','Walked by someone','Having walk','Was walking','Я сам шёл и одновременно заметил кафе: V-ing с общим подлежащим.'],
 // Additional contextual practice: retain the original question IDs and append new ones.
 ['Present Simple / Continuous','This soup ___ a little too salty to me.','tastes','is tasting','taste','has taste','Taste описывает ощущение, а не действие дегустации: tastes.'],
 ['Present Simple / Continuous','Sorry, you cannot use this computer. Someone ___ it at the moment.','is using','uses it','use','is used','Временное действие другого человека прямо сейчас: is using.'],
 ['Present Simple / Continuous','What ___ this sign mean?','does','is','do','has','Mean — смысл, состояние; вопрос с единственным числом: does + sign + mean.'],
 ['Present Simple / Continuous','I ___ of changing jobs, but I have not made a decision yet.','am thinking','think that','am thought','have think','Think of doing — обдумывать возможное действие; здесь процесс размышления.'],
 ['Present Perfect / Past Simple','I ___ that film twice when it was in cinemas last year.','saw','have seen','see','have saw','Период last year закончился; действие происходило в нём: Past Simple.'],
 ['Present Perfect / Past Simple','This is the first time I ___ a meal for ten people.','have cooked','had cook','has cooked','am cook','This is the first time связывает опыт с настоящим: have + V3.'],
 ['Present Perfect / Past Simple','My phone works again. The technician ___ the battery and returned it to me yesterday.','replaced','has replaced','replaces','is replacing','Оба действия относятся к завершённому вчерашнему событию: replaced and returned.'],
 ['Present Perfect / Past Simple','How many messages ___ you received since the meeting ended?','have','did','are','has','Since связывает момент в прошлом с настоящим; have you received.'],
 ['Past Simple / Continuous / Perfect','When I entered the classroom, everyone ___ quietly.','was reading','were reading','has read','is reading','Everyone — грамматически единственное число; действие в процессе при моём входе.'],
 ['Past Simple / Continuous / Perfect','We had already eaten by the time the food finally ___.','arrived','has arrived','had arrive','arriving','Past Perfect показывает более раннее действие; событие-ориентир приехало в Past Simple.'],
 ['Past Simple / Continuous / Perfect','The ground was wet because it ___ heavily all night before we left.','had been raining','has been raining','rains','had raining','Длительный процесс до конкретного момента в прошлом: had been + V-ing.'],
 ['Past Simple / Continuous / Perfect','As soon as I heard the alarm, I ___ out of bed.','got','had get','have got','was got','Два последовательных события в прошлом: heard, then got.'],
 ['Future and plans','At this time tomorrow, I ___ on the train to Utrecht.','will be sitting','will sitting','will have sit','am sit','Будущий процесс в конкретное время: will be + V-ing.'],
 ['Future and plans','By the time you arrive, I ___ preparing the room, so we can start immediately.','will have finished','will finished','will be finish','have finish','Завершение до будущего момента: will have + V3.'],
 ['Future and plans','Please wait here until the manager ___ back.','comes','will comes','came','is come','После until в придаточном будущего времени — Present Simple.'],
 ['Future and plans','We have agreed on a time and place. I ___ Leo at the station at six.','am meeting','meet yesterday','have met tomorrow','will meeting','Present Continuous подходит для конкретной согласованной встречи; остальные варианты грамматически неверны.'],
 ['Articles and prepositions','I need ___ information about the new timetable.','some','an','a few','many','Information — неисчисляемое существительное; some information без a/an.'],
 ['Articles and prepositions','She has been responsible ___ organising the event since March.','for','of','to','with','Устойчивое сочетание: responsible for + существительное или герундий.'],
 ['Articles and prepositions','We arrived in Rotterdam ___ the end of the afternoon.','at','on','to','by of','At the end of — в конце конкретного периода; in the end означает «в итоге».'],
 ['Articles and prepositions','He is ___ honest person, even when admitting a mistake costs him money.','an','a','some','one of','В honest буква h не произносится; артикль выбирается по первому звуку, поэтому an.'],
 ['Modals and conditionals','You ___ have paid for the ticket. I had already bought one for you.','needn’t','mustn’t','can’t to','should to','Needn’t have + V3: действие было выполнено, хотя в нём не было необходимости.'],
 ['Modals and conditionals','If we had checked the opening hours, we ___ the long walk for nothing.','would not have made','will not have made','did not make','would not made','Нереальное условие в прошлом: if + had V3, would have V3.'],
 ['Modals and conditionals','If I had taken that course last year, I ___ qualified for the job now.','would be','would have been yesterday','will be','had been now','Смешанное условие: причина в прошлом, гипотетический результат сейчас — would + V1.'],
 ['Modals and conditionals','You ___ have seen him at the office yesterday; he was abroad all week.','can’t','should','might definitely','need to','Can’t have + V3 — вывод о невозможности события в прошлом на основании фактов.'],
 ['Passive voice','The machines ___ right now, so production has temporarily stopped.','are being inspected','are inspecting by staff','have inspected','will inspected','Пассивный процесс сейчас: are being + V3.'],
 ['Passive voice','By the time the guests arrived, all the tables ___.','had been set','have set','had been setting by staff','were set them','Столы накрыли до другого момента в прошлом: had been + V3.'],
 ['Passive voice','The manager asked for the damaged item ___ immediately.','to be replaced','to replace it','being replace','be replacing','Ask for + объект + to be + V3: предмет должен быть заменён.'],
 ['Passive voice','The plan should ___ before anyone makes a final decision.','be discussed','discussed','be discussing by everyone','to be discussed','После should в пассиве: be + V3.'],
 ['Verb patterns and participles','I remember ___ the front door before we left.','locking','to locking','lock','locked it','Remember doing — помнить уже совершённое действие; remember to do — не забыть сделать.'],
 ['Verb patterns and participles','We stopped ___ some water because everyone was thirsty.','to buy','buy','to buying','bought','Stop to do — остановиться с целью сделать что-то; stop doing — прекратить действие.'],
 ['Verb patterns and participles','___ about the change in advance, the passengers found another route.','Having been told','Having told them','Have been told','Being tell','Пассажиров предупредили до выбора маршрута: совершенный пассивный причастный оборот.'],
 ['Verb patterns and participles','She avoided ___ a definite promise until she had checked the details.','making','to make','make','made','Avoid требует V-ing: avoided making.']

];
export const mixedGrammarBank = rows.map(([topic,prompt,answer,...rest],i)=>({id:`mixed-${i+1}`,topic,prompt,answer,choices:[answer,...rest.slice(0,3)],explanation:rest[3]}));
export function shuffled(items, random=Math.random){const copy=[...items];for(let i=copy.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;}
export function makeMixedRound(recent=[], random=Math.random){
 const prior=new Set(recent),groups=new Map();
 for(const q of mixedGrammarBank){if(!groups.has(q.topic))groups.set(q.topic,[]);groups.get(q.topic).push(q);}
 const picked=[...groups.values()].map(group=>shuffled(group.filter(q=>!prior.has(q.id)),random)[0]||shuffled(group,random)[0]);
 const remaining=mixedGrammarBank.filter(q=>!picked.includes(q));const extras=shuffled(remaining.filter(q=>!prior.has(q.id)),random);
 for(const q of [...extras,...shuffled(remaining,random)]){if(picked.length>=10)break;if(!picked.includes(q))picked.push(q);}
 return shuffled(picked,random).map(q=>({...q,choices:shuffled(q.choices,random)}));
}

export const mixedReviewLessons={
 'Present Simple / Continuous':'campaign-1-0','Present Perfect / Past Simple':'campaign-1-3',
 'Past Simple / Continuous / Perfect':'campaign-2-0','Future and plans':'campaign-1-2',
 'Articles and prepositions':'campaign-1-4','Modals and conditionals':'campaign-1-5',
 'Passive voice':'campaign-2-2','Verb patterns and participles':'campaign-2-4'
};
