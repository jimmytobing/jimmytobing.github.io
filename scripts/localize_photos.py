# Targeted mode: preserve galleries and current itinerary structure.
import json as _json
from pathlib import Path as _Path
if _json.loads(_Path("photo_manifest.json").read_text(encoding="utf-8")).get("external_only"):
    import runpy as _runpy
    _runpy.run_path("scripts/localize_external_only.py",run_name="__main__")
    raise SystemExit(0)

# Use the CSV refresh only when explicitly selected by the manifest.
import json as _json
from pathlib import Path as _Path
if _json.loads(_Path("photo_manifest.json").read_text(encoding="utf-8")).get("refresh_from_chat_csv"):
    import runpy as _runpy
    _runpy.run_path("scripts/refresh_chat_photos.py",run_name="__main__")
    raise SystemExit(0)

"""Localize images and curate each gallery by image content, not URL."""
from pathlib import Path
from io import BytesIO
import csv, hashlib, json, re, time, os
import requests
from bs4 import BeautifulSoup
from PIL import Image, ImageOps
import imagehash

ROOT=Path("foto")
ROOT.mkdir(exist_ok=True)
HTML=Path("index.html")
soup=BeautifulSoup(HTML.read_text(encoding="utf-8"),"html.parser")
session=requests.Session()
session.headers["User-Agent"]="FamilyItineraryPhotoCurator/1.0 (github.com/jimmytobing/jimmytobing.github.io)"
report=[]
cache={}
blocked=False
Image.MAX_IMAGE_PIXELS=50000000

def inspect(path):
    if path not in cache:
        with Image.open(path) as im:
            im=ImageOps.exif_transpose(im).convert("RGB")
            im.load()
            cache[path]=(imagehash.phash(im), imagehash.dhash(im),im.width,im.height,hashlib.sha256(im.tobytes()).hexdigest())
    return cache[path]

def duplicate(info,seen):
    return any(info[4]==x[4] or (info[0]-x[0]<=6 and info[1]-x[1]<=8) for x in seen)

def download(url):
    if not url.startswith("https://"): raise ValueError("HTTPS required")
    name=ROOT/("online-"+hashlib.sha256(url.encode()).hexdigest()[:24]+".jpg")
    if name.exists():
        inspect(name)
        return name
    with session.get(url,stream=True,timeout=(10,35)) as r:
        r.raise_for_status()
        raw=bytearray()
        for chunk in r.iter_content(65536):
            raw.extend(chunk)
            if len(raw)>25*1024*1024: raise ValueError("Image exceeds size limit")
    with Image.open(BytesIO(raw)) as im:
        im=ImageOps.exif_transpose(im).convert("RGB")
        if min(im.size)<300: raise ValueError("Image too small")
        im.thumbnail((2400,2400))
        im.save(name,quality=91,optimize=True)
    inspect(name)
    return name

def resolve(img):
    src=img.get("data-full-src",img.get("src",""))
    img["src"]=src
    img.attrs.pop("data-full-src",None)
    if src.startswith("https://"):
        try:
            p=download(src)
            img["data-source"]=src
            img["src"]=p.as_posix()
        except Exception as e:
            report.append(["remote_failed",src,str(e)])
            fb=img.get("data-fallback","")
            if fb.startswith("foto/") and Path(fb).is_file(): 
                img["src"]=fb
                img["data-credit"]="Cadangan lokal (foto referensi)"
                img["data-title"]="Foto referensi lokal"
                img["alt"]="Foto referensi lokal"
            else: return None
    p=Path(img.get("src",""))
    if not str(p).startswith("foto/") or not p.is_file():return None
    try: return inspect(p)
    except Exception as e:
        report.append(["decode_failed",str(p),str(e)])
        return None

def candidates(query):
    global blocked
    if blocked or not query:return []
    time.sleep(3)
    args={"action":"query","format":"json","generator":"search","gsrnamespace":6,"gsrsearch":query+" filetype:bitmap","gsrlimit":20,"prop":"imageinfo","iiprop":"url|size|mime|extmetadata","iiextmetadatafilter":"LicenseShortName|Artist","iiurlwidth":1800}
    try:
        r=session.get("https://commons.wikimedia.org/w/api.php",params=args,timeout=35)
        if r.status_code==429:
            blocked=True
            report.append(["rate_limited",query,"Stopped Commons requests for this run"])
            return []
        r.raise_for_status()
        rows=list(r.json().get("query",{}).get("pages",{}).values())
        result=[]
        for row in sorted(rows,key=lambda x:x.get("index",999)):
            i=(row.get("imageinfo") or [{}])[0]
            if i.get("width",0)<1200 or i.get("height",0)<700:continue
            if i.get("mime") not in ("image/jpeg","image/png","image/webp"):continue
            if re.search(r"logo|map|diagram|flag|poster|illustration|screenshot",row.get("title",""),re.I):continue
            result.append((row,i))
        return result
    except Exception as e:
        report.append(["search_failed",query,str(e)])
        return []

