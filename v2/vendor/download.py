"""Provision pinned browser-ready libraries; run from any directory with Python 3 and internet."""
from pathlib import Path
from urllib.request import urlopen
import hashlib,json
ROOT=Path(__file__).resolve().parent
URLS={
'react.production.min.js':'https://unpkg.com/react@18.3.1/umd/react.production.min.js',
'react-dom.production.min.js':'https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js',
'htm.umd.js':'https://unpkg.com/htm@3.1.1/dist/htm.umd.js',
'LICENSE-react':'https://unpkg.com/react@18.3.1/LICENSE',
'LICENSE-react-dom':'https://unpkg.com/react-dom@18.3.1/LICENSE',
'LICENSE-htm':'https://unpkg.com/htm@3.1.1/LICENSE'}
manifest={}
for name,url in URLS.items():
    with urlopen(url,timeout=60) as response:
        data=response.read()
    if not data or data.lstrip().startswith(b'<'):
        raise ValueError('Unexpected response for '+name)
    (ROOT/name).write_bytes(data)
    manifest[name]={'url':url,'sha256':hashlib.sha256(data).hexdigest()}
(ROOT/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
