// Timer tracks a local practice session, not verified speaking time or XP.
export const speakingDuration=value=>value===900?900:600;
export function restoreSpeakingTimer(draft={}){
 const durationSeconds=speakingDuration(draft?.durationSeconds);
 // Older drafts had a ten-minute cap. A new draft may keep its actual elapsed
 // time when the learner changes the next planned duration from 15 to 10.
 const max=draft?.durationSeconds===600||draft?.durationSeconds===900?900:600;
 const elapsed=Number.isInteger(draft?.elapsed)?Math.max(0,Math.min(max,draft.elapsed)):0;
 return {durationSeconds,elapsed};
}
export function speakingElapsed(started,now,durationSeconds){
 if(!Number.isFinite(started)||!Number.isFinite(now))return 0;
 return Math.min(speakingDuration(durationSeconds),Math.max(0,Math.floor((now-started)/1000)));
}
export const speakingClockText=seconds=>String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
