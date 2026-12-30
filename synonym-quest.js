// Original contextual paraphrase questions. Each option explains the marked
// expression in this sentence, not every possible dictionary meaning.
const rows=[
 ['The train was [packed], so we had to stand.','very crowded','very clean','almost empty','Packed here means full of people, not packed into a box.','Переполненный; здесь не «упакованный».'],
 ['Can you [pick up] the parcel on your way home?','collect','open','send back','Pick up here means collect something from a place.','Забрать посылку.'],
 ['We [ran out of] milk this morning.','had no milk left','bought more milk','spilled all the milk','Run out of = use all of a supply.','Молоко закончилось.'],
 ['I had to [put off] the appointment until Friday.','postpone','cancel permanently','attend early','Put off means arrange for a later time.','Перенести на более поздний срок.'],
 ['The jacket is [affordable] on my budget.','not too expensive','hard to find','made of leather','Affordable refers to the price you can manage.','Доступный по цене.'],
 ['The shop is [nearby]; it is only a two-minute walk.','close','closed','busy','Nearby describes a short distance.','Поблизости.'],
 ['The manager asked us to [leave out] the last box.','omit','deliver','repair','Leave out means not include.','Не включать, пропустить.'],
 ['We [got stuck] in traffic for forty minutes.','could not move forward','found a faster route','arrived ahead of time','Get stuck = be unable to continue.','Застрять в пробке.'],
 ['I need to [figure out] how this ticket works.','understand','purchase','hide','Figure out means discover or understand through thought.','Разобраться.'],
 ['She eventually [settled in] and felt at home.','became comfortable there','moved away','paid a debt','Settle in means become accustomed to a new place.','Освоиться.'],
 ['We [ended up] eating at home when the restaurant closed.','finally found ourselves','planned from the start on','refused to consider','End up describes the eventual result, often unplanned.','В итоге, неожиданно для себя.'],
 ['The seller [turned down] my offer of €30.','rejected','accepted','increased','Turn down an offer = reject it.','Отклонить предложение.'],
 ['The instructions were [straightforward], so I needed no help.','easy to understand','intentionally misleading','extremely lengthy','Straightforward means clear and uncomplicated.','Понятный, несложный.'],
 ['I [came across] a rare edition in a second-hand bookshop.','found by chance','ordered in advance','returned','Come across here means encounter unexpectedly.','Случайно наткнуться.'],
 ['The black coat is [out of stock] in my size.','not currently available','on a special offer','too large','Out of stock = unavailable for sale at present.','Нет в наличии.'],
 ['He gave a [brief] explanation before the lesson started.','short','angry','incorrect','Brief refers to duration or amount of detail.','Краткий.'],
 ['The bus was cancelled, so we had to [make a detour].','take a different route','remain in the same place','buy a return ticket','A detour is an indirect route around a problem.','Сделать объезд.'],
 ['The jacket [looks worn out]; the seams are coming apart.','appears damaged from use','appears brand new','appears too formal','Worn out describes something damaged by long use.','Изношенный.'],
 ['Her reply was [vague], with no exact dates or prices.','not specific','very detailed','unusually polite','Vague means not clear or precise.','Расплывчатый.'],
 ['We need to [keep track of] our weekly spending.','record and monitor','stop completely','increase','Keep track of means maintain awareness or records.','Отслеживать.'],
 ['The evidence was [misleading]; it gave us the wrong impression.','likely to cause misunderstanding','completely accurate','impossible to read','Misleading information leads someone toward a wrong understanding.','Вводящий в заблуждение.'],
 ['The landlord said the deposit was [refundable] if we left the room in good condition.','able to be paid back','required every week','included in the rent','Refundable means the money can be returned.','Подлежащий возврату.'],
 ['It took me a few days to [get the hang of] the new app.','learn how to use','forget about','replace','Get the hang of means become able to use or do something.','Освоить, понять принцип.'],
 ['I was [reluctant] to accept the offer without a written contract.','unwilling','eager','obliged','Reluctant suggests hesitation or unwillingness.','Неохотно настроенный.'],
 ['The hotel was [fully booked] during the festival.','had no rooms available','was being renovated','was offering discounts','Fully booked means all available places are reserved.','Все места забронированы.'],
 ['The extra fees [add up] over the course of a month.','accumulate','disappear','are reimbursed','Add up here means form a larger total over time.','Накапливаться.'],
 ['We were [short of] time, so we skipped the second shop.','lacking','wasting','saving','Short of time means not having enough time.','Не хватало времени.'],
 ['The new plan is [feasible] if everyone agrees to help.','possible to carry out','already completed','unnecessarily costly','Feasible refers to practical possibility.','Осуществимый.'],
 ['The instructions [rule out] using a damaged cable.','exclude','recommend','require','Rule out means eliminate a possibility.','Исключать.'],
 ['The shop [does away with] unnecessary packaging.','gets rid of','adds more','charges separately for','Do away with means remove something no longer needed.','Устранять, избавляться от.'],
 ['She [took advantage of] the free training offered at work.','made good use of','complained about','was denied','Take advantage of an opportunity means use it beneficially.','Воспользоваться возможностью.'],
 ['The service [fell short of] our expectations.','failed to meet','greatly exceeded','exactly matched','Fall short of means be less than required or expected.','Не оправдать ожиданий.'],
 ['The difference in cost is [negligible], only two cents.','too small to matter','unpredictable','substantial','Negligible = small enough to disregard.','Незначительный.'],
 ['The supplier [accounted for] the missing items in the report.','explained','ordered','discarded','Account for here means provide an explanation.','Объяснить, указать причину.'],
 ['The final decision [hinges on] whether the room is available.','depends on','is unrelated to','took place before','Hinge on means depend critically on something.','Зависеть от.'],
 ['Her account of the event was [consistent] with the receipts.','in agreement','in conflict','unrelated','Consistent with means compatible with supporting evidence.','Согласующийся с.'],
 ['We should [weigh up] the pros and cons before signing.','consider carefully','ignore completely','list without comparing','Weigh up means assess alternatives or competing factors.','Взвесить, оценить.'],
 ['The late delivery was [attributed to] a transport strike.','explained as being caused by','scheduled in anticipation of','unaffected by','Attribute an event to a cause = regard that cause as responsible.','Объяснили забастовкой.'],
 ['The extra cost is [offset] by much cheaper transport.','balanced out','made larger','paid in advance','Offset means counterbalance a disadvantage.','Компенсируется.'],
 ['The two estimates [are at odds with] each other.','contradict','support','repeat','Be at odds with means disagree or conflict.','Противоречат друг другу.']
];
// Default practice is eight questions. The loaded journal stores answered IDs;
// recent rounds also prevent immediate repeats within a session.
export const synonymBank=rows.map(([prompt,answer,b,c,detail,translation],i)=>({id:'synonym-'+(i+1),prompt,answer,options:[answer,b,c],explanation:detail+' '+translation}));
function shuffle(items,rng){const list=[...items];for(let i=list.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;}
export function makeSynonymRound(history=[],rng=Math.random){
 const recency=new Map();for(const id of history)if(!recency.has(id))recency.set(id,recency.size);
 const fresh=shuffle(synonymBank.filter(q=>!recency.has(q.id)),rng);
 const old=synonymBank.filter(q=>recency.has(q.id)).sort((a,b)=>recency.get(b.id)-recency.get(a.id));
 return [...fresh,...old].slice(0,8).map(q=>({...q,choices:shuffle(q.options,rng)}));
}
