import { enabled, choose, adjustDays } from "./scheduler.js";
import { html, Icon, IconText, Gallery, Links } from "./components.js";
const { useState, useEffect } = React;
function inline(s, photos = []) {
	return cleanText(s)
		.split(/(@@XPPHOTO\d+:[^@]*@@)/g)
		.flatMap((part, k) => {
			const im = part.match(/^@@XPPHOTO(\d+):([^@]*)@@$/);
			if (im)
				return [
					html`<${Photo}
						key=${"photo-" + k}
						p=${photos[Number(im[1])]}
						alt=${decodeURIComponent(im[2])} />`,
				];
			return inlineText(part, photos);
		});
}
function inlineText(s, photos = []) {
	return s
		.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^)]+\))/g)
		.map((p, i) => {
			const m = p.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
			return m &&
				m[2].startsWith("https://images.openai.com/static-rsc-4/") &&
				photos.some((p) => p.url === m[2])
				? html`<${Photo}
						key=${i}
						p=${photos.find((p) => p.url === m[2])}
						alt=${m[1]} />`
				: m
					? html`<a
							key=${i}
							href=${m[2]}
							target="_blank"
							rel="noopener noreferrer"
							>${m[1]}</a
						>`
					: p.startsWith("**")
						? html`<strong key=${i}
								><${IconText} value=${p.slice(2, -2)}
							/></strong>`
						: p.startsWith("*") && p.endsWith("*")
							? html`<em key=${i}>${p.slice(1, -1)}</em>`
							: html`<${IconText}
									key=${i}
									value=${p} />`;
		});
}
function cleanText(s) {
	return String(s ?? "")
		.replace(/&(?:amp;)?(?:#x20|#32|nbsp);/gi, " ")
		.replace(/&#xA0;|&#160;/gi, " ")
		.trim();
}
function taskExtra(t) {
	const short = cleanText(t.text),
		detail = cleanText(t.detail);
	if (!detail || detail === short || short.includes(detail)) return "";
	let extra = detail;
	if (detail.startsWith(short)) extra = detail.slice(short.length).trim();
	else {
		const withoutIcon = short.replace(/^[^\p{L}\p{N}]+/u, "").trim();
		if (withoutIcon && detail.startsWith(withoutIcon))
			extra = detail.slice(withoutIcon.length).trim();
	}
	if (t.stepCost && extra.endsWith(t.stepCost))
		extra = extra.slice(0, -t.stepCost.length).trim();
	return extra;
}
function prose(s, photos = []) {
	return cleanText(s)
		.split(/\r?\n/)
		.map((line, i) => {
			const v = cleanText(line);
			if (!v) return null;
			const m = v.match(/^(#{1,6})\s+(.+)$/);
			if (m) {
				const tag = "h" + Math.max(3, Math.min(6, m[1].length));
				return html`<${tag} key=${i}>${inline(m[2], photos)}</${tag}>`;
			}
			return html`<p key=${i}>${inline(v, photos)}</p>`;
		});
}

const narrativeStatusLabels = {
	alternative: "Alternatif · tidak terjadwal",
	optional: "Opsional · jika waktu cukup",
	"optional-photo-spot": "Spot foto jika cuaca mendukung",
	"not-scheduled": "Tidak termasuk jadwal aktif",
	historical: "Referensi MD awal",
	"shopping-guide": "Panduan belanja kawasan",
};
export function editorialNotesForView(t, day) {
	const refs = (day?.groups || [])
		.flatMap((g) => g.checklist?.items || [])
		.filter((x) => x.taskId === t.id);
	const claimed = new Set(refs.map((x) => x.noteIndex));
	return (t.editorialNotes || []).filter(
		(n, i) =>
			!claimed.has(i) && !cleanText(t.detail).includes(cleanText(n)),
	);
}
export function GroupChecklist({ day, group, progress = {}, toggle }) {
	const c = group?.checklist;
	if (!c || !day) return null;
	const taskMap = new Map(
		day.activities.flatMap((a) => a.tasks).map((t) => [t.id, t]),
	);
	const items = c.items
		.map((ref) => ({
			...ref,
			text: taskMap.get(ref.taskId)?.editorialNotes?.[ref.noteIndex],
		}))
		.filter((x) => x.text);
	const done = items.filter((x) => progress[x.id] === true).length;
	return html`<section
		className="xp-group-checklist"
		aria-label=${c.title}>
		<div className="xp-checklist-title">
			<strong>${c.title}</strong
			><span>${done}/${items.length} selesai</span>
		</div>
		${items.map(
			(x) =>
				html`<label
					className="xp-group-checklist-row"
					key=${x.id}
					><input
						type="checkbox"
						checked=${progress[x.id] === true}
						onChange=${(e) =>
							toggle?.(x.id, e.target.checked)} /><span
						>${inline(x.text)}</span
					></label
				>`,
		)}
	</section>`;
}
function PhotoAttribution({ p }) {
	const credit = cleanText(p.credit),
		src = cleanText(p.source);
	if (!credit && !src) return null;
	return html`<small className="xp-photo-attribution"
		>${credit && !cleanText(p.alt).includes(credit)
			? html`<span>${credit}</span>`
			: null}${/^https?:\/\//i.test(src)
			? html`<a
					href=${src}
					target="_blank"
					rel="noopener noreferrer"
					>Sumber foto</a
				>`
			: null}</small
	>`;
}
export function Narrative({ records, blocks = [] }) {
	return (records || [{ id: "legacy", blocks }]).map(
		(r) =>
			html`<section
				className="xp-narrative-record"
				key=${r.id}>
				${r.title &&
				html`<h4>${inline(r.title)}</h4>`}${narrativeStatusLabels[
					r.status
				] &&
				html`<small className="xp-record-status"
					>${narrativeStatusLabels[r.status]}</small
				>`}<${NarrativeBlocks} blocks=${r.blocks} />
			</section>`,
	);
}
function NarrativeBlocks({ blocks = [] }) {
	return blocks.map((b, i) =>
		b.type === "heading"
			? html`<h4 key=${i}>${inline(b.text)}</h4>`
			: b.type === "photos"
				? html`<div
						className="xp-gallery"
						key=${i}>
						${b.items.map((p, k) =>
							p.src
								? html`<figure key=${k}>
										<a href=${"../" + p.full}
											><img
												loading="lazy"
												src=${"../" + p.src}
												alt=${p.alt}
										/></a>
										<figcaption>
											${p.alt}<${PhotoAttribution}
												p=${p} />
										</figcaption>
									</figure>`
								: html`<${Photo}
										key=${k}
										p=${p}
										alt=${p.alt} />`,
						)}
					</div>`
				: b.type === "links"
					? html`<${Links}
							key=${i}
							items=${b.items} />`
					: html`<div key=${i}>${prose(b.text)}</div>`,
	);
}
function Photo({ p, alt }) {
	const local = [p.path, p.thumb].filter((v) => typeof v === "string" && /^foto\/[\w./%-]+$/i.test(v) && !v.split("/").includes(".."));
	const candidates = [...new Set(local)].map((v) => ({ src: "../" + v + "?v=2.78", online: false }));
	if (/^https:\/\/images\.openai\.com\/static-rsc-4\//.test(p.url || ""))
		candidates.push({ src: p.url, online: true });
	const [stage, setStage] = useState(0);
	const current = candidates[stage];
	return html`<figure>
		${!current
			? html`<div className="xp-missing"><${Icon} name="ImageOff" /><small>Foto tidak tersedia</small></div>`
			: html`<a className="photo-online-anchor" href=${current.src} target="_blank" rel="noopener noreferrer">
				<img key=${stage} loading="eager" decoding="async" referrerpolicy="no-referrer"
					src=${current.src} alt=${alt} onError=${() => setStage((v) => v + 1)} />
				${current.online && html`<span className="photo-cloud" title="Foto online"><${Icon} name="Cloud" /></span>`}
			</a>`}
		<figcaption>${alt}<${PhotoAttribution} p=${p} /></figcaption>
	</figure>`;
}
function displayActivities(day, originalDays, choices) {
	const original = originalDays.find((d) => d.day === day.day) || day;
	return original.activities.map((a) => {
		const active = day.activities.find((b) => b.id === a.id);
		if (enabled(a, choices)) return active || a;
		let preview;
		try {
			preview = adjustDays(
				originalDays,
				choose(originalDays, choices, a.id, true),
			)
				.find((d) => d.day === day.day)
				?.activities.find((b) => b.id === a.id);
		} catch {}
		return {
			...(preview || a),
			selectionSkipped: true,
			previewUnavailable: !preview,
			retainedTransit: active,
		};
	});
}

function stepCost(t) {
	return t.stepCost || "";
}
// Keep canonical photo records intact; curate the visible travel gallery only.
function visibleNarrative(a) {
	const records = a.narrative?.records;
	if (a.id !== "day1-journey" || !records) return records;
	const all = records.flatMap(r => r.blocks || []).filter(b => b.type === "photos").flatMap(b => b.items);
	const picks = [0, 2, 3, 4, 18].map(i => all[i]).filter(Boolean);
	let shown = false;
	return records.map(r => ({...r, blocks: (r.blocks || []).flatMap(b => {
		if (b.type !== "photos") return [b];
		if (shown) return [];
		shown = true;
		return [{...b, items: picks}];
	})}));
}
function relatedPhotos(a, days) {
	if (a.id === "day1-journey") return [];
	const own = new Set(),
		catalog = new Map();
	for (const rec of a.narrative?.records || [])
		for (const bl of rec.blocks || [])
			if (bl.type === "photos")
				for (const p of bl.items || []) if (p.src) own.add(p.src);
	for (const day of days)
		for (const obj of [day, ...(day.groups || []), ...day.activities])
			for (const rec of obj.narrative?.records || [])
				for (const bl of rec.blocks || [])
					if (bl.type === "photos")
						for (const p of bl.items || [])
							if (p.src) catalog.set(p.src, p);
	return [...new Set((a.tasks || []).map((t) => t.photoSrc).filter(Boolean))]
		.filter((src) => !own.has(src))
		.map((src) => catalog.get(src))
		.filter(Boolean);
}
function ExperienceDays({
	days,
	originalDays,
	choices,
	chooseActivity,
	progress = {},
	toggle,
}) {
	return html`<div className="xp-synced-days">
		${days.map(
			(day) =>
				html`<section
					className="xp-day"
					key=${day.day}>
					<h1 className="xp-day-date">
						DAY ${day.day} —
						${new Date(day.date + "T12:00:00Z").toLocaleDateString(
							"id-ID",
							{
								weekday: "long",
								day: "numeric",
								month: "long",
								year: "numeric",
								timeZone: "UTC",
							},
						)}
					</h1>
					<h2 className="xp-day-title">
						${cleanText(day.title).replace(/^#{1,6}\s+/, "")}
					</h2>
					${day.narrative?.records?.length > 0 &&
					html`<div className="xp-day-narrative">
						<${Narrative} records=${day.narrative.records} />
					</div>`}
					<div className="xp-itinerary-groups">
						${(
							day.groups ||
							originalDays.find((d) => d.day === day.day)
								?.groups || [
								{
									id: "all",
									title: "Jadwal perjalanan",
									activityIds: displayActivities(
										day,
										originalDays,
										choices,
									).map((a) => a.id),
								},
							]
						).map(
							(group, i) =>
								html`<section
									className="xp-itinerary-group"
									key=${group.id}>
									${group.title &&
									html`<h3
										className="xp-itinerary-group-title">
										${day.day === 1
											? ""
											: i + 1 + ". "}${inline(
											group.title,
										)}
									</h3>`}${group.status ===
										"not-in-active-itinerary" &&
									html`<p>
										Bagian Markdown awal; tidak termasuk
										itinerary aktif.
									</p>`}${group.relatedActivityIds?.length &&
									html`<p>
										Jadwal bagian ini tercakup dalam kartu
										aktivitas terkait.
									</p>`}${group.narrative?.records?.length
										? html`<div
												className="xp-itinerary-group-narrative">
												<${Narrative}
													records=${group.narrative
														.records} />
											</div>`
										: null}<${GroupChecklist}
										day=${day}
										group=${group}
										progress=${progress}
										toggle=${toggle} />${!group.activityIds
										.length &&
									html`<p className="xp-group-no-active">
										Tidak ada aktivitas terjadwal pada
										bagian ini.
									</p>`}
									<div className="xp-itinerary-cards">
										${displayActivities(
											day,
											originalDays,
											choices,
										)
											.filter((a) =>
												group.activityIds.includes(
													a.id,
												),
											)
											.map(
												(a) =>
													html`<article
														className="xp-itinerary-card"
														key=${a.id}>
														<h3
															className="xp-destination-title">
															<${IconText}
																value=${a.title} />
														</h3>
														<div
															className="xp-destination-narrative">
															${a.narrative
																? html`<${Narrative}
																		records=${visibleNarrative(a)}
																		blocks=${a
																			.narrative
																			.blocks} />`
																: html`${!a.selectionSkipped &&
																		html`<${Gallery}
																			photos=${a.photos.slice(
																				0,
																				3,
																			)} />`}${!a
																			.experience
																			?.editorial
																			?.length &&
																		a
																			.experience
																			?.narrative &&
																		html`<div>
																			${prose(
																				a
																					.experience
																					.narrative,
																			)}
																		</div>`}${(
																			a
																				.experience
																				?.editorial ||
																			[]
																		).map(
																			(
																				s,
																				i,
																			) =>
																				html`<section
																					key=${i}>
																					${s.title &&
																					html`<h4>
																						${inline(
																							cleanText(
																								s.title,
																							).replace(
																								/^#{1,6}\s+/,
																								"",
																							),
																						)}
																					</h4>`}${s.blocks.map(
																						(
																							b,
																							j,
																						) =>
																							b.type ===
																							"photos"
																								? html`<div
																										className="xp-gallery"
																										key=${j}>
																										${b.items.map(
																											(
																												p,
																												k,
																											) =>
																												html`<${Photo}
																													key=${k}
																													p=${p}
																													alt=${p.alt} />`,
																										)}
																									</div>`
																								: html`<div
																										key=${j}>
																										${prose(
																											b.text,
																										)}
																									</div>`,
																					)}
																				</section>`,
																		)}<${Links}
																			items=${a.links} />`}${relatedPhotos(
																a,
																originalDays,
															).length
																? html`<div
																		className="xp-referenced-photos">
																		${relatedPhotos(
																			a,
																			originalDays,
																		).map(
																			(
																				p,
																				i,
																			) =>
																				html`<figure
																					key=${p.src +
																					i}>
																					<a
																						href=${"../" +
																						p.full}
																						target="_blank"
																						rel="noopener noreferrer"
																						><img
																							loading="lazy"
																							src=${"../" +
																							p.src}
																							alt=${p.alt}
																					/></a>
																					<figcaption>
																						${p.alt}<${PhotoAttribution}
																							p=${p} />
																					</figcaption>
																				</figure>`,
																		)}
																	</div>`
																: null}
														</div>
														<div
															className=${"xp-itinerary-meta" +
															(a.selectionSkipped
																? " xp-option-inactive"
																: "")}>
															${(
																a.timelineGroups ||
																a.tasks.map(
																	(t) => ({
																		ids: [
																			t.id,
																		],
																		clock: t.clock,
																	}),
																)
															).map((g) => {
																const tasks =
																	g.ids
																		.map(
																			(
																				id,
																			) =>
																				a.tasks.find(
																					(
																						t,
																					) =>
																						t.id ===
																						id,
																				),
																		)
																		.filter(
																			Boolean,
																		);
																return html`<div
																	className=${"xp-timeline-group" +
																	(a.selection
																		?.mode ===
																	"optional"
																		? " xp-timeline-selectable"
																		: "")}
																	key=${g
																		.ids[0]}
																	role=${a
																		.selection
																		?.mode ===
																	"optional"
																		? "button"
																		: undefined}
																	tabindex=${a
																		.selection
																		?.mode ===
																	"optional"
																		? 0
																		: undefined}
																	aria-pressed=${a
																		.selection
																		?.mode ===
																	"optional"
																		? !a.selectionSkipped
																		: undefined}
																	onClick=${a
																		.selection
																		?.mode ===
																	"optional"
																		? () =>
																				chooseActivity?.(
																					a.id,
																					!!a.selectionSkipped,
																				)
																		: undefined}
																	onKeyDown=${a
																		.selection
																		?.mode ===
																	"optional"
																		? (
																				e,
																			) => {
																				if (
																					e.key ===
																						"Enter" ||
																					e.key ===
																						" "
																				) {
																					e.preventDefault();
																					chooseActivity?.(
																						a.id,
																						!!a.selectionSkipped,
																					);
																				}
																			}
																		: undefined}>
																	<${Icon}
																		name="Clock" />
																	<div>
																		${a
																			.selection
																			?.mode ===
																			"optional" &&
																		html`<small
																			className="xp-timeline-choice-status"
																			>${a.selectionSkipped
																				? "○ Opsional · klik untuk memilih"
																				: "✓ Opsional · klik untuk membatalkan"}${a
																				.selection
																				.exclusive
																				? " · pilih salah satu"
																				: ""}${a.selectionSkipped &&
																			a.previewUnavailable
																				? " · konflik jadwal belum terselesaikan"
																				: ""}</small
																		>`}<strong
																			className=${g.timeStatus ===
																			"fixed"
																				? "xp-time-fixed"
																				: g.timeStatus ===
																					  "scheduled-target"
																					? "xp-time-target"
																					: ""}
																			>${g.clock ||
																			tasks[0]
																				?.clock}</strong
																		>${g.timeStatus ===
																			"fixed" &&
																		html`<small
																			className="xp-time-fixed"
																			>Jadwal
																			tetap
																			·
																			tiket</small
																		>`}${g.timeStatus ===
																			"scheduled-target" &&
																		html`<small
																			className="xp-time-target"
																			>Target
																			jadwal
																			·
																			konfirmasi
																			ulang</small
																		>`}
																		<div
																			className="xp-timeline-steps">
																			${tasks.map(
																				(
																					t,
																				) =>
																					html`<div
																						key=${t.id}
																						className="xp-timeline-step">
																						<small
																							className=${"xp-step-time" +
																							(g.timeStatus ===
																							"fixed"
																								? " xp-time-fixed"
																								: "")}
																							>${t.clock}</small
																						>
																						<div
																							className="xp-step-description">
																							<${IconText}
																								value=${t.text} />${t.critical &&
																							html`<span
																								className="xp-task-flag"
																								>Penting</span
																							>`}${t.optional &&
																							html`<span
																								className="xp-task-flag"
																								>Opsional</span
																							>`}
																						</div>
																						${stepCost(
																							t,
																						) &&
																						html`<small
																							className="xp-step-cost"
																							>${stepCost(
																								t,
																							)}</small
																						>`}${taskExtra(
																							t,
																						) &&
																						html`<div
																							className="xp-step-detail">
																							${prose(
																								taskExtra(
																									t,
																								),
																							)}
																						</div>`}${editorialNotesForView(
																							t,
																							day,
																						).map(
																							(
																								n,
																								i,
																							) =>
																								html`<div
																									className="xp-step-note"
																									key=${i}>
																									${prose(
																										n,
																									)}
																								</div>`,
																						)}${t
																							.links
																							?.length
																							? html`<div
																									className="xp-step-links">
																									<${Links}
																										items=${t.links} />
																								</div>`
																							: null}
																					</div>`,
																			)}
																		</div>
																	</div>
																</div>`;
															})}${a.selectionSkipped &&
															a.retainedTransit &&
															html`<div
																className="xp-retained-transit">
																<small
																	>Transit
																	yang tetap
																	diperlukan ·
																	jadwal
																	aktif</small
																>
																<div
																	className="xp-itinerary-meta">
																	${a.retainedTransit.timelineGroups.map(
																		(g) =>
																			html`<div
																				key=${g
																					.ids[0]}>
																				<${Icon}
																					name="Clock" />
																				<div>
																					<strong
																						>${g.clock}</strong
																					>${g.ids.map(
																						(
																							id,
																						) =>
																							html`<div
																								key=${id}>
																								<${IconText}
																									value=${a.retainedTransit.tasks.find(
																										(
																											t,
																										) =>
																											t.id ===
																											id,
																									)
																										?.text ||
																									""} />
																							</div>`,
																					)}
																				</div>
																			</div>`,
																	)}
																</div>
															</div>`}
														</div>
														${a.cost &&
														html`<p
															className="xp-activity-total">
															${a.selectionSkipped
																? "Jika dipilih: "
																: ""}${/^Total:\s*/i.test(
																a.cost,
															)
																? a.cost
																: "Total: " +
																	a.cost}
														</p>`}
													</article>`,
											)}
									</div>
								</section>`,
						)}
					</div>
				</section>`,
		)}
	</div>`;
}
export function Xperince({
	days,
	guides,
	section = "home",
	originalDays = days,
	choices = {},
	chooseActivity,
	progress = {},
	toggle,
}) {
	const data = guides[section === "prep" ? "preparation" : section];
	if (!data) return html`<p role="status">Konten tidak tersedia</p>`;
	const menu = [
		["food", "Kuliner", "Utensils"],
		["classic", "Jepang klasik", "Landmark"],
		["transport", "Transportasi", "TrainFront"],
		["budget", "Budget", "Wallet"],
		["prep", "Persiapan", "ListChecks"],
		["memories", "Kenangan", "Camera"],
		["accommodation", "Penginapan", "House"],
		["dashboard", "Ringkasan", "LayoutDashboard"],
		["settings", "Pengaturan", "Settings"],
	];
	function render(b, i) {
		if (b.type === "trip-meta")
			return html`<div
				className="xp-trip-meta"
				key=${i}>
				<div>
					<${Icon} name="CalendarDays" /><strong
						>${b.duration}</strong
					>
				</div>
				<div>
					<${Icon} name="CalendarRange" /><span>${b.dates}</span>
				</div>
			</div>`;
		if (b.type === "photos")
			return html`<div
				key=${i}
				className="xp-gallery">
				${b.items.map(
					(v, j) =>
						html`<${Photo}
							key=${j}
							p=${data.photos[v.index]}
							alt=${v.alt} />`,
				)}
			</div>`;
		if (b.type === "heading") {
			const tag = "h" + b.level;
			return html`<${tag} key=${i}>${inline(b.text, data.photos)}</${tag}>`;
		}
		if (b.type === "cards")
			return html`<div
				className="xp-itinerary-cards"
				key=${i}>
				${b.rows.map(
					(r, k) =>
						html`<article
							className="xp-itinerary-card xp-guide-card"
							key=${k}>
							${r.map(
								(v, c) =>
									html`<div key=${c}>
										<small>${b.headers[c] || ""}</small>
										<div>${inline(v, data.photos)}</div>
									</div>`,
							)}
						</article>`,
				)}
			</div>`;
		return html`<div
			key=${i}
			className="xp-paragraph">
			${prose(b.text, data.photos)}
		</div>`;
	}
	return html`<article className="xp-article">
		${section === "home" &&
		html`<div className="xp-menu-grid">
			${menu.map(
				([id, label, icon]) =>
					html`<a
						className="xp-menu-button"
						href=${"#/" + id}
						key=${id}
						><${Icon} name=${icon} />${label}</a
					>`,
			)}
		</div>`}${data.blocks
			.filter(
				(b) =>
					!/Merah: jadwal tetap|Jingga: target jadwal eksternal/i.test(
						b.text || "",
					),
			)
			.map(render)}${section === "home" &&
		html`<${ExperienceDays}
			days=${days}
			originalDays=${originalDays}
			choices=${choices}
			chooseActivity=${chooseActivity}
			progress=${progress}
			toggle=${toggle} />`}
	</article>`;
}
