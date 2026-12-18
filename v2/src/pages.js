import {
	html,
	Icon,
	IconText,
	dayLabel,
	dateLabel,
	countTasks,
	Activity,
	DaySelector,
	Task,
	Gallery,
	timelineTasks,
	groupDone,
} from "./components.js";
import {
	Narrative,
	GroupChecklist,
	editorialNotesForView,
} from "./xperince.js";
function grouped(day) {
	return (
		day?.groups || [
			{
				id: "all",
				title: "",
				activityIds: day?.activities.map((a) => a.id) || [],
				narrative: { records: [] },
			},
		]
	).map((g) => ({
		...g,
		live: (g.activityIds || [])
			.map((id) => day.activities.find((a) => a.id === id))
			.filter(Boolean),
	}));
}
function visibleActivity(day, a) {
	return {
		...a,
		tasks: a.tasks.map((t) => ({
			...t,
			editorialNotes: editorialNotesForView(t, day),
		})),
	};
}
function groupHeader(day, group, index) {
	return group.title
		? html`<h3 className="xp-itinerary-group-title">
				${day.day === 1 ? "" : index + 1 + ". "}${group.title}
			</h3>`
		: null;
}

export function Dashboard({ days, progress, openDay, cover }) {
	const counts = days.map((d) => countTasks(d, progress));
	const total = counts.reduce((n, c) => n + c.total, 0),
		done = counts.reduce((n, c) => n + c.done, 0);
	const activities = days.reduce((n, d) => n + d.activities.length, 0);
	return html`<section className="space-y-4">
		<div className="card bg-base-100 shadow-sm">
			<div className="card-body gap-3">
				<p
					className="text-xs font-semibold uppercase tracking-wide text-primary">
					Family Edition · 13–20 Juli 2027
				</p>
				<h2 className="card-title text-2xl">
					${html`<${IconText} value=${cover.title} />`}
				</h2>
				<p className="text-sm">
					${html`<${IconText} value=${cover.dedication} />`}
				</p>
				<${Gallery} photos=${cover.photos} />
				<p className="text-sm opacity-80">
					${html`<${IconText} value=${cover.note} />`}
				</p>
				<button
					className="btn btn-primary"
					onClick=${() => openDay(1)}>
					Mulai Day 01</button
				><a
					className="btn btn-outline"
					href="#/accommodation"
					>Penginapan Tokyo</a
				>
			</div>
		</div>
		<div className="card bg-base-100 shadow-sm">
			<div className="card-body">
				<h2 className="card-title text-xl">Ringkasan perjalanan</h2>
				<p>13–20 Juli 2027 · Jepang & Singapura</p>
				<div
					className="stats stats-vertical sm:stats-horizontal bg-base-200 shadow-sm">
					<div className="stat">
						<div className="stat-title">Hari perjalanan</div>
						<div
							className="stat-value"
							data-testid="day-count">
							${days.length}
						</div>
					</div>
					<div className="stat">
						<div className="stat-title">Aktivitas</div>
						<div
							className="stat-value"
							data-testid="activity-count">
							${activities}
						</div>
					</div>
					<div className="stat">
						<div className="stat-title">Task selesai</div>
						<div
							className="stat-value text-primary"
							data-testid="task-count">
							${done}/${total}
						</div>
					</div>
				</div>
				<progress
					aria-label="Progres perjalanan"
					className="progress progress-primary"
					value=${done}
					max=${total || 1}></progress
				><a
					href="#/checklist"
					className="btn btn-outline"
					>Buka checklist</a
				>
			</div>
		</div>
		<h2 className="text-xl font-bold">Jadwal per hari</h2>
		<div className="space-y-2">
			${days.map(
				(d, i) =>
					html`<button
						key=${d.day}
						className="card bg-base-100 border border-base-300 w-full text-left"
						onClick=${() => openDay(d.day)}>
						<div className="card-body p-4 gap-2">
							<div
								className="flex items-center justify-between gap-3">
								<span className="badge badge-primary"
									>${dayLabel(d.day)}</span
								><span className="text-xs opacity-70"
									>${dateLabel(d.date)}</span
								>
							</div>
							<span className="font-semibold"
								>${html`<${IconText} value=${d.title} />`}</span
							><span className="text-xs opacity-70"
								>${counts[i].done}/${counts[i].total} task
								selesai</span
							>
						</div>
					</button>`,
			)}
		</div>
	</section>`;
}
export function Itinerary({
	days,
	selected,
	choose,
	progress,
	toggle,
	toggleAll,
}) {
	const [expanded, setExpanded] = React.useState(true);
	const day = days.find((d) => d.day === selected);
	return html`<section className="space-y-4">
		<h2 className="text-xl font-bold">Itinerary</h2>
		<div className="flex flex-wrap gap-2">
			<button
				className="btn btn-sm btn-outline"
				aria-expanded=${expanded}
				onClick=${() => setExpanded((v) => !v)}>
				${expanded ? "Tutup semua timeline" : "Buka semua timeline"}</button
			><a
				className="btn btn-sm btn-outline"
				href="#/print"
				>Cetak itinerary</a
			>
		</div>
		<${DaySelector}
			days=${days}
			selected=${selected}
			choose=${choose} />${day &&
		html`<div>
				<h2 className="text-xl font-bold">
					${html`<${IconText} value=${day.title} />`}
				</h2>
				<p className="text-sm opacity-70">${dateLabel(day.date)}</p>
				${day.intro &&
				html`<p className="text-sm">
					${html`<${IconText} value=${day.intro} />`}
				</p>`}
			</div>
			${grouped(day).map(
				(g, i) =>
					html`<section
						key=${g.id}
						className="xp-itinerary-group">
						${groupHeader(day, g, i)}${g.narrative?.records?.length
							? html`<div
									className="xp-itinerary-group-narrative">
									<${Narrative}
										records=${g.narrative.records} />
								</div>`
							: null}<${GroupChecklist}
							day=${day}
							group=${g}
							progress=${progress}
							toggle=${toggle} />${g.live.map(
							(a) =>
								html`<${Activity}
									key=${a.id}
									activity=${visibleActivity(day, a)}
									progress=${progress}
									toggle=${toggle}
									toggleAll=${toggleAll}
									expanded=${expanded} />`,
						)}${!g.live.length &&
						html`<p className="text-sm opacity-75">
							Tidak ada aktivitas terjadwal pada bagian ini.
						</p>`}
					</section>`,
			)}<${DayCompletion}
				day=${day}
				progress=${progress}
				toggleAll=${toggleAll} />`}
	</section>`;
}
export function Checklist({
	days,
	selected,
	choose,
	progress,
	toggle,
	toggleAll,
}) {
	const [filter, setFilter] = React.useState("all");
	const day = days.find((d) => d.day === selected);
	const count = day ? countTasks(day, progress) : { done: 0, total: 0 };
	const visible = (t) =>
		filter === "all" ||
		(filter === "done" ? groupDone(t, progress) : !groupDone(t, progress));
	return html`<section className="space-y-4">
		<h2 className="text-xl font-bold">Checklist timeline</h2>
		<${DaySelector}
			days=${days}
			selected=${selected}
			choose=${choose} />
		<div className="card bg-base-100">
			<div className="card-body p-4">
				<p>${count.done}/${count.total} task selesai</p>
				<button
					className="btn btn-sm btn-outline"
					onClick=${() => {
						if (
							confirm(
								"Reset seluruh checklist perjalanan versi 2? Data versi lama tetap utuh.",
							)
						) {
							toggleAll(
								days.flatMap((d) =>
									d.activities.flatMap((a) =>
										a.tasks.map((t) => t.id),
									),
								),
								false,
							);
							setFilter("all");
						}
					}}>
					Reset checklist perjalanan</button
				><progress
					className="progress progress-primary"
					aria-label="Progres harian"
					value=${count.done}
					max=${count.total || 1}></progress>
				<div
					className="join"
					role="group"
					aria-label="Filter checklist">
					${[
						["all", "Semua"],
						["pending", "Belum"],
						["done", "Selesai"],
					].map(
						([id, label]) =>
							html`<button
								key=${id}
								className=${"btn btn-sm join-item " +
								(filter === id ? "btn-primary" : "btn-outline")}
								aria-pressed=${filter === id}
								onClick=${() => setFilter(id)}>
								${label}
							</button>`,
					)}
				</div>
			</div>
		</div>
		${grouped(day).map(
			(g, i) =>
				html`<section
					className="xp-itinerary-group"
					key=${g.id}>
					${groupHeader(day, g, i)}${g.narrative?.records?.length
						? html`<div className="xp-itinerary-group-narrative">
								<${Narrative} records=${g.narrative.records} />
							</div>`
						: null}<${GroupChecklist}
						day=${day}
						group=${g}
						progress=${progress}
						toggle=${toggle} />${g.live
						.filter((a) => timelineTasks(a).some(visible))
						.map(
							(a) =>
								html`<article
									key=${a.id}
									className="card bg-base-100 border border-base-300">
									<div className="card-body p-4 gap-3">
										<h3 className="card-title text-lg">
											${html`<${IconText}
												value=${a.title} />`}
										</h3>
										${timelineTasks(a)
											.filter(visible)
											.map(
												(t) =>
													html`<${Task}
														key=${t.id}
														task=${{
															...t,
															editorialNotes:
																editorialNotesForView(
																	t,
																	day,
																),
															steps: t.steps?.map(
																(s) => ({
																	...s,
																	editorialNotes:
																		editorialNotesForView(
																			s,
																			day,
																		),
																}),
															),
														}}
														photo=${a.photos.find(
															(p) =>
																p.src ===
																t.photoSrc,
														)}
														progress=${progress}
														toggle=${toggle}
														toggleAll=${toggleAll} />`,
											)}
									</div>
								</article>`,
						)}${!g.live.length &&
					html`<p className="text-sm opacity-75">
						Tidak ada aktivitas terjadwal pada bagian ini.
					</p>`}
				</section>`,
		)}${day &&
		!day.activities.some((a) => timelineTasks(a).some(visible)) &&
		html`<div className="alert">Tidak ada task dalam filter ini.</div>`}
	</section>`;
}

