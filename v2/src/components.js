export const html = globalThis.htm.bind(globalThis.React.createElement);
const { useEffect, useRef } = globalThis.React;
export function Icon({ name }) {
	const ref = useRef(null);
	useEffect(() => {
		const node = ref.current;
		const lucide = globalThis.lucide;
		const icon = lucide?.icons?.[name] || lucide?.[name];
		if (!node) return;
		node.replaceChildren();
		if (icon && lucide.createElement) {
			const [tag, attrs, children] = icon;
			node.append(
				lucide.createElement([
					tag,
					{ ...attrs, width: 20, height: 20, "aria-hidden": "true" },
					children,
				]),
			);
		}
	}, [name]);
	return html`<span
		className="inline-flex shrink-0"
		ref=${ref}
		aria-hidden="true"></span>`;
}
export const dayLabel = (n) => "Day " + String(n).padStart(2, "0");
export const dateLabel = (d) =>
	new Intl.DateTimeFormat("id-ID", {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	}).format(new Date(d + "T00:00:00Z"));
export function groupDone(t, progress) {
	return (t.memberIds || [t.id]).every((id) => progress[id] === true);
}
export function timelineTasks(a) {
	return (
		a.timelineGroups ||
		a.tasks.map((t) => ({ ids: [t.id], clock: t.clock }))
	).map((g) => {
		const ts = g.ids
			.map((id) => a.tasks.find((t) => t.id === id))
			.filter(Boolean);
		if (ts.length === 1)
			return { ...ts[0], clock: g.clock, timeStatus: g.timeStatus };
		const first = ts[0],
			photo =
				ts.find((t) => t.photoMatch !== "context" && t.photoSrc) ||
				first;
		return {
			...first,
			memberIds: g.ids,
			steps: ts,
			summary: groupTitles[first.id] || first.text,
			clock: g.clock,
			text: ts.map((t) => t.text).join(" · "),
			detail: ts.map((t) => t.detail || t.text).join(" · "),
			photoSrc: photo.photoSrc,
			photoMatch: photo.photoMatch,
			critical: ts.some((t) => t.critical),
			optional: ts.every((t) => t.optional),
			links: [
				...new Map(
					ts.flatMap((t) => t.links || []).map((l) => [l.url, l]),
				).values(),
			],
		};
	});
}
export function countTasks(day, progress) {
	const tasks = day.activities.flatMap(timelineTasks);
	return {
		total: tasks.length,
		done: tasks.filter((t) => groupDone(t, progress)).length,
	};
}
export function DaySelector({ days, selected, choose }) {
	return html`<nav
		className="day-nav sticky bg-base-200 flex gap-2 overflow-x-auto py-3 mb-4"
		aria-label="Pilih hari">
		${days.map(
			(d) =>
				html`<button
					key=${d.day}
					className=${"btn btn-sm shrink-0 " +
					(d.day === selected ? "btn-primary" : "btn-outline")}
					aria-pressed=${d.day === selected}
					onClick=${() => choose(d.day)}>
					${dayLabel(d.day)}
				</button>`,
		)}
	</nav>`;
}
export function Links({ items = [] }) {
	return items.length
		? html`<div className="flex flex-wrap gap-2">
				${items
					.filter((l) => /^https?:\/\//i.test(l.url))
					.map(
						(l) =>
							html`<a
								key=${l.url}
								className="btn btn-outline btn-xs"
								href=${l.url}
								target="_blank"
								rel="noopener noreferrer"
								>${html`<${IconText}
									value=${l.label || "Buka referensi"} />`}</a
							>`,
					)}
			</div>`
		: null;
}
const onlinePhoto = (p) => typeof p === "string" && /^https:\/\/images\.openai\.com\/static-rsc-4\//.test(p);
const photoUrl = (p) =>
	onlinePhoto(p) ? p :
	typeof p === "string" &&
	/^foto\/[\w./%-]+$/i.test(p) &&
	!p.split("/").includes("..")
		? "../" + p
		: "";
