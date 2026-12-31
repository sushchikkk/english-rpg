// Original listening drills; stable IDs preserve saved selection history.
import {worldGameData} from './world-skills-games.js';
const extra=[
 ["I'll pick up the parcel after work.","Сокращение I'll и фразовый глагол pick up."],
 ["The last bus leaves at half past nine.","Время, Present Simple для расписания."],
 ["Have you got any smaller coins?","Вопрос с have got; any в вопросе."],
 ["There isn't enough room in my bag.","Отрицание there is, enough перед существительным."],
 ["These trousers are a little too long.","Множественное число trousers, too long."],
 ["Could we have the bill, please?","Вежливая просьба с could."],
 ["My keys must be somewhere near the door.","Must для уверенного предположения."],
 ["We used to walk here every afternoon.","Used to — прошлая привычка."],
 ["You don't have to print the ticket.","Don't have to — отсутствие необходимости."],
 ["The lights went out while I was reading.","Past Simple и Past Continuous."],
 ["I haven't heard from them since Monday.","Present Perfect с since."],
 ["She told me not to wait outside.","Косвенное распоряжение с not to."],
 ["Let me know when you get there.","Present Simple после when о будущем."],
 ["We were supposed to meet at the entrance.","Be supposed to — договорённость."],
 ["I'm getting used to the colder weather.","Get used to + существительное."],
 ["I'd forgotten to charge my headphones.","Past Perfect, сокращение I'd = I had."],
 ["He ended up taking a different route.","End up + форма -ing."],
 ["It's worth checking the opening hours first.","Worth + форма -ing."],
 ["She couldn't figure out why it was locked.","Косвенный вопрос, порядок утверждения."],
 ["Unless the price drops, I'll wait until next month.","Unless — если не."],
 ["The jacket would have fitted me if it had been shorter.","Третий тип условного предложения."],
 ["I regret not asking for a receipt.","Regret + -ing о прошлом."],
 ["The room had already been cleaned when we arrived.","Past Perfect Passive."],
 ["The more I practise, the easier it becomes.","Сравнительная конструкция the more … the easier."],
 ["If I'd known about the delay, I would've stayed home.","Два сокращения в третьем условном."],
 ["Despite feeling exhausted, she finished the shift.","Despite + форма -ing."],
 ["Not until the next morning did he notice the mistake.","Инверсия после вынесенного not until."],
 ["Having missed the first bus, we decided to walk.","Причастный оборот о предшествующем действии."],
 ["What worries me most is how little time we have.","What-clause в роли подлежащего."],
 ["I'd appreciate it if you could confirm the address.","Вежливый условный запрос."],
 ["The decision was made before the figures were checked.","Два пассивных оборота в прошлом."],
 ["It's unlikely that the offer will still be available.","Оценка вероятности."],
 ["The explanation doesn't account for all the evidence.","Account for — объяснять."],
 ["Had we checked the map first, we'd have avoided the detour.","Инверсия в третьем условном."],
 ["The report draws a distinction between correlation and causation.","Формальный глагол draw a distinction."],
 ["Much as I admire the idea, I'm not convinced it will work.","Much as — уступка."],
 ["The findings should be interpreted with some caution.","Модальный пассив, формальное предостережение."],
 ["Whether the proposal is viable remains to be seen.","Whether-clause, устойчивое remains to be seen."]
];
export const echoBank=[...worldGameData.dictation,...extra].map(([answer,explanation],index)=>({id:'echo-'+(index+1),prompt:'Прослушай фразу и запиши услышанное.',answer,explanation}));
export function makeEchoRound(history=[],rng=Math.random){
 const recency=new Map();
 for(const id of history)if(!recency.has(id))recency.set(id,recency.size);
 const fresh=echoBank.filter(q=>!recency.has(q.id));
 for(let i=fresh.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[fresh[i],fresh[j]]=[fresh[j],fresh[i]];}
 const old=echoBank.filter(q=>recency.has(q.id)).sort((a,b)=>recency.get(b.id)-recency.get(a.id));
 return [...fresh,...old].slice(0,8);
}

// Word alignment for feedback, not scoring. Same normalization as dictation.
// Cap very large pasted answers so feedback cannot create an unbounded matrix.
export function compareEchoWords(expected, actual){
 const words=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?;:,]/g,'').trim().split(/\s+/).filter(Boolean);
 const a=words(expected),raw=words(actual),b=raw.slice(0,Math.max(128,a.length*3));
 const rows=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1));
 for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)rows[i][j]=a[i]===b[j]?1+rows[i+1][j+1]:Math.max(rows[i+1][j],rows[i][j+1]);
 let i=0,j=0;const missing=[],extra=[];
 while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;}else if(rows[i+1][j]>=rows[i][j+1])missing.push(a[i++]);else extra.push(b[j++]);}
 return {missing:[...missing,...a.slice(i)],extra:[...extra,...b.slice(j),...(raw.length>b.length?['…']:[])]};
}
