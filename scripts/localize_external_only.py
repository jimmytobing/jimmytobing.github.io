from pathlib import Path
from io import BytesIO
import csv, hashlib
import requests, imagehash
from PIL import Image, ImageOps
from bs4 import BeautifulSoup
root=Path("foto")
html=Path("index.html")
soup=BeautifulSoup(html.read_text(encoding="utf-8"),"html.parser")
ids=[x.get("id") for x in soup.select("article.slot")]
assert len(ids)==168 and len(set(ids))==168
session=requests.Session()
session.headers["User-Agent"]="Mozilla/5.0 (compatible; FamilyPhotoLocalizer/1.0)"
Image.MAX_IMAGE_PIXELS=50000000
def sig(im):
    im=ImageOps.exif_transpose(im).convert("RGB")
    return imagehash.phash(im),imagehash.dhash(im),hashlib.sha256(im.tobytes()).hexdigest()
seen=[]
for p in sorted(root.rglob("*")):
    if p.is_file() and "thumb" not in p.relative_to(root).parts and p.suffix.lower() in (".jpg",".jpeg",".webp",".png",".avif"):
        try:
            with Image.open(p) as im: seen.append((p,sig(im)))
        except Exception: pass
report=[]
resolved={}
for img in soup.select("img"):
    url=img.get("data-full-src") or img.get("src","")
    if not url.startswith(("https://","http://")): continue
    try:
        if url not in resolved:
            if not url.startswith("https://"): raise ValueError("HTTPS required")
            with session.get(url,stream=True,timeout=(8,20)) as response:
                response.raise_for_status()
                raw=bytearray()
                for chunk in response.iter_content(65536):
                    raw.extend(chunk)
                    if len(raw)>20*1024*1024: raise ValueError("image too large")
            with Image.open(BytesIO(raw)) as source:
                im=ImageOps.exif_transpose(source).convert("RGB")
                if min(im.size)<240: raise ValueError("image too small")
                key=sig(im)
                match=next((p for p,k in seen if key[2]==k[2] or (key[0]-k[0]<=4 and key[1]-k[1]<=6)),None)
                if match:
                    p=match; status="reused_duplicate"
                else:
                    p=root/("external-"+hashlib.sha256(url.encode()).hexdigest()[:24]+".jpg")
                    im.thumbnail((2400,2400))
                    im.save(p,quality=90,optimize=True)
                    with Image.open(p) as saved: seen.append((p,sig(saved)))
                    status="downloaded"
            resolved[url]=(p,status)
        p,status=resolved[url]
        thumb=root/"thumb"/p.relative_to(root).with_suffix(p.suffix.lower()+".webp")
        thumb.parent.mkdir(parents=True,exist_ok=True)
        if not thumb.exists():
            with Image.open(p) as im:
                im=ImageOps.exif_transpose(im).convert("RGB")
                im.thumbnail((720,720))
                im.save(thumb,"WEBP",quality=76)
        img["data-full-src"]=p.as_posix()
        img["src"]=thumb.as_posix()
        img["data-image-url"]=url
        img.attrs.pop("data-cover-fallback",None)
        report.append([status,url,p.as_posix(),img.get("data-source","")])
    except Exception as e:
        report.append(["failed",url,str(e),img.get("data-source","")])
assert [x.get("id") for x in soup.select("article.slot")]==ids
html.write_text(str(soup),encoding="utf-8")
with open("EXTERNAL_PHOTO_REPORT.csv","w",encoding="utf-8",newline="") as f:
    w=csv.writer(f);w.writerow(["status","url","local_path_or_error","source"]);w.writerows(report)
print("Results:",len(report),"failed:",sum(x[0]=="failed" for x in report))