export function Gallery({ photos = [], compact = false }) {
	const [selected, setSelected] = React.useState(0),
		[isOpen, setOpen] = React.useState(false);
	const [zoom, setZoom] = React.useState(false);
	const dialog = React.useRef(null);
	const items = photos.map((p) => ({ ...p, src: photoUrl(p.src) ? p.src : p.url })).filter((p) => photoUrl(p.src));
	const item = items[selected];
	function open(i) {
		setSelected(i);
		setZoom(false);
		setOpen(true);
		dialog.current?.showModal();
	}
	return items.length
		? html`<div className=${compact ? "timeline-photo" : "space-y-2"}>
				<div
					className=${compact
						? "timeline-photo-grid"
						: "photo-collage grid gap-2 collage-" +
							Math.min(items.length, 3)}
					data-photo-count=${Math.min(items.length, 3)}>
					${items.slice(0, 3).map(
						(p, i) =>
							html`<button
								type="button"
								key=${p.src + i}
								className="collage-tile cursor-zoom-in min-w-0 overflow-hidden rounded-lg"
								aria-label=${"Perbesar foto " +
								(i + 1) +
								": " +
								p.alt}
								onClick=${() => open(i)}>
								<img
									className="activity-photo"
									loading="lazy"
									decoding="async"
									src=${photoUrl(p.src)}
									alt=${p.alt} />
								${onlinePhoto(p.src) && html`<span className="photo-cloud" title="Foto online"><${Icon} name="Cloud" /></span>`}
							</button>`,
					)}
				</div>
				<dialog
					ref=${dialog}
					className="modal"
					onClose=${() => setOpen(false)}>
					<div className="modal-box max-w-4xl space-y-3">
						${isOpen &&
						item &&
						html`<div className="photo-zoom-stage">
								<button
									type="button"
									className="photo-zoom-button"
									aria-label=${zoom
										? "Perkecil foto"
										: "Zoom foto"}
									aria-pressed=${zoom}
									onClick=${() => setZoom((v) => !v)}>
									<img
										className=${zoom
											? "photo-zoomed"
											: "w-full max-h-[65vh] object-contain"}
										src=${photoUrl(
											navigator.onLine
												? item.full || item.src
												: item.src,
										)}
										onError=${(e) => {
											const fallback = photoUrl(item.src);
											if (
												fallback &&
												!e.currentTarget.src.endsWith(
													fallback.slice(2),
												)
											)
												e.currentTarget.src = fallback;
										}}
										alt=${html`<${IconText}
											value=${item.alt} />`} />
								</button>
							</div>
							<p className="text-sm">
								${html`<${IconText} value=${item.alt} />`}
							</p>
							<p className="text-xs opacity-70">
								${html`<${IconText} value=${item.credit} />`}
							</p>
							${/^https?:\/\//i.test(item.source || "") &&
							html`<a
								className="link text-sm"
								href=${item.source}
								target="_blank"
								rel="noopener noreferrer"
								>Sumber foto</a
							>`}`}
						<div
							className="flex items-center justify-between gap-2">
							<button
								className="btn btn-sm"
								disabled=${selected === 0}
								onClick=${() => {
									setZoom(false);
									setSelected((i) => i - 1);
								}}>
								Sebelumnya</button
							><span className="text-sm"
								>${selected + 1}/${items.length}</span
							><button
								className="btn btn-sm"
								disabled=${selected === items.length - 1}
								onClick=${() => {
									setZoom(false);
									setSelected((i) => i + 1);
								}}>
								Berikutnya
							</button>
						</div>
						<form method="dialog">
							<button className="btn btn-primary w-full">
								Tutup foto
							</button>
						</form>
					</div>
					<form
						method="dialog"
						className="modal-backdrop">
						<button>tutup</button>
					</form>
				</dialog>
			</div>`
		: null;
}
export function Clock({ clock }) {
	const parts = clock.split(" · ");
	const middle = parts.length >= 2 ? parts[1] : parts[0];
	const tokens = middle.split(
		/(\b(?:WIB|WITA|WIT|SGT|JST|UTC(?:[+-]\d+)?)\b)/g,
	);
	return html`<span className="timeline-clock"
		>${parts.length >= 2 &&
		html`<span className="timeline-meta"
			>${parts[0]} ·
		</span>`}${tokens.map(
			(t, i) =>
				html`<span
					key=${i}
					className=${i % 2 ? "timeline-meta" : "timeline-hour"}
					>${t}</span
				>`,
		)}${parts.length > 2 &&
		html`<span className="timeline-meta">
			· ${parts.slice(2).join(" · ")}</span
		>`}</span
	>`;
}
export function Task({ task, progress, toggle, toggleAll, photo }) {
	const done = groupDone(task, progress);
	return html`<div className="timeline-task">
		<div className="timeline-label">
			<label className="timeline-touch"
				><input
					aria-label=${task.text || task.detail}
					className="timeline-input"
					type="checkbox"
					checked=${done}
					onChange=${(e) =>
						task.memberIds
							? toggleAll(task.memberIds, e.target.checked)
							: toggle(task.id, e.target.checked)} /><span
					className="timeline-dot"
					aria-hidden="true"
					>${done && html`<${Icon} name="Check" />`}</span
				></label
			>
			<div className="timeline-content">
				<${Clock} clock=${task.clock || ""} />
				<div className="timeline-detail">
					${photo &&
					html`<${Gallery}
						photos=${[photo]}
						compact=${true} />`}${task.steps
						? html`<strong
								>${html`<${IconText}
									value=${task.summary} />`}</strong
							>`
						: html`<${IconText}
								value=${task.detail ||
								task.text} />`}${task.critical &&
					html`<span className="badge badge-warning badge-sm ml-2"
						>Penting</span
					>`}${task.optional &&
					html`<span className="badge badge-outline badge-sm ml-2"
						>Opsional</span
					>`}
				</div>
				${task.steps && html`<${NestedTimeline} task=${task} />`}
			</div>
		</div>
		${!task.steps &&
		html`<div className="timeline-links">
			<${Links} items=${task.links} />
		</div>`}${!task.steps &&
		task.stepCost &&
		!String(task.detail || "").includes(task.stepCost) &&
		html`<small className="xp-step-cost"
			>${html`<${IconText} value=${task.stepCost} />`}</small
		>`}${!task.steps &&
		(task.editorialNotes || [])
			.filter((n) => !String(task.detail || "").includes(n))
			.map(
				(n, i) =>
					html`<p
						className="xp-step-note"
						key=${i}>
						${html`<${IconText} value=${n} />`}
					</p>`,
			)}
	</div>`;
}
export function Activity({
	activity,
	progress,
	toggle,
	toggleAll,
	expanded = true,
}) {
	const grouped = timelineTasks(activity);
	const isJourney = activity.id === 'day1-journey';
	const done = grouped.filter((t) => groupDone(t, progress)).length;
	return html`<article
		className="card bg-base-100 shadow-sm border border-base-300">
		<div className="card-body gap-4 p-4">
			<div className="timeline-activity-heading">
				<h3 className="card-title text-lg">
					${html`<${IconText} value=${activity.title} />`}
				</h3>
			</div>
			${activity.optional &&
			html`<span className="badge badge-outline"
				>Opsional</span
			>`}${activity.description &&
			html`<p className="text-sm leading-relaxed">
				${html`<${IconText} value=${activity.description} />`}
			</p>`}<${Links} items=${activity.links} /><${Gallery}
				photos=${isJourney ? activity.photos.filter(p => /Terminal 3 Soekarno-Hatta — referensi baseline MD|Jakarta–Singapore — referensi baseline MD|Terminal 1 — referensi baseline MD|Singapore–Haneda — referensi baseline MD|Haneda International Airport International Terminal no5/.test(p.alt || '')) : activity.photos} />${activity.cost &&
			html`<div className="alert text-sm">
				${html`<${IconText} value=${activity.cost} />`}
			</div>`}${activity.tasks.length > 0 &&
			html`<div className="flex items-center gap-3">
				<progress
					aria-label="Progres aktivitas"
					className="progress progress-primary flex-1"
					value=${done}
					max=${grouped.length}></progress
				><span className="text-xs">${done}/${grouped.length}</span>
			</div>`}${expanded &&
			html`<div className="timeline-list">
				${grouped.map(
					(t) =>
						html`<${Task}
							key=${t.id}
							task=${t}
							photo=${!isJourney && activity.photos?.find(
								(p) => p.src === t.photoSrc,
							)}
							progress=${progress}
							toggle=${toggle}
							toggleAll=${toggleAll} />`,
				)}
			</div>`}<a
				className="link link-primary text-sm legacy-link"
				href=${"../index.html#" + activity.id}
				>Bandingkan versi lama</a
			>
		</div>
	</article>`;
}
export const routes = [
	["home", "Beranda", "House"],
	["itinerary", "Itinerary", "CalendarDays"],
	["checklist", "Checklist", "ListChecks"],
	["budget", "Budget", "Wallet"],
	["more", "Lainnya", "Menu"],
];
export function Dock({ route }) {
	return html`<nav
		className="dock dock-sm app-dock"
		aria-label="Navigasi utama">
		${routes.map(
			([id, label, icon]) =>
				html`<a
					key=${id}
					href=${"#/" + id}
					className=${route === id ? "dock-active" : ""}
					aria-current=${route === id ? "page" : undefined}
					><${Icon} name=${icon} /><span className="dock-label"
						>${label}</span
					></a
				>`,
		)}
	</nav>`;
}

