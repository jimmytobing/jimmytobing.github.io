// Coverage gate for the original Markdown snapshot, with deliberate Day 03/04 reorder.
// node v2/tests/verify-md-coverage.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname,resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
const read=p=>readFileSync(join(root,p),'utf8');
const md=read('v2/sources/itinerary-original.md');
const days=Array.from({length:8},(_,i)=>JSON.parse(read('v2/data/day-'+String(i+1).padStart(2,'0')+'.json')));
const lines=md.split(/\r?\n/);
const originalDays=[];
for(let i=0;i<lines.length;i++){
 const m=lines[i].match(/^# \*\*DAY ([1-8])\b/);if(!m)continue;
 let end=i+1;while(end<lines.length&&!/^# \*\*DAY [1-8]\b/.test(lines[end])&&!/^# \*\*03\. Family food guide/.test(lines[end]))end++;
 const section=lines.slice(i,end);
 const heads=section.filter(s=>/^## \*\*.*\*\*$/.test(s)).map(s=>s.replace(/^## \*\*/,'').replace(/\*\*$/,''));
 const groups=heads.slice(1).filter(s=>/^\d+\.\s/.test(s)).map(s=>s.replace(/^\d+\.\s*/,''));
 originalDays.push({day:Number(m[1]),title:heads[0],groups});
}
assert.equal(originalDays.length,8,'Original Markdown day headings are incomplete');
const plan=new Map([[1,1],[2,2],[3,4],[4,3],[5,5],[6,6],[7,7],[8,8]]);
let headings=0;
for(const original of originalDays){
 const active=days[plan.get(original.day)-1];
 assert.equal(active.title,original.title,'Markdown day title mismatch: original Day '+original.day);
 const actual=active.groups.map(g=>g.title).filter(Boolean);
 if(original.day===1)assert.deepEqual(actual,['Jakarta → Singapore → Tokyo'],'Day 01 subheading missing');
 else assert.deepEqual(actual,original.groups,'Markdown group mismatch: original Day '+original.day);
 headings+=actual.length;
}
assert.equal(days[0].groups[0].title,'Jakarta → Singapore → Tokyo');
assert.ok(days[7].groups.every(g=>!g.title),'No invented session heading on Day 08');
const group=(d,index)=>days[d-1].groups[index-1];
const activity=(d,id)=>{const v=days[d-1].activities.find(a=>a.id===id);assert.ok(v,'Missing POI '+id);return v};
const titles=g=>g.narrative.records.map(r=>r.title).filter(Boolean);
const shibuya=group(2,5);
for(const title of ['[Shibuya] SHIBUYA109','[Shibuya] MIYASHITA PARK','Shopping guide khusus Vina','Sunscreen Jepang','Skincare','Makeup','Oleh-oleh']){
 assert.ok(md.includes(title),'POI / guide absent from source Markdown: '+title);
 assert.ok(titles(shibuya).includes(title),'Shared guidance missing from Shibuya group: '+title);
}
for(const id of ['s14-17','s14-19'])for(const r of activity(2,id).narrative.records){
 assert.ok(!['[Shibuya] SHIBUYA109','[Shibuya] MIYASHITA PARK','Shopping guide khusus Vina','Sunscreen Jepang','Skincare','Makeup','Oleh-oleh'].includes(r.title),'Shared Shibuya content duplicated in a destination');
}
const azuma=group(5,4).narrative.records.find(r=>/Azumabashi/.test(r.title||''));
assert.ok(azuma&&azuma.status==='optional','Azumabashi must be an explicitly optional group POI');
const kam=activity(5,'s17-14').narrative.records.flatMap(r=>r.blocks).filter(b=>b.type==='paragraph').map(b=>b.text);
assert.ok(kam.some(t=>t.includes('lentera merah besar Kaminarimon')),'Destination-specific photo advice was moved away from Kaminarimon');
assert.equal(activity(3,'s15-4').narrative.records.find(r=>r.id==='topic-5')?.status,'optional-photo-spot');
assert.ok(titles(group(4,1)).includes('Imperial Palace / taman kekaisaran'));
const historical=group(3,4);
assert.ok(!historical.activityIds.length&&historical.narrative.records.some(r=>r.status==='historical'&&r.blocks.some(b=>b.text?.includes('27 menit'))),'Historical Kawaguchiko details absent');
const person=JSON.stringify(activity(5,'s17-13').narrative);
assert.ok(person.includes('¥3.300–4.500')&&person.includes('Ayah tidak menyewa'),'Unique rental price breakdown absent');
const tax=group(7,2).checklist;
assert.ok(tax&&tax.items.length===6,'Tax-free checklist must have six referenced items');
const tasks=new Map(days.flatMap(d=>d.activities.flatMap(a=>a.tasks.map(t=>[t.id,t]))));
const checklistTexts=[];
for(const ref of tax.items){const t=tasks.get(ref.taskId);assert.ok(t?.editorialNotes?.[ref.noteIndex],'Broken checklist note reference '+ref.id);checklistTexts.push(t.editorialNotes[ref.noteIndex])}
for(const expected of ['Bawa paspor asli saat berbelanja','Pastikan toko mengikuti program tax-free','Simpan bukti pembelian dan informasi refund','Jangan menghabiskan barang yang perlu diekspor selama masih di Jepang','Susun kosmetik agar mudah diperiksa','Lakukan Customs Confirmation sebelum menyerahkan bagasi']){
 assert.ok(md.includes(expected),'Original checklist text missing in Markdown');
 assert.ok(checklistTexts.includes(expected),'Original checklist item was not restored');
}
assert.ok(JSON.stringify(days[6].narrative).includes('21 jam 35 menit'),'Original Singapore layover duration missing');
assert.ok(JSON.stringify(days[6].narrative).includes('S$287–492'),'Original Singapore estimate missing');
assert.ok(JSON.stringify(days[7].narrative).includes('koper berisi oleh-oleh'),'Unique original closing missing');
const normalize=s=>String(s).replace(/\s+/g,' ').trim().toLowerCase();
let total=0;
for(const d of days){
 const paragraphs=[d,...d.groups,...d.activities].flatMap(o=>(o.narrative?.records||[]).flatMap(r=>r.blocks.filter(b=>b.type==='paragraph').map(b=>normalize(b.text))));
 assert.equal(new Set(paragraphs).size,paragraphs.length,'Exact narrative paragraph repeated on Day '+d.day);
 assert.ok(!paragraphs.some(t=>/^#{2,6}\s+\d+\.\s/.test(t)),'Source group heading embedded in paragraph Day '+d.day);
 total+=paragraphs.length;
}
const xp=read('v2/src/xperince.js'),pages=read('v2/src/pages.js'),storage=read('v2/src/storage.js');
assert.ok(xp.includes('narrativeStatusLabels')&&xp.includes('PhotoAttribution')&&xp.includes('GroupChecklist'),'New narrative/credit/checklist templates disconnected');
assert.ok(pages.includes('GroupChecklist')&&pages.includes('editorialNotesForView'),'Checklist/itinerary not synced with group references');
assert.ok(storage.includes('g.checklist?.items'),'Checklist progress not backed up');
console.log('PASS: '+JSON.stringify({originalDays:8,markdownSessionHeadings:headings,deliberateSwap:'original 3→active 4; original 4→active 3',paragraphsWithNoExactDuplicates:total,taxFreeChecklistReferences:tax.items.length,distinctShibuyaGroupRecords:shibuya.narrative.records.length}));