export function PrintItinerary({ days, cover, progress }) {
	return html`<section className="print-itinerary space-y-4">
		<div className="print-controls flex flex-wrap gap-2">
			<a
				className="btn btn-outline"
				href="#/itinerary"
				>Kembali ke itinerary</a
			><button
				className="btn btn-primary"
				onClick=${() => window.print()}>
				Cetak / Simpan PDF
			</button>
		</div>
		<h2 className="text-2xl font-bold">
			${html`<${IconText} value=${cover.title} />`}
		</h2>
		<p>13–20 Juli 2027 · Itinerary lengkap tanpa foto</p>
		${days.map(
			(d) =>
				html`<section
					key=${d.day}
					className="print-day">
					<h3 className="text-xl font-bold">
						${dayLabel(d.day)} · ${dateLabel(d.date)} ·
						${html`<${IconText} value=${d.title} />`}
					</h3>
					<p>${d.intro}</p>
					${grouped(d).map(
						(g, i) =>
							html`<section
								key=${g.id}
								className="print-group">
								${g.title &&
								html`<h4>
									${d.day === 1 ? "" : i + 1 + ". "}${g.title}
								</h4>`}${(g.narrative?.records || []).map(
									(r) =>
										html`<section
											className="print-narrative-record"
											key=${r.id}>
											${r.title &&
											html`<h5>
												${r.title}
											</h5>`}${r.status &&
											html`<small
												>${r.status === "alternative"
													? "Alternatif"
													: r.status === "optional"
														? "Opsional"
														: r.status ===
															  "not-scheduled"
															? "Tidak dijadwalkan"
															: r.status ===
																  "historical"
																? "Referensi MD awal"
																: r.status ===
																	  "shopping-guide"
																	? "Panduan kawasan"
																	: "Spot foto pilihan"}</small
											>`}${r.blocks
												.filter(
													(b) =>
														b.type ===
															"paragraph" ||
														b.type === "heading",
												)
												.map(
													(b, j) =>
														html`<p key=${j}>
															${html`<${IconText}
																value=${b.text} />`}
														</p>`,
												)}${r.blocks
												.filter(
													(b) => b.type === "links",
												)
												.flatMap((b) => b.items)
												.map(
													(l, i) =>
														html`<p key=${i}>
															<a href=${l.url}
																>${l.label ||
																l.url}</a
															>
														</p>`,
												)}
										</section>`,
								)}${g.checklist &&
								html`<section className="print-group-checklist">
									<strong>${g.checklist.title}</strong>
									<p>
										${g.checklist.items.filter(
											(i) => progress[i.id] === true,
										).length}/${g.checklist.items.length}
										selesai
									</p>
									${g.checklist.items.map((i) => {
										const task = d.activities
											.flatMap((a) => a.tasks)
											.find((t) => t.id === i.taskId);
										return html`<p key=${i.id}>
											${progress[i.id] === true
												? "☑"
												: "☐"}
											${task?.editorialNotes?.[
												i.noteIndex
											] ||
											"Referensi checklist tidak ditemukan"}
										</p>`;
									})}
								</section>`}${g.live.map(
									(a) =>
										html`<article
											key=${a.id}
											className="print-activity">
											<h4 className="font-semibold">
												${html`<${IconText}
													value=${a.title} />`}
											</h4>
											<p>
												${html`<${IconText}
													value=${a.description} />`}
											</p>
											<p>${a.cost}</p>
											${a.timelineGroups
												.flatMap((g) =>
													g.ids
														.map((id) =>
															a.tasks.find(
																(t) =>
																	t.id === id,
															),
														)
														.filter(Boolean),
												)
												.map(
													(t) =>
														html`<div
															key=${t.id}
															className="print-task">
															<p>
																<strong
																	>${progress[
																		t.id
																	] === true
																		? "☑"
																		: "☐"}
																	${t.clock ||
																	""}</strong
																>
																${html`<${IconText}
																	value=${t.detail ||
																	t.text} />`}
															</p>
															${t.stepCost &&
															!String(
																t.detail || "",
															).includes(
																t.stepCost,
															) &&
															html`<p>
																${html`<${IconText}
																	value=${t.stepCost} />`}
															</p>`}${editorialNotesForView(
																t,
																d,
															).map(
																(n, i) =>
																	html`<p
																		key=${i}>
																		${html`<${IconText}
																			value=${n} />`}
																	</p>`,
															)}${(
																t.links || []
															).map(
																(l, i) =>
																	html`<p
																		key=${i}>
																		<a
																			href=${l.url}
																			>${l.label ||
																			l.url}</a
																		>
																	</p>`,
															)}
														</div>`,
												)}
										</article>`,
								)}
							</section>`,
					)}
				</section>`,
		)}
	</section>`;
}

