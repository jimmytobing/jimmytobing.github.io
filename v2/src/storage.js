import { projectLegacy } from "./legacy.js";
const legacyKey = "family-trip-2027-timeline-v2",
	legacyPrepKey = "japan-sg-trip-2027-final-v2",
	previewKey = "family-trip-2027-v2-preview",
	prepKey = "family-trip-v2-prep",
	budgetKey = "family-trip-v2-budget",
	themeKey = "family-trip-v2-theme";
function read(key) {
	try {
		const x = JSON.parse(localStorage.getItem(key) || "{}");
		return x && typeof x === "object" && !Array.isArray(x) ? x : {};
	} catch {
		return {};
	}
}
function write(key, value) {
	try {
		localStorage.setItem(key, JSON.stringify(value));
		return true;
	} catch {
		return false;
	}
}
export function loadProgress() {
	return {
		...projectLegacy(read(legacyPrepKey), read(legacyKey)),
		...read(previewKey),
	};
}
export function saveProgress(id, value) {
	return saveProgressBatch([id], value);
}
export function saveProgressBatch(ids, value) {
	return write(previewKey, {
		...read(previewKey),
		...Object.fromEntries(ids.map((id) => [id, value])),
	});
}
export function loadPrep() {
	return { ...read(legacyPrepKey), ...read(prepKey) };
}
export function savePrep(id, value) {
	return write(prepKey, { ...read(prepKey), [id]: value });
}
export function resetPrep(ids) {
	return write(prepKey, Object.fromEntries(ids.map((id) => [id, false])));
}
export function loadBudget() {
	return read(budgetKey);
}
export function saveBudget(value) {
	return write(budgetKey, value);
}
export function exportBackup(days, extras) {
	const ids = new Set(
		days.flatMap((d) => [
			...d.activities.flatMap((a) => a.tasks.map((t) => t.id)),
			...d.groups.flatMap(
				(g) => g.checklist?.items?.map((x) => x.id) || [],
			),
		]),
	);
	const pids = new Set(extras.prep.map((t) => t.id));
	const filter = (obj, valid) =>
		Object.fromEntries([...valid].map((k) => [k, obj[k] === true]));
	return {
		schema: "family-trip-v2",
		version: 1,
		created: new Date().toISOString(),
		progress: filter(loadProgress(), ids),
		prep: filter(loadPrep(), pids),
		budget: loadBudget(),
		theme: localStorage.getItem(themeKey) === "dark" ? "dark" : "light",
	};
}
export function restoreBackup(data, days, extras) {
	if (
		data?.schema !== "family-trip-v2" ||
		data.version !== 1 ||
		!["light", "dark"].includes(data.theme)
	)
		throw Error("Format backup tidak valid");
	const ids = new Set(
			days.flatMap((d) => [
				...d.activities.flatMap((a) => a.tasks.map((t) => t.id)),
				...d.groups.flatMap(
					(g) => g.checklist?.items?.map((x) => x.id) || [],
				),
			]),
		),
		pids = new Set(extras.prep.map((t) => t.id)),
		bids = new Set([...extras.budget.items.map((t) => t.id), "reserve"]);
	function validate(obj, keys, check) {
		if (
			!obj ||
			typeof obj !== "object" ||
			Array.isArray(obj) ||
			Object.entries(obj).some(([k, v]) => !keys.has(k) || !check(v, k))
		)
			throw Error("Isi backup tidak valid");
		return obj;
	}
	const p = validate(data.progress, ids, (v) => typeof v === "boolean"),
		q = validate(data.prep, pids, (v) => typeof v === "boolean"),
		b = validate(
			data.budget,
			bids,
			(v, k) =>
				Number.isFinite(v) &&
				v >= 0 &&
				v <= (k === "reserve" ? 100 : 1e12),
		);
	const pairs = [
		[
			previewKey,
			JSON.stringify(
				Object.fromEntries([...ids].map((k) => [k, p[k] === true])),
			),
		],
		[
			prepKey,
			JSON.stringify(
				Object.fromEntries([...pids].map((k) => [k, q[k] === true])),
			),
		],
		[budgetKey, JSON.stringify(b)],
		[themeKey, data.theme],
	];
	const old = pairs.map(([k]) => [k, localStorage.getItem(k)]);
	try {
		for (const [k, v] of pairs) localStorage.setItem(k, v);
	} catch (e) {
		for (const [k, v] of old) {
			try {
				v === null
					? localStorage.removeItem(k)
					: localStorage.setItem(k, v);
			} catch {}
		}
		throw Error("Backup tidak dapat disimpan");
	}
}
