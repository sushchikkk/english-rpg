import test from 'node:test';
import assert from 'node:assert/strict';
import {productionEvidence} from '../production-evidence.js';

const date=(day,hour=12)=>new Date(2026,1,day,hour).toISOString();
const notes=(day,kind,type,stage)=>({
 created_at:date(day),record_type:type,content:'Practice',metadata:{kind,stage,review:'pending'}
});

test('writing and speaking use different journal evidence and calendar days',()=>{
 const revised=notes(10,'writing_quest','grammar','revision');
 const draft=notes(1,'writing_quest','grammar','draft');
 const roleplay=notes(10,'roleplay','speaking');
 const oral=notes(10,'world_oral','speaking');
 const notesOnly=notes(9,undefined,'speaking');
 const rows=[draft,notesOnly,roleplay,revised,oral,notes(10,'world_game','speaking'),
  notes(8,'campaign_practice','speaking'),notes(11,'writing_quest','grammar'),
  {...notes(10,'writing_quest','grammar'),created_at:date(10,20)}];
 const now=Date.parse(date(10,18));
 const writing=productionEvidence(rows,'writing','7',now);
 assert.deepEqual(writing.entries.map(entry=>entry.row),[revised]);
 assert.equal(writing.revisions,1);
 assert.equal(productionEvidence(rows,'writing','all',now).entries.length,2);
 const speaking=productionEvidence(rows,'speaking','7',now);
 assert.deepEqual(new Set(speaking.entries.map(entry=>entry.row)),new Set([roleplay,oral,notesOnly]));
 assert.equal(speaking.days,2);
 assert.equal(speaking.roleplays,1);
});
