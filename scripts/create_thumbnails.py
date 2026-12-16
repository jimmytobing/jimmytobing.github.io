"""Create lightweight WebP thumbnails; retain original files for zoom."""
from pathlib import Path
from PIL import Image, ImageOps
from bs4 import BeautifulSoup
import csv
root=Path("foto")
dest=root/"thumb"
dest.mkdir(exist_ok=True)
mapping={}
report=[]
for p in sorted(root.rglob("*")):
    if not p.is_file() or dest in p.parents or p.suffix.lower() not in {".jpg",".jpeg",".png",".webp",".avif"}:continue
    out=dest/p.relative_to(root).with_suffix(p.suffix.lower()+".webp")
    out.parent.mkdir(parents=True,exist_ok=True)
    with Image.open(p) as im:
        im=ImageOps.exif_transpose(im).convert("RGB")
        im.thumbnail((720,720),Image.Resampling.LANCZOS)
        im.save(out,"WEBP",quality=76,method=6)
        w,h=im.size
    mapping[p.as_posix()]=out.as_posix()
    report.append([p.as_posix(),out.as_posix(),p.stat().st_size,out.stat().st_size,w,h])
html=Path("index.html")
soup=BeautifulSoup(html.read_text(encoding="utf-8"),"html.parser")
count=0
for img in soup.select(".photo-open img"):
    original=img.get("data-full-src",img.get("src",""))
    if original.startswith(("https://","http://")):
        print("Unresolved external image:",original)
        continue
    assert original in mapping, "Original missing: "+original
    img["data-full-src"]=original
    img["src"]=mapping[original]
    img["loading"]="lazy"
    img["decoding"]="async"
    count+=1
cover=soup.select(".cover-gallery figure")
for fig in cover[:4]:
    if fig.img:fig.img["loading"]="eager"
if cover and cover[0].img:cover[0].img["fetchpriority"]="high"
assert len(soup.select("article.slot"))==168
assert len(soup.select(".slot-heading input[data-id]"))==168
html.write_text(str(soup),encoding="utf-8")
with open("THUMBNAIL_REPORT.csv","w",newline="",encoding="utf-8") as f:
    writer=csv.writer(f);writer.writerow(["original","thumbnail","original_bytes","thumbnail_bytes","width","height"]);writer.writerows(report)
print(f"Created {len(report)} thumbnails, mapped {count} photo placements.")
print(f"Total original bytes: {sum(r[2] for r in report)}; thumbnail bytes: {sum(r[3] for r in report)}")
