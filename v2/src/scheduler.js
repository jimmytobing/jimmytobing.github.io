const Z={WIB:7,SGT:8,JST:9};
export function parseClock(s){const m=s.match(/^(\d+) Jul · (\d{2})\.(\d{2})(?: (WIB|SGT|JST))?–(?:(\d+) Jul · )?(\d{2})\.(\d{2}) (WIB|SGT|JST)/);if(!m)return null;const z=m[4]||m[8];return {start:+m[1]*1440+ +m[2]*60+ +m[3]-Z[z]*60,end:+(m[5]||m[1])*1440+ +m[6]*60+ +m[7]-Z[m[8]]*60,z,endZ:m[8]}}
function stamp(n,z){const t=n+Z[z]*60;return {day:Math.floor(t/1440),time:String(Math.floor(t%1440/60)).padStart(2,'0')+'.'+String(t%60).padStart(2,'0')}}
function clock(p,start,end){const a=stamp(start,p.z),b=stamp(end,p.endZ),d=end-start;return a.day+' Jul · '+a.time+(p.z!==p.endZ?' '+p.z:'')+'–'+(a.day!==b.day?b.day+' Jul · ':'')+b.time+' '+p.endZ+' · '+(d>=60?Math.floor(d/60)+' jam ':'')+(d%60?d%60+' menit':d<60?'0 menit':'')}

// Static itinerary: choices never remove or move activities.
export function enabled() {
	return true;
}

export function choose(days, choices) {
	return choices;
}

export function adjustDays(days) {
	const entries = days.flatMap(day => day.activities.flatMap(activity =>
		activity.timelineGroups.map(group => ({
			group,
			interval: parseClock(group.clock)
		}))
	));
	const overlaps = new Map();
	for (let i = 0; i < entries.length; i++) {
		const a = entries[i];
		if (!a.interval) continue;
		for (let j = i + 1; j < entries.length; j++) {
			const b = entries[j];
			if (!b.interval) continue;
			const minutes = Math.min(a.interval.end, b.interval.end) -
				Math.max(a.interval.start, b.interval.start);
			if (minutes > 0) {
				overlaps.set(a.group, Math.max(overlaps.get(a.group) || 0, minutes));
				overlaps.set(b.group, Math.max(overlaps.get(b.group) || 0, minutes));
			}
		}
	}
	return days.map(day => ({
		...day,
		activities: day.activities.map(activity => ({
			...activity,
			optional: false,
			selection: { mode: 'required', defaultEnabled: true },
			tasks: activity.tasks.map(task => ({ ...task, optional: false })),
			timelineGroups: activity.timelineGroups.map(group => ({
				...group,
				originalClock: group.clock,
				overlapMinutes: overlaps.get(group) || 0,
				clock: group.clock + (overlaps.has(group)
					? ' · ⚠️ Overlap ' + overlaps.get(group) + ' menit'
					: '')
			}))
		}))
	}));
}
