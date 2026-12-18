"""Localize baseline V2 photos without changing itinerary or overwriting originals."""
import hashlib
import json
from pathlib import Path
from io import BytesIO
from concurrent.futures import ThreadPoolExecutor
import requests
from PIL import Image, ImageOps

ROOT = Path("foto")
ROOT.mkdir(exist_ok=True)
(ROOT / "thumb").mkdir(exist_ok=True)
Image.MAX_IMAGE_PIXELS = 50000000
catalogs = [Path("v2/data/xperince.json")]
docs = {p: json.loads(p.read_text(encoding="utf-8")) for p in catalogs}
report_path = Path("v2/data/baseline-photo-report.json")
previous = json.loads(report_path.read_text(encoding="utf-8")) if report_path.exists() else {}
urls = sorted({p["url"] for d in docs.values() for p in d["photos"]
	if p.get("url", "").startswith("https://images.openai.com/static-rsc-4/")})

def localize(url):
	old = previous.get(url, {})
	if old.get("status") == "local" and Path(old.get("path", "__missing__")).is_file() and Path(old.get("thumb", "__missing__")).is_file():
		return url, old
	try:
		with requests.get(url, stream=True, timeout=(8, 15)) as response:
			response.raise_for_status()
			if not response.headers.get("Content-Type", "").startswith("image/"):
				raise ValueError("Not an image")
			raw = bytearray()
			for chunk in response.iter_content(65536):
				raw.extend(chunk)
				if len(raw) > 18 * 1024 * 1024:
					raise ValueError("Image too large")
		with Image.open(BytesIO(raw)) as image:
			image = ImageOps.exif_transpose(image).convert("RGB")
			image.thumbnail((2000, 2000))
			buf = BytesIO()
			image.save(buf, "JPEG", quality=90)
			data = buf.getvalue()
			name = "baseline-" + hashlib.sha256(data).hexdigest() + ".jpg"
			path = ROOT / name
			thumb = ROOT / "thumb" / (name + ".webp")
			if not path.exists():
				path.write_bytes(data)
			if not thumb.exists():
				image.thumbnail((720, 720))
				image.save(thumb, "WEBP", quality=76)
		return url, {"path": str(path), "thumb": str(thumb), "status": "local"}
	except Exception as exc:
		return url, {"status": "online_fallback", "error": type(exc).__name__}

with ThreadPoolExecutor(max_workers=4) as pool:
	results = dict(pool.map(localize, urls))
for path, doc in docs.items():
	for photo in doc["photos"]:
		result = results.get(photo.get("url"), {})
		if result.get("status") == "local" and not Path(photo.get("path") or "__missing__").is_file():
			photo.update({k: result[k] for k in ("path", "thumb")})
	path.write_text(json.dumps(doc, ensure_ascii=False, indent="\t") + "\n", encoding="utf-8")
Path("v2/data/baseline-photo-report.json").write_text(json.dumps(results, indent="\t") + "\n", encoding="utf-8")
print("Localized:", sum(r["status"] == "local" for r in results.values()), "/", len(results))
