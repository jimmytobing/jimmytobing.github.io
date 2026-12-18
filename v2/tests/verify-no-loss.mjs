// Integrity regression gate. Run from a full Git checkout:
// node v2/tests/verify-no-loss.mjs
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
const baseline='af1f00f177bbecd726f801a873ee7602597022cf';
const paths=Array.from({length:8},(_,i)=>'v2/data/day-'+String(i+1).padStart(2,'0')+'.json');
const current=paths.map(p=>JSON.parse(readFileSync(join(root,p),'utf8')));
const old=paths.map(p=>JSON.parse(execFileSync('git',['show',baseline+':'+p],{cwd:root,encoding:'utf8'})));
const migrated=new Set(['s13-0-0','s13-1-1','s13-2-0','s13-2-1','s13-3-4','s13-4-1','s16-15-2','s16-6-1','s17-9-1','s18-4-0','s19-4-1','s19-5-1','s19-5-3','s20-4-1']);
function inventory(days){const activities=days.flatMap(d=>d.activities),records=days.flatMap(d=>[d,...d.groups,...d.activities].flatMap(o=>o.narrative?.records||[]));return {activities,tasks:activities.flatMap(a=>a.tasks),photos:records.flatMap(r=>r.blocks.filter(b=>b.type==='photos').flatMap(b=>b.items||[])),blocks:records.flatMap(r=>r.blocks.filter(b=>b.type!=='photos')),titles:records.map(r=>r.title).filter(Boolean),headings:days.flatMap(d=>d.groups.map(g=>g.title))}}
function counts(xs){const m=new Map();for(const x of xs){const s=JSON.stringify(x);m.set(s,(m.get(s)||0)+1)}return [...m].sort()}
function same(a,b,label){assert.deepEqual(counts(a),counts(b),label)}
function containsAll(a,b,label){const old=new Map(counts(a)),now=new Map(counts(b));for(const [key,n] of old)assert.ok((now.get(key)||0)>=n,label+': missing '+key.slice(0,160))}
function unique(xs){return [...new Set(xs.map(x=>JSON.stringify(x)))].sort()}
const a=inventory(old),z=inventory(current);
assert.equal(current.length,8);assert.equal(z.tasks.length,376);
assert.equal(new Set(z.tasks.map(t=>t.id)).size,z.tasks.length);
assert.equal(current.reduce((n,d)=>n+d.groups.length,0),34);
for(const d of current){
	assert.deepEqual(d.groups.flatMap(g=>g.activityIds),d.activities.map(a=>a.id),'Group order day '+d.day);
	for(const g of d.groups)if(!g.activityIds.length)assert.ok(g.narrative?.records?.length,'Empty group '+g.id);
	for(const v of d.activities){
		const refs=v.timelineGroups.flatMap(g=>g.ids);
		assert.deepEqual(new Set(refs),new Set(v.tasks.map(t=>t.id)),'Timeline mismatch '+v.id);
		assert.equal(refs.length,new Set(refs).size,'Duplicate task in '+v.id);
		for(const g of v.timelineGroups)if(g.calendarDate)assert.equal(g.calendarDate,d.date,'Cross-day group '+v.id);
		assert.ok(v.cost,'Missing activity cost '+v.id);
	}
}
const photos=new Set(z.photos.filter(p=>p.src).map(p=>p.src));
for(const t of z.tasks){assert.ok(t.id&&t.text&&t.detail,'Missing task fields');if(t.photoSrc)assert.ok(photos.has(t.photoSrc),'Missing image '+t.id);for(const l of t.links||[])assert.ok(/^https?:\/\//.test(l.url)&&l.label,'Malformed task link '+t.id)}
for(const p of z.photos)assert.ok(p.alt&&((p.src&&p.full)||/^https:\/\//.test(p.url||'')),'Incomplete photo');
// Preserve every baseline photo metadata entry; allow additive enrichment.
const catalog=JSON.parse(readFileSync(join(root,'v2/data/xperince.json'),'utf8')).photos;
const localByUrl=new Map(catalog.map(p=>[p.url,p]));
function validLocal(p){
	const known=localByUrl.get(p.url);
	return known && p.path===known.path && p.thumb===known.thumb &&
		[p.path,p.thumb].every(v=>typeof v==='string' && /^foto\/[\w./%-]+$/.test(v) && !v.split('/').includes('..') && existsSync(join(root,v)));
}
for(const photo of unique(a.photos)){
	const expected=JSON.parse(photo);
	assert.ok(z.photos.some(p=>{
		if(JSON.stringify(p)===photo)return true;
		if(!validLocal(p))return false;
		const {path,thumb,...rest}=p;
		return !('path' in expected) && !('thumb' in expected) && JSON.stringify(rest)===photo;
	}),'Baseline photo metadata lost: '+photo.slice(0,160));
}
for(const p of catalog)assert.ok(validLocal(p),'Missing local catalog photo: '+p.url);
for(const p of z.photos)if(localByUrl.has(p.url) && !p.src)assert.ok(validLocal(p),'Unlocalized narrative photo: '+p.url);
containsAll(a.blocks,z.blocks,'Narrative text/link blocks lost');
containsAll(a.titles,z.titles,'Narrative titles lost');
same(a.headings,z.headings,'Group titles lost');
for(const v of a.activities){const target=z.activities.find(x=>x.id===v.id);assert.ok(target,'Activity lost: '+v.id);if(v.cost!==target.cost)assert.equal(target.costBeforeCrossDayFix,v.cost,'Historical cost lost: '+v.id)}
const normalized=z.tasks.map(t=>{const v={...t};if(migrated.has(t.id))delete v.stepCost;return v});
// Timing is intentionally revised; all other task fields remain protected.
function withoutClock(task){
	const {clock,...rest}=task;
	return rest;
}
// Explicitly approved Ichiran queue correction; no other text edits allowed.
const expectedTasks=a.tasks.map(task=>{
	const v=withoutClock(task);
	if(v.id==='s14-15-0'){
		v.text=v.text.replace('alokasi antre 45m','alokasi antre 32m');
		v.detail=v.detail.replace('alokasi antre 45m','alokasi antre 32m');
	}
	return v;
});
same(expectedTasks,normalized.map(withoutClock),'Original non-timing task content changed');
for(const task of z.tasks){
	assert.ok(typeof task.clock==='string'&&task.clock.trim(),'Missing task clock '+task.id);
}
const schedSource=readFileSync(join(root,'v2/src/scheduler.js'),'utf8');
const sched=await import('data:text/javascript;base64,'+Buffer.from(schedSource).toString('base64'));
assert.equal(sched.adjustDays(current,{}).length,8);
let scenarios=0;for(const v of z.activities.filter(x=>x.selection?.mode==='optional'))for(const enabled of [true,false]){sched.adjustDays(current,sched.choose(current,{},v.id,enabled));scenarios++}
const html=readFileSync(join(root,'v2/index.html'),'utf8'),app=readFileSync(join(root,'v2/src/app.js'),'utf8'),sw=readFileSync(join(root,'v2/sw.js'),'utf8');
const version=html.match(/<title>Family Adventure (\d+\.\d+)/)?.[1];assert.ok(version,'Missing version');
assert.ok(app.includes('Family Adventure '+version),'Header version mismatch');
assert.ok(sw.includes('family-trip-v2-preview-'+version.split('.')[1]),'Cache version mismatch');
const manifest=JSON.parse(readFileSync(join(root,'v2/manifest.webmanifest'),'utf8'));
assert.ok(manifest.name.includes('Family Adventure '+version),'Manifest version mismatch');
console.log('PASS: '+JSON.stringify({version,days:8,groups:34,activities:z.activities.length,tasks:z.tasks.length,uniquePhotos:unique(z.photos).length,photoPlacements:z.photos.length,baselinePhotoPlacements:a.photos.length,migratedStepCosts:migrated.size,optionalScenarios:scenarios}));
