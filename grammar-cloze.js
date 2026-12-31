// Original contextual gap-fill questions. Shared rotation for both grammar games.
const rows=[
 ['A2 · Present forms','The station café is usually quiet, but look at the queue! People ___ outside right now.','are queuing','are queue','queued','Today describes a temporary situation: are + -ing.'],
 ['A2 · Present forms','Mia takes the same bus every morning. It ___ at half past six.','leaves','is leaving','leave','A regular timetable uses Present Simple; it + leaves.'],
 ['A2 · Present forms','Please be quiet. The guide ___ the next stop right now.','is explaining','explains','explained','Right now indicates an action in progress: is explaining.'],
 ['A2 · Present forms','Leo ___ his phone at work. He always leaves it in his locker.','does not use','is not using','do not use','A repeated habit takes Present Simple; does not + base form.'],
 ['A2 · Present forms','I know you are busy today, but ___ you usually work on Saturdays?','do','are','did','Usually describes a habit; do + subject + base form.'],
 ['A2 · Present forms','The shops ___ open on Sundays in this village.','are not','do not','was not','Open is an adjective here; plural shops takes are not.'],
 ['A2–B1 · Past forms','We heard a strange noise while we ___ dinner.','were cooking','cook','have cooked','The longer background action was in progress: were cooking.'],
 ['A2–B1 · Past forms','Last Friday, the shop assistant ___ me the wrong receipt.','gave','has given','gives','Last Friday is a finished past time: gave.'],
 ['A2–B1 · Past forms','The bus had already left when we ___ at the stop.','arrived','have arrived','arrive','Arrived is the completed later event; had left is the earlier one.'],
 ['A2–B1 · Past forms','Did you ___ the jacket on before buying it yesterday?','try','tried','trying','After did, use the base form try.'],
 ['A2–B1 · Past forms','I ___ listening to the podcast when the phone rang.','was','have been','am','Was listening describes an action interrupted in the past.'],
 ['A2–B1 · Past forms','She could not enter her room because she ___ her key earlier that morning.','had lost','has lost','loses','Had lost makes the earlier past cause explicit.'],
 ['B1 · Perfect forms','I cannot show you the tickets yet. They ___ arrived in my inbox.','have not','did not','are not','Yet and the present result take have not + arrived.'],
 ['B1 · Perfect forms','We ___ in this apartment since September, and we still live here.','have lived','lived','are living','Since + starting point and continuing state: have lived.'],
 ['B1 · Perfect forms','He is exhausted because he ___ parcels continuously since nine this morning.','has been packing','packs','will pack','An ongoing recent activity with a present result: has been packing.'],
 ['B1 · Perfect forms','I ___ that shop yesterday, but it was already closed.','visited','have visited','have been visiting','Yesterday anchors the visit to a finished past time.'],
 ['B1 · Perfect forms','By the time the concert started, we ___ our seats.','had found','have found','are finding','The finding happened before another past event: had found.'],
 ['B1 · Perfect forms','This is the first time I ___ this kind of tea.','have tried','tried','am trying','This is the first time + Present Perfect describes experience up to now.'],
 ['A2–B1 · Articles & determiners','There is ___ umbrella under the seat. Did you leave it there?','an','a','many','Umbrella begins with a vowel sound; first mention uses an.'],
 ['A2–B1 · Articles & determiners','I ordered a lamp yesterday. ___ lamp arrived this morning.','The','A','An','The second mention refers to the same specific lamp: the.'],
 ['A2–B1 · Articles & determiners','There are not ___ seats left on the evening train.','many','much','a little','Seats are countable plural; many is appropriate.'],
 ['A2–B1 · Articles & determiners','How ___ luggage can we take on board?','much','many','few','Luggage is uncountable in English; use much.'],
 ['A2–B1 · Articles & determiners','I have ___ minutes before the shop closes. We can still go in.','a few','a little','much','A few + countable plural minutes means some time remains.'],
 ['A2–B1 · Articles & determiners','Both jackets look nice, but I can only afford ___.','one','some','much','One replaces one countable jacket.'],
 ['B1 · Modals & obligation','The sign says visitors must wear safety shoes. You ___ enter in sandals.','must not','do not have to','might','Must not expresses prohibition, unlike do not have to.'],
 ['B1 · Modals & obligation','The museum is free today, so we ___ buy tickets.','do not have to','must not','could not','There is no necessity; do not have to.'],
 ['B1 · Modals & obligation','I can see the lights are off and the doors are locked. The shop ___ be open now.','cannot','must','has to','Cannot expresses a strong negative deduction from the visible evidence.'],
 ['B1 · Modals & obligation','You look cold. You ___ put on another layer before we leave.','should','must to','have','Should + base form gives advice.'],
 ['B1 · Modals & obligation','The package is not here yet. It ___ arrive tomorrow; I am not sure.','might','must to','has','Might + arrive expresses uncertainty.'],
 ['B1 · Modals & obligation','When I was twelve, I ___ ride a bike without help.','could','can','will be able to','Could describes a past ability.'],
 ['B1 · Gerund & infinitive','I decided ___ the grey trousers rather than the black ones.','to buy','buying','buy','Decide is followed by to + infinitive.'],
 ['B1 · Gerund & infinitive','She avoids ___ her laptop on crowded trains.','using','to use','use','Avoid takes the -ing form.'],
 ['B1 · Gerund & infinitive','Would you mind ___ the window for a moment?','closing','to close','close','Would you mind + -ing is a polite request.'],
 ['B1 · Gerund & infinitive','We hope ___ an apartment closer to the city centre.','to find','finding','find','Hope takes to + infinitive.'],
 ['B1 · Gerund & infinitive','He finished ___ the invoice and then called his colleague.','checking','to check','check','Finish takes the -ing form.'],
 ['B1 · Gerund & infinitive','I can picture it clearly: I remember ___ the keys in my coat before leaving the house yesterday.','putting','to put','put','Remember + -ing recalls an earlier completed action.'],
 ['B1–B2 · Passive & relative','The old building ___ by lightning in 2018.','was damaged','damaged','has damaged','A past passive uses was + past participle.'],
 ['B1–B2 · Passive & relative','The parcel ___ at the moment. Please wait for confirmation.','is being weighed','weighs','was weighing','An ongoing passive requires is being + past participle.'],
 ['B1–B2 · Passive & relative','The employee ___ helped us yesterday works at reception.','who','whose','where','Who is the subject of a relative clause referring to a person.'],
 ['B1–B2 · Passive & relative','These are the headphones ___ cable I accidentally broke.','whose','who','where','Whose indicates the relationship to the cable.'],
 ['B1–B2 · Passive & relative','New orders ___ processed within two business days.','are','is','have','Processed is a past participle; plural orders takes are for a present passive.'],
 ['B1–B2 · Passive & relative','The room ___ we had our first lesson is on the second floor.','where','who','whose','Where introduces a relative clause describing a place.'],
 ['B1–B2 · Conditionals & connectors','If you ___ the order before noon, it will leave today.','place','will place','placed','First conditional: present form in the if-clause.'],
 ['B1–B2 · Conditionals & connectors','If I had more space, I ___ a larger desk.','would buy','will buy','had bought','Second conditional expresses a hypothetical present with would + infinitive.'],
 ['B1–B2 · Conditionals & connectors','If she had saved the address, she ___ found us more quickly.','would have','will have','would','Third conditional: would have + past participle found.'],
 ['B1–B2 · Conditionals & connectors','___ the rain was heavy, the match went ahead.','Although','Because of','Despite of','Although introduces a full contrast clause.'],
 ['B1–B2 · Conditionals & connectors','You will miss the bus ___ you leave now.','unless','although','despite','Unless means if you do not.'],
 ['B1–B2 · Conditionals & connectors','The road was closed, ___ we took a different route.','so','although','unless','So introduces the result of the road closure.']
];
// Correct answer is the only acceptable option in each given context.
export const clozeBank=rows.map(([topic,prompt,answer,b,c,explanation],i)=>({id:'grammar-cloze-'+(i+1),topic,prompt,answer,choices:[answer,b,c],explanation}));
function shuffle(values,rng){const list=[...values];for(let i=list.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;}
// Match each topic to existing campaign material; combined topics have two review routes.
export const clozeReviewLessons={
 'A2 · Present forms':['campaign-1-0'],
 'A2–B1 · Past forms':['campaign-2-0'],
 'B1 · Perfect forms':['campaign-1-3'],
 'A2–B1 · Articles & determiners':['campaign-1-4'],
 'B1 · Modals & obligation':['campaign-1-5'],
 'B1 · Gerund & infinitive':['campaign-1-8'],
 'B1–B2 · Passive & relative':['campaign-2-2','campaign-2-4'],
 'B1–B2 · Conditionals & connectors':['campaign-2-1','campaign-1-7']
};
export function makeClozeRound(history=[],size=8,rng=Math.random){
 const recent=new Map();for(const id of history)if(!recent.has(id))recent.set(id,recent.size);
 const fresh=shuffle(clozeBank.filter(q=>!recent.has(q.id)),rng);
 const old=clozeBank.filter(q=>recent.has(q.id)).sort((a,b)=>recent.get(b.id)-recent.get(a.id));
 const pick=[],topics=new Set();
 // Do not touch previously seen questions until all remaining new ones fit.
 for(const pool of [fresh,old]){
  for(const q of pool)if(pick.length<size&&!topics.has(q.topic)){pick.push(q);topics.add(q.topic);}
  for(const q of pool)if(pick.length<size&&!pick.includes(q))pick.push(q);
 }
 return shuffle(pick,rng).map(q=>({...q,choices:shuffle(q.choices,rng)}));
}
