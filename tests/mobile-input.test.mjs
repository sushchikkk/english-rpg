import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('mobile text entry has a readable font without disabling manual zoom',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const viewport=html.match(/<meta name="viewport" content="([^"]+)"/)?.[1];
 assert.ok(viewport?.includes('width=device-width'));assert.doesNotMatch(viewport,/user-scalable=no|maximum-scale/i);
 const rule=html.match(/@media\(max-width:760px\)\{\s*(input:not\(\[type=checkbox\]\)[^{]+)\{([^}]+)\}/);
 assert.ok(rule);for(const type of ['radio','range','button','submit','reset','file','color'])assert.ok(rule[1].includes(':not([type='+type+'])'));
 assert.match(rule[1],/textarea,select/);assert.match(rule[2],/font-size:16px!important/);assert.match(rule[2],/max-width:100%/);
});
