// Local approximate word alignment. No language certification, network or XP.
export function wordsOf(s){return String(s).toLowerCase().replace(/[’‘]/g,"'").match(/[a-z0-9]+(?:'[a-z]+)?/g)||[];}
export function splitDictation(reference){return String(reference).trim().split(/(?<=[.!?])\s+|\r?\n+/).map(s=>s.trim()).filter(Boolean);}
export function alignWords(reference,attempt){
 const sentences=splitDictation(reference),groups=sentences.map((text,index)=>({index,text,missing:0,replaced:0,extra:0}));
 const a=[],owners=[];
 for(const group of groups){for(const word of wordsOf(group.text)){a.push(word);owners.push(group.index);}}
 const b=wordsOf(attempt).slice(0,500),d=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
 for(let i=0;i<=a.length;i++)d[i][0]=i;for(let j=0;j<=b.length;j++)d[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
 const parts=[],counts={missing:0,replaced:0,extra:0};let i=a.length,j=b.length;
 const count=(kind,owner)=>{counts[kind]++;if(groups[owner])groups[owner][kind]++;};
 while(i||j){
  if(i&&j&&d[i][j]===d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)){
   const same=a[i-1]===b[j-1];parts.push({kind:same?'good':'bad',text:same?a[i-1]:b[j-1]+' → '+a[i-1]});
   if(!same)count('replaced',owners[i-1]);i--;j--;
  }else if(i&&d[i][j]===d[i-1][j]+1){
   parts.push({kind:'missed',text:'[missing: '+a[i-1]+']'});count('missing',owners[i-1]);i--;
  }else{
   parts.push({kind:'bad',text:'[extra: '+b[j-1]+']'});
   // Extra words are mapped to the nearest following reference sentence, or the last sentence at the end.
   count('extra',owners[Math.min(i,a.length-1)]??0);j--;
  }
 }
 const focus=groups.map(g=>({...g,total:g.missing+g.replaced+g.extra})).filter(g=>g.total>0).sort((a,b)=>b.total-a.total||a.index-b.index);
 return {score:Math.max(0,Math.round(100*(1-d[a.length][b.length]/Math.max(1,a.length)))),parts:parts.reverse(),counts,focus};
}
