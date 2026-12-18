import { adjustDays, choose } from "./scheduler.js";
import { Xperince } from "./xperince.js";
import { loadProgress, saveProgressBatch } from "./storage.js";
import { html, Icon, Dock, routes } from "./components.js";
import { Dashboard, Itinerary, Checklist, PrintItinerary } from "./pages.js";
import {
	Budget,
	Prep,
	Food,
	Queue,
	Sources,
	Settings,
	Accommodation,
} from "./extras.js";
const { useState, useEffect } = React;
const path = (n) => "./data/day-" + String(n).padStart(2, "0") + ".json";
async function json(url) {
	const r = await fetch(url);
	if (!r.ok) throw Error("Data tidak tersedia: " + url);
	return r.json();
}
// Derive compatibility views from canonical narrative records.
function narrativeView(o) {
	const blocks = (o.narrative?.records || []).flatMap((r) => r.blocks || []);
	return {
		photos: blocks
			.filter((b) => b.type === "photos")
			.flatMap((b) => b.items),
		links: blocks.filter((b) => b.type === "links").flatMap((b) => b.items),
		summary: blocks
			.filter((b) => b.type === "paragraph")
			.map((b) => b.text)
			.join("\n\n"),
	};
}
function hydrateDays(days) {
	const photoCatalog = new Map(
		days
			.flatMap((d) =>
				[d, ...(d.groups || []), ...d.activities].flatMap(
					(o) => narrativeView(o).photos,
				),
			)
			.filter((p) => p.src || p.url)
			.map((p) => [p.src || p.url, p]),
	);
	return days.map((d) => {
		const dayView = narrativeView(d);
		return {
			...d,
			intro: d.intro || dayView.summary,
			activities: d.activities.map((a) => {
				const v = narrativeView(a);
				// Prefer the exact POI baseline photo for visits, not unrelated transit steps.
				const baselinePhoto = v.photos.find((p) =>
					p.alt === a.title + " — referensi baseline MD" &&
					p.src?.startsWith("foto/thumb/") && p.full?.startsWith("foto/")
				);
				const tasks = (a.tasks || []).map((t) =>
					baselinePhoto && /^(?:📍|📷|🍽|🛍|☕)/u.test(t.text || "")
						? {...t, photoSrc: baselinePhoto.src, photoMatch: "baseline-md"}
						: t
				);
				const taskPhotos = (a.tasks || [])
					.map((t) => photoCatalog.get(t.photoSrc))
					.filter(Boolean);
				return {
					...a,
					tasks,
					description: a.description || v.summary,
					photos: [
						...new Map(
							[
								...v.photos,
								...taskPhotos,
								...(a.photos || []),
							].map((p) => [p.src || p.url, p]),
						).values(),
					],
					links: [
						...new Map(
							[...v.links, ...(a.links || [])].map((l) => [
								l.url,
								l,
							]),
						).values(),
					],
				};
			}),
		};
	});
}
function fitDesktopPhone() {
	const frame = document.querySelector(".app-frame");
	if (!frame) return;
	if (!matchMedia("(min-width: 768px)").matches) {
		frame.style.removeProperty("--phone-scale");
		return;
	}
	const gutter = 32;
	const width = frame.offsetWidth;
	const height = frame.offsetHeight;
	if (!width || !height) return;
	const scale = Math.min(
		1,
		(window.innerWidth - gutter) / width,
		(window.innerHeight - gutter) / height,
	);
	frame.style.setProperty("--phone-scale", String(Math.max(0.1, scale)));
}
function getRoute() {
	const id = location.hash.slice(2);
	return routes.some((r) => r[0] === id) ||
		[
			"prep",
			"food",
			"classic",
			"transport",
			"memories",
			"dashboard",
			"settings",
			"queue",
			"sources",
			"accommodation",
			"print",
			"xperince",
		].includes(id)
		? id
		: "home";
}
function App() {
	const [choices, setChoices] = useState(() => {
		try {
			return JSON.parse(
				localStorage.getItem("family-trip-v2-choices") || "{}",
			);
		} catch {
			return {};
		}
	});
	function chooseActivity(id, on) {
		setChoices((old) => {
			const next = choose(days, old, id, on);
			try {
				adjustDays(days, next);
			} catch (e) {
				setError(e.message);
				return old;
			}
			try {
				localStorage.setItem(
					"family-trip-v2-choices",
					JSON.stringify(next),
				);
			} catch {}
			return next;
		});
	}
	const [days, setDays] = useState([]),
		[extras, setExtras] = useState(null),
		[route, setRoute] = useState(getRoute),
		[selected, select] = useState(1),
		[progress, setProgress] = useState(loadProgress),
		[error, setError] = useState(""),
		[theme, setTheme] = useState(() => {
			try {
				return localStorage.getItem("family-trip-v2-theme") === "dark"
					? "dark"
					: "light";
			} catch {
				return "light";
			}
		});
	useEffect(() => {
		const onHash = () => {
			setRoute(getRoute());
			window.scrollTo(0, 0);
		};
		window.addEventListener("hashchange", onHash);
		return () => window.removeEventListener("hashchange", onHash);
	}, []);
	useEffect(() => {
		let frame = 0;
		const fit = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(fitDesktopPhone);
		};
		fit();
		window.addEventListener("resize", fit);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("resize", fit);
		};
	}, []);
	useEffect(() => {
		document.documentElement.dataset.theme = theme;
		try {
			localStorage.setItem("family-trip-v2-theme", theme);
		} catch {}
	}, [theme]);
	useEffect(() => {
		let active = true;
		Promise.all([
			Promise.all(Array.from({ length: 8 }, (_, i) => json(path(i + 1)))),
			Promise.all(
				[
					"home",
					"accommodation",
					"food",
					"classic",
					"transport",
					"budget",
					"preparation",
					"memories",
					"sources",
					"queue",
				].map((n) => json("./data/" + n + ".json")),
			).then((v) =>
				Object.fromEntries(
					[
						"home",
						"accommodation",
						"food",
						"classic",
						"transport",
						"budget",
						"preparation",
						"memories",
						"sources",
						"queue",
					].map((n, i) => [n, v[i]]),
				),
			),
		])
			.then(([d, e]) => {
				if (active) {
					setDays(hydrateDays(d));
					setExtras({
						cover: e.home.cover,
						prep: e.preparation.data,
						budget: e.budget.data,
						food: e.food.data,
						queue: e.queue.data,
						sources: e.sources.data,
						accommodation: e.accommodation.data,
						guides: e,
					});
				}
			})
			.catch((e) => {
				if (active) setError(e.message);
			});
		return () => {
			active = false;
		};
	}, []);
	const plannedDays = adjustDays(days, choices);
	function toggleAll(ids, value) {
		if (!saveProgressBatch(ids, value)) {
			setError("Progres tidak tersimpan di perangkat");
			return;
		}
		setProgress((p) => ({
			...p,
			...Object.fromEntries(ids.map((id) => [id, value])),
		}));
	}
	function toggle(id, value) {
		toggleAll([id], value);
	}
	function openDay(n) {
		select(n);
		location.hash = "/itinerary";
	}
	return html`<header
			className="navbar bg-base-100 rounded-box shadow-sm mb-4 gap-2">
			<div className="flex-1 min-w-0 flex flex-col items-start">
				<small className="text-xs opacity-70"
					>PREVIEW · 13–20 JULI 2027</small
				>
				<h1 className="text-xl sm:text-2xl font-bold">
					Family Adventure 2.74
				</h1>
			</div>
			<button
				className="btn btn-ghost btn-sm theme-toggle"
				aria-label="Ganti tema"
				onClick=${() =>
					setTheme((t) => (t === "dark" ? "light" : "dark"))}>
				<${Icon} name=${theme === "dark" ? "Sun" : "Moon"} /><span
					>${theme === "dark" ? "Light" : "Dark"}</span
				>
			</button>
		</header>
		${error &&
		html`<div
			className="alert alert-error mb-4"
			role="alert">
			${error}
		</div>`}${days.length !== 8 || !extras
			? html`<p role="status">Memuat itinerary…</p>`
			: route === "xperince" || route === "home"
				? html`<${Xperince}
						days=${plannedDays}
						guides=${extras.guides}
						originalDays=${days}
						choices=${choices}
						chooseActivity=${chooseActivity}
						progress=${progress}
						toggle=${toggle} />`
				: route === "dashboard"
					? html`<${Dashboard}
							days=${plannedDays}
							progress=${progress}
							openDay=${openDay}
							cover=${extras.cover} />`
					: route === "itinerary"
						? html`<${Itinerary}
								days=${plannedDays}
								selected=${selected}
								choose=${select}
								progress=${progress}
								toggle=${toggle}
								toggleAll=${toggleAll} />`
						: route === "checklist"
							? html`<${Checklist}
									days=${plannedDays}
									selected=${selected}
									choose=${select}
									progress=${progress}
									toggle=${toggle}
									toggleAll=${toggleAll} />`
							: route === "print"
								? html`<${PrintItinerary}
										days=${plannedDays}
										cover=${extras.cover}
										progress=${progress} />`
								: route === "budget"
									? html`<${Budget}
												data=${extras.budget} /><${Xperince}
												days=${plannedDays}
												guides=${extras.guides}
												section="budget" />`
									: route === "prep"
										? html`<${Prep}
													items=${extras.prep} /><${Xperince}
													days=${plannedDays}
													guides=${extras.guides}
													section="prep" />`
										: [
													"food",
													"classic",
													"transport",
													"memories",
											  ].includes(route)
											? html`<${Xperince}
													days=${plannedDays}
													guides=${extras.guides}
													section=${route} />`
											: route === "more"
												? html`<div
														className="xp-menu-grid">
														${[
															[
																"food",
																"Kuliner",
																"Utensils",
															],
															[
																"classic",
																"Jepang klasik",
																"Landmark",
															],
															[
																"transport",
																"Transportasi",
																"TrainFront",
															],
															[
																"budget",
																"Budget",
																"Wallet",
															],
															[
																"prep",
																"Persiapan",
																"ListChecks",
															],
															[
																"memories",
																"Kenangan",
																"Camera",
															],
															[
																"dashboard",
																"Ringkasan",
																"LayoutDashboard",
															],
															[
																"settings",
																"Pengaturan",
																"Settings",
															],
														].map(
															([
																id,
																label,
																icon,
															]) =>
																html`<a
																	className="xp-menu-button"
																	href=${"#/" +
																	id}
																	key=${id}
																	><${Icon}
																		name=${icon} />${label}</a
																>`,
														)}
													</div>`
												: route === "queue"
													? html`<${Queue}
															rows=${extras.queue} />`
													: route === "accommodation"
														? html`<${Accommodation}
																	data=${extras.accommodation} /><${Xperince}
																	days=${plannedDays}
																	guides=${extras.guides}
																	section="accommodation" />`
														: route === "sources"
															? html`<${Sources}
																	items=${extras.sources} />`
															: html`<${Settings}
																	days=${plannedDays}
																	extras=${extras}
																	theme=${theme}
																	changeTheme=${setTheme} />`}
		<footer className="text-xs opacity-70 py-6">
			Preview ringkasan · progres tersimpan terpisah dari versi lama.
			<a
				className="link legacy-link"
				href="../index.html"
				>Versi lengkap</a
			>
		</footer>
		<${Dock}
			route=${[
				"prep",
				"food",
				"classic",
				"transport",
				"memories",
				"dashboard",
				"settings",
				"queue",
				"sources",
				"accommodation",
				"print",
				"xperince",
			].includes(route)
				? "more"
				: route} />`;
}
ReactDOM.createRoot(document.getElementById("root")).render(html`<${App} />`);
if ("serviceWorker" in navigator) {
	let hadController = !!navigator.serviceWorker.controller;
	let reloading = false;
	navigator.serviceWorker.addEventListener("controllerchange", () => {
		if (hadController && !reloading) {
			reloading = true;
			location.reload();
		}
		hadController = true;
	});
	navigator.serviceWorker
		.register("./sw.js", { updateViaCache: "none" })
		.then((r) => r.update())
		.catch(console.error);
}