def new_figure(path,row,info):
    title=row.get("title","Photo").removeprefix("File:")
    fig=soup.new_tag("figure",attrs={"class":"collage-photo"})
    button=soup.new_tag("button",attrs={"class":"photo-open","type":"button","aria-label":"Perbesar foto"})
    img=soup.new_tag("img",attrs={"src":path.as_posix(),"alt":title,"data-title":title,"data-credit":"Wikimedia Commons — "+title+" — "+info.get("extmetadata",{}).get("LicenseShortName",{}).get("value",""),"data-source":info.get("descriptionurl",""),"loading":"lazy","decoding":"async","data-auto-candidate":"true"})
    button.append(img)
    mark=soup.new_tag("span",attrs={"class":"zoom-mark","aria-hidden":"true"})
    mark.string="⤢"
    button.append(mark)
    fig.append(button)
    return fig

manifest=json.loads(Path("photo_manifest.json").read_text(encoding="utf-8"))
entries={e["id"]:e for e in manifest["activities"]}
groups=soup.select(".activity-collage, .cover-gallery, .food-card")
for g in groups:
    parent=g.find_parent("article")
    ident=parent.get("id","") if parent else ("cover" if "cover-gallery" in g.get("class",[]) else "home" if g.find_parent(class_="home-section") else "food-guide")
    initial=g.select(".photo-open img")
    query=next((p.get("data-query") for p in initial if p.get("data-query")),"")
    seen=[]
    kept=[]
    for img in initial:
        info=resolve(img)
        if info is None or duplicate(info,seen):
            report.append(["removed_invalid_or_duplicate",ident,img.get("src","")])
            img.find_parent("figure").decompose()
            continue
        seen.append(info)
        kept.append((img,info))
    ispoi=parent and "poi-expanded" in parent.get("class",[])
    entry=entries.get(ident,{})
    target=entry.get("target",9 if ispoi else len(kept))
    query=entry.get("query",query)
    for candidate in entry.get("images",[]):
        if len(kept)>=target:break
        try:
            p=download(candidate["url"])
            h=inspect(p)
            if duplicate(h,seen):continue
            fig=new_figure(p,{"title":candidate["title"]},{"descriptionurl":candidate["source"]})
            fig.img["data-credit"]=candidate["source"]
            fig.img["data-source"]=candidate["url"]
            fig.img.attrs.pop("data-auto-candidate",None)
            g.append(fig)
            seen.append(h)
            kept.append((fig.img,h))
            report.append(["added_curated_candidate",ident,p.as_posix()])
        except Exception as e:
            report.append(["curated_failed",ident,str(e)])
    # Preserve existing selection; add distinct high-resolution candidates, not filler repeats.
    # Set PHOTO_SEARCH=0 for local-only verification.
    if entry and len(kept)<target and os.getenv("PHOTO_SEARCH","1")=="1":
        for row,info in candidates(query):
            if len(kept)>=target:break
            try:
                time.sleep(1)
                p=download(info.get("thumburl") or info["url"])
                h=inspect(p)
                if duplicate(h,seen):continue
                fig=new_figure(p,row,info)
                g.append(fig)
                seen.append(h)
                kept.append((fig.img,h))
                report.append(["added_candidate_needs_visual_review",ident,p.as_posix()])
            except Exception as e:
                report.append(["candidate_failed",ident,str(e)])
    if "activity-collage" in g.get("class",[]):
        # Prefer the original main photo and larger support photos; automatic search
        # results are not proof of correct venue identity.
        if len(kept)>1:
            first=kept[0]
            rest=sorted(kept[1:],key=lambda x:(x[0].get("data-auto-candidate")!="true",min(x[1][2],x[1][3]),x[1][2]*x[1][3]),reverse=True)
            kept=[first]+rest
            for img,_ in kept:g.append(img.find_parent("figure").extract())
        classes=[x for x in g.get("class",[]) if not re.fullmatch(r"count-\d+",x)]
        limit=min(7,len(kept)) if ispoi else min(3,len(kept)) if "compact-collage" in classes else min(7,len(kept))
        classes.append("count-"+str(limit))
        g["class"]=classes
        for i,(img,_) in enumerate(kept):
            fig=img.find_parent("figure")
            cs=[x for x in fig.get("class",[]) if x!="gallery-extra"]
            if i>=limit:cs.append("gallery-extra")
            fig["class"]=cs
    report.append(["gallery_count",ident,str(len(kept))])
    if len(kept)<target:report.append(["below_target",ident,f"{len(kept)}/{target}"])
# Resolve any remaining standalone image elements.
for img in soup.select(".photo-open img"):
    if img.get("src","").startswith("https://") and resolve(img) is None:
        img.find_parent("figure").decompose()
for img in soup.select(".photo-open img"):
    if img.get("src","").startswith("foto/"):img.attrs.pop("data-fallback",None)
assert len(soup.select("article.slot"))==139, "Unexpected itinerary count"
for img in soup.select(".photo-open img"):
    assert img.get("src","").startswith("foto/") and Path(img["src"]).is_file(), "Nonlocal or missing image"
HTML.write_text(str(soup),encoding="utf-8")
with open("PHOTO_REPORT.csv","w",encoding="utf-8-sig",newline="") as f:
    w=csv.writer(f);w.writerow(["status","gallery_or_url","detail"]);w.writerows(report)
print("Gallery reports:",len(report))
