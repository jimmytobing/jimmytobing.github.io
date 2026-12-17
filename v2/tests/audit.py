from html.parser import HTMLParser
from pathlib import Path
import json
from collections import Counter

root = Path(__file__).resolve().parents[1]
class Source(HTMLParser):
    def __init__(self):
        super().__init__()
        self.articles = {}
        self.current = None
        self.prep = []
        self.section = None
    def handle_starttag(self, tag, attributes):
        a = dict(attributes)
        if tag == 'section': self.section = a.get('id')
        if tag == 'article':
            self.current = a.get('id')
            assert self.current and self.current not in self.articles
            self.articles[self.current] = {'tasks': [], 'photos': []}
        if self.current and tag == 'input' and a.get('data-task'):
            self.articles[self.current]['tasks'].append(a['data-task'])
        if self.current and tag == 'img' and a.get('src','').startswith('foto/'):
            self.articles[self.current]['photos'].append(a['src'])
        if self.section == 'home-prep' and tag == 'input' and a.get('data-id'):
            self.prep.append(a['data-id'])
    def handle_endtag(self,tag):
        if tag == 'article': self.current = None
        if tag == 'section': self.section = None

s = Source()
s.feed((root.parent/'index.html').read_text())
actual = {}
for file in sorted((root/'data').glob('day-*.json')):
    for a in json.loads(file.read_text())['activities']:
        assert a['id'] not in actual
        actual[a['id']] = {'tasks':[t['id'] for t in a['tasks']], 'photos':[p['src'] for p in a['photos']]}
assert actual == s.articles, 'Article, task or photo order differs from legacy source'
extras = json.loads((root/'data/extras.json').read_text())
assert [t['id'] for t in extras['prep']] == s.prep, 'Preparation checklist mismatch'
for photo in [p for a in actual.values() for p in a['photos']] + [p['src'] for i in extras['food'] for p in i['photos']]:
    assert (root.parent/photo).is_file(), f'Missing local photo: {photo}'
print('Source parity: article IDs, task IDs, photo order and prep IDs match; local thumbnails exist')