export function DayCompletion({ day, progress, toggleAll }) {
	const ids = day.activities.flatMap((a) => a.tasks.map((t) => t.id));
	const { done, total } = countTasks(day, progress);
	const complete = total > 0 && done === total;
	const partial = ids.some((id) => progress[id] === true);
	return html`<article className="card bg-base-100 border border-base-300">
		<div className="card-body p-4">
			<div className="day-completion">
				<button
					type="button"
					className="timeline-group-toggle"
					role="checkbox"
					aria-checked=${complete ? true : partial ? "mixed" : false}
					aria-label=${complete
						? "Batalkan seluruh checklist hari ini"
						: "Tandai seluruh itinerary hari ini selesai"}
					onClick=${() => {
						if (
							complete &&
							!confirm("Batalkan seluruh checklist hari ini?")
						)
							return;
						toggleAll(ids, !complete);
					}}>
					<span
						className="timeline-dot"
						aria-hidden="true"
						>${(complete || partial) &&
						html`<${Icon}
							name=${complete ? "Check" : "Minus"} />`}</span
					>
				</button>
				<div>
					<h3 className="card-title text-lg">
						Itinerary ${dayLabel(day.day)} selesai
					</h3>
					<p className="text-sm">${done}/${total} kegiatan selesai</p>
				</div>
			</div>
			<progress
				className="progress progress-primary"
				aria-label="Progres itinerary harian"
				value=${done}
				max=${total || 1}></progress>
		</div>
	</article>`;
}
