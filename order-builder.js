// Original contextual sentence-order practice. Local formative evidence only.
const rows=[
 ['A2 · Adverbs of frequency','Мой сосед редко пользуется лифтом.','My neighbour rarely uses the lift.','Частотное наречие обычно ставится перед смысловым глаголом.'],
 ['A2 · Adverbs of frequency','Она часто забывает свой зонт.','She often forgets her umbrella.','Often обычно стоит после подлежащего, перед forgets.'],
 ['A2 · Adverbs of frequency','Наш магазин обычно открыт по воскресеньям.','Our shop is usually open on Sundays.','С be наречие частоты идёт после is.'],
 ['A2 · Adverbs of frequency','Мы никогда не опаздывали на эту встречу.','We have never been late for this meeting.','Never ставится между have и третьей формой been.'],
 ['A2 · Adverbs of frequency','Он почти никогда не пьёт кофе дома.','He hardly ever drinks coffee at home.','Hardly ever составляет единое смысловое наречие перед drinks.'],
 ['A2 · Adverbs of frequency','Я всегда проверяю цену перед оплатой.','I always check the price before paying.','Always ставится перед check; before paying обозначает время.'],
 ['A2 · Direct questions','Когда открывается книжный магазин?','When does the bookshop open?','Wh-word + does + подлежащее + начальная форма open.'],
 ['A2 · Direct questions','Почему ты выбрал эту пару обуви?','Why did you choose this pair of shoes?','После did используется choose, а не chose.'],
 ['A2 · Direct questions','Как долго она здесь живёт?','How long has she lived here?','How long + has + подлежащее + lived, когда состояние продолжается.'],
 ['A2 · Direct questions','Кто оставил ключи на столе?','Who left the keys on the table?','Who — подлежащее; вспомогательный did не нужен.'],
 ['A2 · Direct questions','Где мы можем купить билеты?','Where can we buy tickets?','Модальный can перед подлежащим, buy в начальной форме.'],
 ['A2 · Direct questions','Чей это рюкзак?','Whose backpack is this?','Whose + существительное, затем is и this.'],
 ['A2 · Negatives','Я не понимал это правило до вчерашнего дня.','I did not understand this rule until yesterday.','Did not + начальная форма understand; until указывает предел времени.'],
 ['A2 · Negatives','Они ещё не получили письмо.','They have not received the email yet.','Have not + received; yet обычно в конце отрицания.'],
 ['A2 · Negatives','Мы не должны забывать про последнюю пересадку.','We must not forget the last connection.','Not ставится после must, затем forget.'],
 ['A2 · Negatives','У неё на работе нет своего шкафчика.','She does not have her own locker at work.','Does not + have: окончание -s несёт does.'],
 ['A2 · Negatives','Сейчас автобус не едет в центр.','The bus is not going to the centre now.','Is not + going: отрицание Present Continuous.'],
 ['A2 · Negatives','Мне не пришлось платить за доставку.','I did not have to pay for delivery.','Did not have to означает отсутствие необходимости.'],
 ['B1 · Indirect questions','Ты знаешь, где находится ближайший банкомат?','Do you know where the nearest cash machine is?','После where в косвенном вопросе прямой порядок: the machine is.'],
 ['B1 · Indirect questions','Скажите, пожалуйста, сколько стоит доставка.','Please tell me how much delivery costs.','How much delivery costs — подлежащее delivery перед costs.'],
 ['B1 · Indirect questions','Я не знаю, почему они отменили поездку.','I do not know why they cancelled the trip.','Внутри why-clause порядок утверждения.'],
 ['B1 · Indirect questions','Не мог бы ты объяснить, как работает этот замок?','Could you explain how this lock works?','How this lock works, без вспомогательного does в косвенном вопросе.'],
 ['B1 · Indirect questions','Интересно, когда начинается смена.','I wonder when the shift begins.','Wonder вводит косвенный вопрос; the shift begins.'],
 ['B1 · Indirect questions','Она спросила, где я нашёл эту книгу.','She asked where I had found the book.','После where — I had found; это вопрос в пересказе.'],
 ['B1 · Passive voice','Мою посылку уже доставили.','My parcel has already been delivered.','Has + already + been + delivered: результат в настоящем.'],
 ['B1 · Passive voice','Новые расписания публикуют каждую неделю.','New timetables are published every week.','Are + published: пассив настоящего времени.'],
 ['B1 · Passive voice','Куртку сделали из переработанного материала.','The jacket was made from recycled material.','Was + made; from описывает исходный материал.'],
 ['B1 · Passive voice','Платёж можно отменить в приложении.','The payment can be cancelled in the app.','Can + be + cancelled: пассив после модального глагола.'],
 ['B1 · Passive voice','Квитанции будут отправлены по электронной почте.','The receipts will be sent by email.','Will be + sent обозначает будущее пассивное действие.'],
 ['B1 · Passive voice','Документ в данный момент проверяется.','The document is currently being checked.','Is being checked — пассив продолжающегося действия.'],
 ['B1 · Relative clauses','Я выбрал магазин, который принимает мою карту.','I chose a shop that accepts my card.','That-clause стоит сразу после существительного shop.'],
 ['B1 · Relative clauses','Это адрес, который мы получили вчера.','This is the address that we received yesterday.','That относится к address; we received — обычный порядок.'],
 ['B1 · Relative clauses','Человек, который дал нам карту, был очень дружелюбным.','The person who gave us the map was very friendly.','Who вводит определение к person, основной глагол — was.'],
 ['B1 · Relative clauses','Мы нашли комнату, окна которой выходят на реку.','We found a room whose windows face the river.','Whose связывает room и windows.'],
 ['B1 · Relative clauses','Это причина, по которой я вернулся.','This is the reason why I came back.','Why-clause уточняет reason.'],
 ['B1 · Relative clauses','Я помню день, когда мы приехали.','I remember the day when we arrived.','When-clause уточняет существительное day.'],
 ['B1–B2 · Conditionals','Если автобус опоздает, мы поедем на поезде.','If the bus is late, we will take the train.','В if-clause настоящая форма is, в результате will take.','We will take the train if the bus is late.'],
 ['B1–B2 · Conditionals','Я бы купил эту куртку, если бы она стоила дешевле.','I would buy this jacket if it cost less.','Would buy + if + Past Simple cost.'],
 ['B1–B2 · Conditionals','Если бы я знал адрес, я бы позвонил раньше.','If I had known the address, I would have called earlier.','Had known + would have called описывают нереализованное прошлое.','I would have called earlier if I had known the address.'],
 ['B1–B2 · Conditionals','Если ты сохранишь чек, ты сможешь вернуть товар.','If you keep the receipt, you can return the item.','Keep в условии, can return в результате.','You can return the item if you keep the receipt.'],
 ['B1–B2 · Conditionals','Если бы погода была лучше, мы бы гуляли дольше.','If the weather were better, we would walk for longer.','Were + would walk в воображаемой ситуации.','We would walk for longer if the weather were better.'],
 ['B1–B2 · Conditionals','Мы не успеем, если не выйдем сейчас.','We will not arrive on time unless we leave now.','Unless = if not; отдельное not в условии не требуется.'],
 ['B2 · Participle clauses','Закончив смену, он приготовил ужин.','Having finished his shift, he cooked dinner.','Having + V3 показывает более раннее действие того же подлежащего.','He cooked dinner having finished his shift.'],
 ['B2 · Participle clauses','Читая инструкцию, я заметил важную деталь.','Reading the instructions, I noticed an important detail.','Reading описывает сопутствующее действие подлежащего I.','I noticed an important detail reading the instructions.'],
 ['B2 · Participle clauses','Окружённое деревьями, здание выглядело скрытым.','Surrounded by trees, the building looked hidden.','Surrounded — пассивное определение к the building.'],
 ['B2 · Participle clauses','Не найдя нужного размера, она ушла из магазина.','Not having found the right size, she left the shop.','Not having found — отрицательное более раннее действие.'],
 ['B2 · Participle clauses','Получив подтверждение, мы купили билеты.','Having received confirmation, we bought the tickets.','Having received предшествует bought, подлежащее одно — we.','We bought the tickets having received confirmation.'],
 ['B2 · Participle clauses','Не зная маршрута, я спросил водителя.','Not knowing the route, I asked the driver.','Not knowing объясняет причину действия I asked.','I asked the driver not knowing the route.']
];
const normalize=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?;:,]/g,'').trim().replace(/\s+/g,' ');
export const orderReviewLessons={
 'A2 · Adverbs of frequency':'campaign-1-0','A2 · Direct questions':'campaign-0-4','A2 · Negatives':'campaign-1-0',
 'B1 · Indirect questions':'campaign-2-3','B1 · Passive voice':'campaign-2-2','B1 · Relative clauses':'campaign-2-4',
 'B1–B2 · Conditionals':'campaign-2-1','B2 · Participle clauses':'campaign-2-4'
};
export const orderBank=rows.map(([topic,prompt,answer,explanation,...alternatives],i)=>({id:'order-builder-'+(i+1),topic,prompt,answer,explanation,alternatives}));
function shuffle(values,rng){const list=[...values];for(let i=list.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;}
export function makeOrderRound(history=[],rng=Math.random){
 const recency=new Map();for(const id of history)if(!recency.has(id))recency.set(id,recency.size);
 const fresh=shuffle(orderBank.filter(q=>!recency.has(q.id)),rng);
 const old=orderBank.filter(q=>recency.has(q.id)).sort((a,b)=>recency.get(b.id)-recency.get(a.id));
 return [...fresh,...old].slice(0,8).map(q=>{
  const words=q.answer.split(' '),tokens=shuffle(words.map((word,id)=>({word,id})),rng);
  if(tokens.every((t,i)=>t.id===i))tokens.push(tokens.shift());
  return {...q,tokens};
 });
}
export function matchesOrder(question,input){const normalized=normalize(input);return [question.answer,...question.alternatives].some(answer=>normalize(answer)===normalized);}
