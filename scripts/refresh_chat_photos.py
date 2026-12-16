"""Refresh itinerary photo galleries from CHAT_PHOTO_URLS.csv without touching itinerary order.
Existing originals are never overwritten or deleted. Exact and perceptual duplicates
are checked against all originals (excluding derived thumbnails). New candidates
are clearly marked as references, not proof of exact venue identity."""
from pathlib import Path
from io import BytesIO
from collections import defaultdict
import csv, hashlib, json, re, time, os, html
from urllib.parse import urlsplit
import requests
from bs4 import BeautifulSoup
from PIL import Image, ImageOps
import imagehash

ROOT=Path("foto")
HTML=Path("index.html")
soup=BeautifulSoup(HTML.read_text(encoding="utf-8"),"html.parser")
original_ids=[a.get("id") for a in soup.select("article.slot")]
assert len(original_ids)==139 and len(set(original_ids))==139
session=requests.Session()
session.headers["User-Agent"]="FamilyTripPhotoRefresh/2.0 (https://github.com/jimmytobing/jimmytobing.github.io)"
Image.MAX_IMAGE_PIXELS=50000000
seen=[]
used=set()
report=[]
cache={}
deadline=time.monotonic()+34*60
blocked=False

def log(status,ident,detail,url="",source=""):
    report.append([status,ident,detail,url,source])
def signature(im):
    return (hashlib.sha256(im.tobytes()).hexdigest(),imagehash.phash(im),imagehash.dhash(im))
def inspect(path):
    if path not in cache:
        with Image.open(path) as im:
            im=ImageOps.exif_transpose(im).convert("RGB")
            im.load()
            cache[path]=signature(im)
    return cache[path]
def similar(h,k):
    return h[0]==k[0] or (h[1]-k[1]<=6 and h[2]-k[2]<=8)
for p in sorted(ROOT.rglob("*")):
    if p.is_file() and "thumb" not in p.relative_to(ROOT).parts and p.suffix.lower() in {".jpg",".jpeg",".png",".webp",".avif"}:
        try:seen.append((p,inspect(p)))
        except Exception as e:log("existing_decode_failed","",str(p)+": "+str(e))
initial_count=len(seen)
def fetch_image(url,ident,source):
    if urlsplit(url).scheme!="https":raise ValueError("HTTPS required")
    if time.monotonic()>deadline:raise TimeoutError("Refresh time budget reached")
    name=ROOT/("chat-"+hashlib.sha256(url.encode()).hexdigest()[:24]+".jpg")
    if name.exists():
        h=inspect(name)
        if name in used:raise ValueError("Already used in this page")
        # Reuse a file from a previous successful refresh; never make a second copy.
        return name
    with session.get(url,stream=True,timeout=(8,18)) as r:
        r.raise_for_status()
        if not r.headers.get("Content-Type","").lower().startswith("image/"):
            raise ValueError("Response is not an image")
        raw=bytearray()
        for chunk in r.iter_content(65536):
            raw.extend(chunk)
            if len(raw)>18*1024*1024:raise ValueError("Image exceeds 18 MB")
    with Image.open(BytesIO(raw)) as im:
        im=ImageOps.exif_transpose(im).convert("RGB")
        if min(im.size)<300:raise ValueError("Image too small")
        im.thumbnail((2000,2000))
        h=signature(im)
        match=next((p for p,k in seen if similar(h,k)),None)
        if match:
            log("duplicate_skipped",ident,str(match),url,source)
            return None
        tmp=BytesIO()
        im.save(tmp,format="JPEG",quality=90,optimize=True)
    with Image.open(BytesIO(tmp.getvalue())) as im:
        h=signature(im.convert("RGB"))
    match=next((p for p,k in seen if similar(h,k)),None)
    if match:
        log("duplicate_skipped_after_encode",ident,str(match),url,source)
        return None
    name.write_bytes(tmp.getvalue())
    seen.append((name,h)); cache[name]=h
    log("downloaded_unique",ident,name.as_posix(),url,source)
    return name

def clean(s):return BeautifulSoup(str(s or ""),"html.parser").get_text(" ",strip=True)
def search(query):
    global blocked
    if blocked or not query or time.monotonic()>deadline:return []
    time.sleep(1.2)
    params={"action":"query","format":"json","generator":"search","gsrnamespace":6,"gsrsearch":query+" filetype:bitmap","gsrlimit":12,"prop":"imageinfo","iiprop":"url|size|mime|extmetadata","iiextmetadatafilter":"LicenseShortName|Artist","iiurlwidth":1600}
    try:
        r=session.get("https://commons.wikimedia.org/w/api.php",params=params,timeout=(8,18))
        if r.status_code==429:
            blocked=True
            log("rate_limited","",query)
            return []
        r.raise_for_status()
        pages=r.json().get("query",{}).get("pages",{})
        out=[]
        for row in sorted(pages.values(),key=lambda p:p.get("index",999)):
            i=(row.get("imageinfo") or [{}])[0]
            if min(i.get("width",0),i.get("height",0))<500:continue
            if i.get("mime") not in ("image/jpeg","image/png","image/webp"):continue
            title=row.get("title","").removeprefix("File:")
            if re.search(r"logo|map|diagram|flag|poster|illustration|screenshot|passport",title,re.I):continue
            meta=i.get("extmetadata",{})
            license=clean(meta.get("LicenseShortName",{}).get("value"))
            artist=clean(meta.get("Artist",{}).get("value"))
            if not license:continue
            out.append({"url":i.get("thumburl") or i.get("url"),"source":i.get("descriptionurl",""),"title":title,"credit":artist+" — "+license,"provenance":"new_commons_candidate_needs_review"})
        return out
    except Exception as e:log("search_failed","",str(e),query);return []