const groupTitles = {
	"s13-0-1": "Check-in Scoot dan serahkan bagasi",
	"s13-0-3": "Imigrasi dan pemeriksaan keamanan Terminal 3",
	"s13-2-0": "Penerbangan Jakarta → Singapura",
	"s13-3-3": "Istirahat dan persiapan di Changi",
	"s13-4-0": "Penerbangan Singapura → Haneda",
	"s14-1-0": "Taksi Haneda → Apartment Sho",
	"s14-2-1": "Persiapan pagi dan sarapan",
	"s14-3-0": "Perjalanan Apartment Sho → taman bambu Meguro",
	"s14-4-0": "Jelajahi taman bambu Suzume-no-Oyado",
	"s14-5-0": "Perjalanan Meguro → Harajuku",
	"s14-7-1": "Eksplorasi dan istirahat di Harakado",
	"s14-14-0": "Perjalanan Harajuku → Hachiko",
	"s14-15-1-sub1": "Pesan dan nikmati ramen Ichiran",
	"s14-21-0": "Perjalanan Shibuya → Apartment Sho",
	"s15-1-0": "Perjalanan Apartment Sho → Busta Shinjuku",
	"s15-8-0": "Cari dan nikmati buah lokal",
	"s15-9-0": "Istirahat di kafe Oshino",
	"s15-16-0": "Perjalanan Shinjuku → Apartment Sho",
	"s16-1-0": "Perjalanan Apartment Sho → Hie Shrine",
	"s16-6-1": "Eksplorasi GINZA SIX",
	"s16-11-0": "Perjalanan Ginza → Zojoji",
	"s16-102-0": "Foto keluarga di pelataran Zojoji",
	"s16-14-0": "Perjalanan Tokyo Tower → Roppongi Hills",
	"s16-15-0": "Perjalanan Roppongi → restoran Shinjuku",
	"s16-17-1": "Nikmati observatorium dan turun ke plaza",
	"s16-19-0": "Jalan dan foto Godzilla Road",
	"s16-20-0": "Perjalanan Shinjuku → Apartment Sho",
	"s17-1-0": "Perjalanan Apartment Sho → Shibamata",
	"s17-7-0": "Perjalanan Shibamata → Solamachi",
	"s17-101-1": "Belanja dan istirahat di Solamachi",
	"s17-12-0": "Perjalanan Oshiage → toko yukata Asakusa",
	"s17-13-0": "Registrasi dan berganti yukata",
	"s17-102-1": "Kunjungi kuil utama Sensoji",
	"s17-19-0": "Perjalanan Asakusa → Radio Kaikan",
	"s17-23-0": "Perjalanan Akihabara → Marunouchi Plaza",
	"s17-24-0": "Perjalanan Tokyo Station → Don Quijote Kamata",
	"s17-25-1": "Belanja dan pembayaran tax-free",
	"s17-26-0": "Perjalanan Kamata → Apartment Sho",
	"s18-0-0": "Sarapan, packing dan check-out apartemen",
	"s18-1-0": "Perjalanan Apartment Sho → loker Keisei-Ueno",
	"s18-5-0": "Jalan menuju dan susuri Yanaka",
	"s18-6-0": "Perjalanan Yanaka → tempat makan Ueno",
	"s18-104-1": "Kereta Keisei-Ueno → Keisei-Narita",
	"s18-11-0": "Jalan dan foto Somon Gate",
	"s18-14-1": "Perjalanan ke Narita Airport T1",
	"s18-15-1": "Persiapan malam di hotel Narita",
	"s19-1-0": "Shuttle hotel → Narita Terminal 1",
	"s19-2-0": "Persiapan dokumen Customs Tax Refund",
	"s19-5-0": "Penerbangan Narita → Singapura",
	"s19-10-0": "Perjalanan Jewel Changi → Merlion",
	"s19-13-0": "Jalan Jubilee Bridge dan Esplanade",
	"s19-14-0": "Jalan menuju dan susuri Helix Bridge",
	"s19-21-0": "Perjalanan Supertree Grove → Lau Pa Sat",
	"s20-1-1": "Transfer hotel → konter Scoot Changi",
	"s20-3-0": "Persiapan menuju gate Changi",
	"s20-4-0": "Penerbangan Singapura → Jakarta",
};

