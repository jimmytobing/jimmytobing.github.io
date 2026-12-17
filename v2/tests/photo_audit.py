"""Inventory photo metadata; no network and no inference of permission."""
import json,re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
photos=[p for file in sorted((root/'data').glob('day-*.json')) for a in json.loads(file.read_text())['activities'] for p in a['photos']]
extras=json.loads((root/'data/extras.json').read_text())
photos += [p for f in extras['food'] for p in f['photos']]
photos += extras['accommodation']['photos'] + extras['cover']['photos']
unique={p['src']:p for p in photos}
rows=[]
for p in unique.values():
    credit=p.get('credit','')
    hint=bool(re.search(r'\b(?:CC\s*BY|CC0|public domain|by-nc-nd)\b',credit,re.I))
    rows.append({'thumbnail':p['src'],'full':p.get('full',''),'credit':credit,'source':p.get('source',''),'license_hint':hint,'review_status':'unverified'})
report={'references':len(photos),'unique':len(rows),'missing_credit':sum(not r['credit'] for r in rows),'missing_source':sum(not r['source'] for r in rows),'license_hint':sum(r['license_hint'] for r in rows),'verified_permissions':0,'photos':rows}
if __name__=='__main__':
    print(json.dumps(report,ensure_ascii=False,indent=2))
