import { html, IconText, Gallery, Links, Task } from "./components.js";
import {
	loadPrep,
	savePrep,
	resetPrep,
	loadBudget,
	saveBudget,
	exportBackup,
	restoreBackup,
} from "./storage.js";
const rupiah = (n) =>
	new Intl.NumberFormat("id-ID", {
		style: "currency",
		currency: "IDR",
		maximumFractionDigits: 0,
	}).format(n);
export function Budget({ data }) {
	const [values, setValues] = React.useState(loadBudget),
		[error, setError] = React.useState("");
	const amount = (i) =>
		Number.isFinite(values[i.id]) ? values[i.id] : i.amount;
	const reserve = Number.isFinite(values.reserve)
		? values.reserve
		: data.reserve;
	const total = data.items.reduce((n, i) => n + amount(i), 0);
	function change(id, value) {
		const n = Number(value);
		if (!Number.isFinite(n) || n < 0 || n > (id === "reserve" ? 100 : 1e12))
			return;
		const next = { ...values, [id]: n };
		if (saveBudget(next)) {
			setValues(next);
			setError("");
		} else setError("Anggaran gagal disimpan");
	}
	return html`<section className="space-y-4">
		<h2 className="text-xl font-bold">Budget planner</h2>
		<div className="card bg-base-100">
			<div className="card-body">
				<p className="text-sm">
					${html`<${IconText} value=${data.note} />`}
				</p>
				<p className="text-sm opacity-70">
					Nilai awal disalin dari itinerary lama; bukan konfirmasi
					biaya aktual.
				</p>
				<div
					className="stats stats-vertical sm:stats-horizontal bg-base-200">
					<div className="stat">
						<div className="stat-title">Subtotal</div>
						<div
							className="stat-value text-xl"
							data-testid="budget-total">
							${rupiah(total)}
						</div>
					</div>
					<div className="stat">
						<div className="stat-title">Dengan cadangan</div>
						<div
							className="stat-value text-xl"
							data-testid="budget-grand">
							${rupiah(Math.round(total * (1 + reserve / 100)))}
						</div>
					</div>
				</div>
				${error &&
				html`<div
					className="alert alert-error"
					role="alert">
					${error}
				</div>`}${data.items.map(
					(i) =>
						html`<label
							key=${i.id}
							className="flex flex-col gap-1"
							><span className="text-sm"
								>${html`<${IconText} value=${i.label} />`}</span
							><input
								className="input input-bordered w-full"
								type="number"
								min="0"
								max="1000000000000"
								step="1"
								inputmode="numeric"
								value=${amount(i)}
								onChange=${(e) => change(i.id, e.target.value)}
						/></label>`,
				)}<label className="flex flex-col gap-1"
					><span>Cadangan (%)</span
					><input
						className="input input-bordered w-full"
						type="number"
						min="0"
						max="100"
						value=${reserve}
						onChange=${(e) => change("reserve", e.target.value)}
				/></label>
			</div>
		</div>
	</section>`;
}
export function Prep({ items }) {
	const [progress, setProgress] = React.useState(loadPrep),
		[error, setError] = React.useState("");
	const done = items.filter((t) => progress[t.id] === true).length;
	function toggle(id, value) {
		if (savePrep(id, value)) setProgress((p) => ({ ...p, [id]: value }));
		else setError("Progres tidak dapat disimpan");
	}
	return html`<section className="space-y-4">
		<h2 className="text-xl font-bold">Checklist persiapan</h2>
		<div className="card bg-base-100">
			<div className="card-body">
				<p>${done}/${items.length} selesai</p>
				<button
					className="btn btn-sm btn-outline"
					onClick=${() => {
						if (
							!confirm(
								"Reset checklist persiapan versi 2? Data lama tetap utuh.",
							)
						)
							return;
						if (resetPrep(items.map((t) => t.id)))
							setProgress(loadPrep());
						else setError("Progres tidak dapat disimpan");
					}}>
					Reset checklist persiapan</button
				><progress
					className="progress progress-primary"
					aria-label="Progres persiapan"
					value=${done}
					max=${items.length || 1}></progress
				>${error && html`<p role="alert">${error}</p>`}${items.map(
					(t) =>
						html`<${Task}
							key=${t.id}
							task=${t}
							progress=${progress}
							toggle=${toggle} />`,
				)}
			</div>
		</div>
	</section>`;
}
export function Food({ items }) {
	return html`<section className="space-y-4">
		<h2 className="text-xl font-bold">Food guide</h2>
		<p className="text-sm">
			Harga referensi 2026, cek kembali cabang dan harga pada 2027.
		</p>
		${items.map(
			(i) =>
				html`<article
					key=${html`<${IconText} value=${i.title} />`}
					className="card bg-base-100">
					<div className="card-body">
						<h3 className="card-title">
							${html`<${IconText} value=${i.title} />`}
						</h3>
						${i.details.map(
							(p, n) =>
								html`<p
									key=${n}
									className="text-sm">
									${html`<${IconText} value=${p} />`}
								</p>`,
						)}<${Gallery} photos=${i.photos} />
					</div>
				</article>`,
		)}
	</section>`;
}
export function Queue({ rows }) {
	return html`<section className="space-y-4">
		<h2 className="text-xl font-bold">Reservasi & antrean</h2>
		${rows.slice(1).map(
			(r, i) =>
				html`<article
					key=${i}
					className="card bg-base-100">
					<div className="card-body">
						<h3 className="card-title">
							${html`<${IconText} value=${r[0]} />`}
						</h3>
						<p className="font-semibold text-sm">
							${html`<${IconText} value=${r[1]} />`}
						</p>
						<p className="text-sm">
							${html`<${IconText} value=${r[2]} />`}
						</p>
					</div>
				</article>`,
		)}
	</section>`;
}
export function Sources({ items }) {
	return html`<section className="space-y-4">
		<h2 className="text-xl font-bold">Referensi resmi & foto</h2>
		<p className="text-sm">
			Referensi Desember 2026; cek ulang Juli 2027. Periksa lisensi foto
			sebelum publikasi.
		</p>
		<div className="card bg-base-100">
			<div className="card-body"><${Links} items=${items} /></div>
		</div>
	</section>`;
}
export function Accommodation({ data }) {
	return html`<section className="space-y-4">
		<h2 className="text-xl font-bold">Penginapan</h2>
		<article className="card bg-base-100">
			<div className="card-body">
				<h3 className="card-title">
					${html`<${IconText} value=${data.title} />`}
				</h3>
				${data.details.map(
					(p, i) =>
						html`<p
							key=${i}
							className="text-sm">
							${html`<${IconText} value=${p} />`}
						</p>`,
				)}
				<p className="alert text-sm">
					Foto lingkungan dan contoh aktivitas, bukan foto asli
					apartemen. Lokasi pada peta masih perkiraan.
				</p>
				<${Gallery} photos=${data.photos} /><${Links}
					items=${data.links} />
			</div>
		</article>
	</section>`;
}
export function Settings({ days, extras, theme, changeTheme }) {
	const [message, setMessage] = React.useState(""),
		[busy, setBusy] = React.useState(false);
	function backup() {
		try {
			const blob = new Blob(
				[JSON.stringify(exportBackup(days, extras), null, 2)],
				{ type: "application/json" },
			);
			const url = URL.createObjectURL(blob),
				a = document.createElement("a");
			a.href = url;
			a.download = "family-trip-v2-backup.json";
			a.click();
			setTimeout(() => URL.revokeObjectURL(url), 1000);
			setMessage("Backup dibuat");
		} catch (e) {
			setMessage(e.message);
		}
	}
	async function restore(e) {
		const file = e.target.files?.[0];
		if (!file) return;
		try {
			if (file.size > 1000000) throw Error("File backup terlalu besar");
			const data = JSON.parse(await file.text());
			if (
				!confirm(
					"Ganti progres dan pengaturan preview dengan backup ini? Data website lama tidak diubah.",
				)
			)
				return;
			restoreBackup(data, days, extras);
			location.reload();
		} catch (e) {
			setMessage(e.message);
		} finally {
			e.target.value = "";
		}
	}
	async function offline() {
		setBusy(true);
		try {
			if (!("caches" in window)) throw Error("Cache tidak didukung");
			const paths = [
				...new Set(
					[
						...days.flatMap((d) =>
							d.activities.flatMap((a) => a.photos),
						),
						...extras.food.flatMap((f) => f.photos),
						...extras.accommodation.photos,
						...extras.cover.photos,
					]
						.map((p) => p.src)
						.filter(
							(p) =>
								/^foto\/thumb\/[\w./%-]+$/i.test(p) &&
								!p.split("/").includes(".."),
						),
				),
			];
			const cache = await caches.open("family-trip-v2-thumbnails-1");
			let ok = 0,
				failed = 0;
			for (const p of paths) {
				try {
					const url = new URL("../" + p, location.href);
					if (!(await cache.match(url.href))) {
						const response = await fetch(url.href);
						if (
							!response.ok ||
							response.headers.get("X-Family-Photo-Fallback") ===
								"1"
						)
							throw Error("Foto asli tidak tersedia");
						await cache.put(url.href, response);
					}
					ok++;
				} catch {
					failed++;
				}
				if ((ok + failed) % 10 === 0)
					setMessage(
						"Foto offline: " +
							ok +
							"/" +
							paths.length +
							"; gagal " +
							failed,
					);
			}
			setMessage(
				"Foto thumbnail tersimpan: " +
					ok +
					"/" +
					paths.length +
					"; gagal " +
					failed,
			);
		} catch (e) {
			setMessage(e.message);
		} finally {
			setBusy(false);
		}
	}
	return html`<section className="space-y-4">
		<h2 className="text-xl font-bold">Lainnya</h2>
		<div className="card bg-base-100">
			<div className="card-body">
				<h3 className="card-title">Panduan</h3>
				${[
					["accommodation", "Penginapan"],
					["prep", "Checklist persiapan"],
					["food", "Food guide"],
					["queue", "Reservasi & antrean"],
					["sources", "Referensi resmi"],
				].map(
					([id, title]) =>
						html`<a
							key=${id}
							className="btn btn-outline"
							href=${"#/" + id}
							>${title}</a
						>`,
				)}
			</div>
		</div>
		<div className="card bg-base-100">
			<div className="card-body">
				<h3 className="card-title">Tampilan</h3>
				<label className="flex items-center justify-between"
					><span>Mode gelap</span
					><input
						className="toggle toggle-primary"
						type="checkbox"
						checked=${theme === "dark"}
						onChange=${(e) =>
							changeTheme(e.target.checked ? "dark" : "light")}
				/></label>
			</div>
		</div>
		<div className="card bg-base-100">
			<div className="card-body">
				<h3 className="card-title">Backup & offline</h3>
				<button
					className="btn btn-outline"
					disabled=${busy}
					onClick=${backup}>
					Unduh backup JSON</button
				><label className="text-sm"
					>Pulihkan backup<input
						type="file"
						accept="application/json,.json"
						className="file-input w-full"
						disabled=${busy}
						onChange=${restore} /></label
				><button
					className="btn btn-outline"
					disabled=${busy}
					onClick=${offline}>
					${busy
						? "Mengunduh foto…"
						: "Unduh thumbnail untuk offline"}
				</button>
				<p className="text-xs opacity-70">
					Thumbnail disimpan di perangkat ini; foto resolusi penuh
					tetap memerlukan internet.
				</p>
				${message &&
				html`<p
					role="status"
					className="text-sm">
					${message}
				</p>`}
			</div>
		</div>
	</section>`;
}