function stepIcon(t) {
	const s = t.text || t.detail || "";
	const pairs = [
		["🚶", "Footprints"],
		["🚌", "Bus"],
		["🔁", "Repeat"],
		["🚆", "TrainFront"],
		["🚉", "TrainFront"],
		["🚕", "CarTaxiFront"],
		["✈", "Plane"],
		["🧳", "Luggage"],
		["🍽", "Utensils"],
		["☕", "Coffee"],
		["🛂", "ScanLine"],
		["🎫", "Ticket"],
		["🚿", "ShowerHead"],
		["🛏", "BedDouble"],
		["⏳", "Hourglass"],
		["📷", "Camera"],
		["🛍", "ShoppingBag"],
		["🔑", "KeyRound"],
		["👘", "Shirt"],
		["📍", "MapPin"],
	];
	return (
		emojiIcons[s.trim().match(/^\p{Extended_Pictographic}/u)?.[0]] ||
		pairs.find(([e]) => s.trim().startsWith(e))?.[1] ||
		"CircleDot"
	);
}
function NestedTimeline({ task }) {
	const [open, setOpen] = React.useState(true);
	const steps = task.steps || [];
	return html`<div className="nested-timeline">
		<button
			type="button"
			className="nested-toggle"
			aria-expanded=${open}
			onClick=${() => setOpen((v) => !v)}>
			<span>${steps.length} tahapan kegiatan</span
			><${Icon} name=${open ? "ChevronUp" : "ChevronDown"} /></button
		>${open &&
		html`<ol className="nested-list">
			${steps.map(
				(s) =>
					html`<li
						key=${s.id}
						className="nested-step">
						<span className="nested-marker"
							><${Icon} name=${stepIcon(s)}
						/></span>
						<div className="nested-content">
							<${Clock} clock=${s.clock || ""} />
							<div>
								${html`<${IconText}
									value=${(s.detail || s.text || "").replace(
										/^\s*(?:\p{Extended_Pictographic}|\uFE0F|\u200D)+\s*/u,
										"",
									)} />`}
							</div>
							<${Links} items=${s.links} />${s.stepCost &&
							!String(s.detail || "").includes(s.stepCost) &&
							html`<small className="xp-step-cost"
								>${html`<${IconText}
									value=${s.stepCost} />`}</small
							>`}${(s.editorialNotes || [])
								.filter(
									(n) => !String(s.detail || "").includes(n),
								)
								.map(
									(n, i) =>
										html`<p
											className="xp-step-note"
											key=${i}>
											${html`<${IconText} value=${n} />`}
										</p>`,
								)}
						</div>
					</li>`,
			)}
		</ol>`}
	</div>`;
}