with open("CHAT_PHOTO_URLS.csv",encoding="utf-8-sig",newline="") as f:
    rows=list(csv.DictReader(f))
by_id=defaultdict(list)
for row in rows:by_id[row["activity_id"]].append(row)

def new_figure(path,row):
    title=row.get("title") or "Foto referensi"
    source=row.get("source","")
    credit=row.get("credit") or ("Referensi internet — hak penggunaan perlu diperiksa: "+source)
    fig=soup.new_tag("figure",attrs={"class":"collage-photo"})
    btn=soup.new_tag("button",attrs={"class":"photo-open","type":"button","aria-label":"Perbesar foto: "+title})
    img=soup.new_tag("img",attrs={"src":path.as_posix(),"data-full-src":path.as_posix(),"alt":title,"data-title":title,"data-credit":credit,"data-source":source,"data-image-url":row["url"],"data-photo-provenance":row.get("provenance",""),"loading":"lazy","decoding":"async"})
    btn.append(img)
    mark=soup.new_tag("span",attrs={"class":"zoom-mark","aria-hidden":"true"});mark.string="⤢";btn.append(mark)
    fig.append(btn)
    caption=soup.new_tag("figcaption")
    if source.startswith("https://"):
        link=soup.new_tag("a",href=source,attrs={"target":"_blank","rel":"noopener"});link.string=credit;caption.append(link)
    else:caption.string=credit
    fig.append(caption)
    return fig

# Work through existing groups in itinerary order; never alter titles or slot ordering.
groups=soup.select(".activity-collage, .cover-gallery, .food-card")
for idx,g in enumerate(groups):
    parent=g.find_parent("article")
    ident=parent.get("id","") if parent else ("cover" if "cover-gallery" in g.get("class",[]) else "extra-"+str(idx))
    old=list(g.select(".photo-open img"))
    if not old:continue
    existing=by_id.get(ident,[])
    query=next((r["query"] for r in existing if r["query"]),next((p.get("data-query") for p in old if p.get("data-query")),""))
    # Never misrepresent generic interior as the actual private apartment.
    if ident=="s14-1":query="Kojiya Station Keikyu Ota Tokyo"
    if "apartemen sho" in query.lower():query="Kojiya Station Ota Tokyo"
    target=min(len(old),4 if parent and "poi-expanded" in parent.get("class",[]) else 3)
    target=max(1,target)
    new=[]
    candidates=[dict(r) for r in existing if r["url"]]
    # Download only sources tied to this existing slot; old Oishi references remain in CSV.
    def try_candidates(items):
        for row in items:
            if len(new)>=target or time.monotonic()>deadline:break
            try:
                url=row.get("url")
                if not url:continue
                p=fetch_image(url,ident,row.get("source",""))
                if p is None or p in used:continue
                used.add(p);new.append(new_figure(p,row))
            except Exception as e:log("candidate_failed",ident,str(e),row.get("url",""),row.get("source",""))
    try_candidates(candidates)
    if len(new)<target and os.getenv("PHOTO_SEARCH","1")=="1":try_candidates(search(query))
    # Keep valid existing photos if search has no replacement, never blank the activity.
    # Avoid repeated display where possible; a last-resort old image is documented.
    retained=[]
    for p in old:
        path=Path(p.get("data-full-src") or p.get("src",""))
        if not path.is_file() or not str(path).startswith("foto/"):continue
        if path not in used:
            used.add(path);retained.append(p.find_parent("figure"))
        if len(new)+len(retained)>=len(old):break
    if not new and not retained:
        for p in old:
            path=Path(p.get("data-full-src") or p.get("src",""))
            if path.is_file() and str(path).startswith("foto/"):
                retained.append(p.find_parent("figure"))
                log("retained_existing_repeat_to_avoid_empty_gallery",ident,str(path))
                break
    if not new and not retained:
        log("gallery_unchanged_no_valid_replacement",ident,query)
        continue
    for p in old:
        fig=p.find_parent("figure")
        if fig not in retained:fig.decompose()
    for fig in retained:
        img=fig.img
        path=img.get("data-full-src") or img.get("src")
        img["src"]=path;img["data-full-src"]=path
        img.attrs.pop("data-fallback",None)
        fig.extract()
    for fig in new+retained:g.append(fig)
    if "activity-collage" in g.get("class",[]):
        classes=[x for x in g.get("class",[]) if not re.fullmatch(r"count-\d+",x)]
        limit=min(3 if "compact-collage" in classes else 7,len(new)+len(retained))
        g["class"]=classes+["count-"+str(limit)]
    log("gallery_result",ident,f"new={len(new)} retained={len(retained)} target={target}",query)
# Ensure all image references point to original files before thumbnail regeneration.
for p in soup.select(".photo-open img"):
    path=p.get("data-full-src") or p.get("src","")
    assert path.startswith("foto/") and Path(path).is_file(),path
    p["src"]=path;p["data-full-src"]=path
    p.attrs.pop("data-fallback",None)
assert [a.get("id") for a in soup.select("article.slot")]==original_ids
assert len(soup.select(".slot-heading input[data-id]"))==139
HTML.write_text(str(soup),encoding="utf-8")
log("summary","",f"existing_originals={initial_count}; current_originals={len(seen)}; slots={len(original_ids)}")
with open("PHOTO_REPORT.csv","w",encoding="utf-8-sig",newline="") as f:
    w=csv.writer(f);w.writerow(["status","gallery_or_url","detail","image_url","source"]);w.writerows(report)
print("Originals before:",initial_count,"after:",len(seen),"slots:",len(original_ids))