const emojiIcons = {
	"🚶": "Footprints",
	"📍": "MapPin",
	"🧳": "Luggage",
	"🌷": "Flower2",
	"🦋": "Sparkles",
	"⭐": "Star",
	"🛂": "ScanLine",
	"🍽": "Utensils",
	"✈": "Plane",
	"🕒": "Clock",
	"🎫": "Ticket",
	"🚿": "ShowerHead",
	"🛏": "BedDouble",
	"🚕": "CarTaxiFront",
	"⏳": "Hourglass",
	"📷": "Camera",
	"🚆": "TrainFront",
	"🔁": "Repeat",
	"🚌": "Bus",
	"🛍": "ShoppingBag",
	"👘": "Shirt",
	"☕": "Coffee",
	"🎆": "PartyPopper",
	"🔑": "KeyRound",
	"🚉": "TrainFront",
	"♥": "Heart",
	"✓": "Check",
	"−": "Minus",
	"☑": "SquareCheck",
	"☐": "Square",
};
const familyIcons = {
	Papa: "Crown",
	Vina: "Flower",
	Gracia: "Star",
	Angel: "Rabbit",
};
export function IconText({ value }) {
	if (typeof value !== "string") return value;
	return value
		.split(/((?:😎|🌸|🌷|🦋|🎀|⭐)\uFE0F?\s*(?:Papa|Vina|Gracia|Angel)\b|\b(?:Papa|Vina|Gracia|Angel)(?:\s*(?:😎|🌸|🌷|🦋|🎀|⭐)\uFE0F?)?|\p{Extended_Pictographic}\uFE0F?|[✓−☐])/gu)
		.map((s, i) => {
			const family = s.match(/\b(Papa|Vina|Gracia|Angel)\b/u)?.[1];
			if (family && /^(?:(?:😎|🌸|🌷|🦋|🎀|⭐)\uFE0F?\s*)?(?:Papa|Vina|Gracia|Angel)(?:\s*(?:😎|🌸|🌷|🦋|🎀|⭐)\uFE0F?)?$/u.test(s)) {
				return html`<span key=${i} className=${"family-identity family-" + family.toLowerCase()}><${Icon} name=${familyIcons[family]} />${family}</span>`;
			}
			const name = emojiIcons[s.replace(/\uFE0F/g, "")];
			return name
				? html`<span key=${i} className="inline-lucide"><${Icon} name=${name} /></span>`
				: s;
		});
}
