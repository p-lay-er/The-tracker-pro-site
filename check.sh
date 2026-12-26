#!/usr/bin/env bash
# Launch checks: broken links, outside resources, inline code and leftover placeholders.
set -euo pipefail
cd "$(dirname "$0")/public"
python3 - <<'PY'
import re, sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse

root = Path('.').resolve()
errors = []

class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.ids, self.refs, self.problems, self.csp = [], [], [], ''
        self.feed(text)
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a: self.ids.append(a['id'])
        if a.get('http-equiv', '').lower() == 'content-security-policy': self.csp = a.get('content', '')
        for name in a:
            if name == 'style' or name.startswith('on'): self.problems.append(f'inline {name} on <{tag}>')
        if tag == 'style' or (tag == 'script' and 'src' not in a): self.problems.append(f'inline <{tag}>')
        if tag == 'a' and a.get('target') == '_blank' and 'noopener' not in a.get('rel', ''): self.problems.append('new-tab link without noopener')
        for name in ('src', 'href', 'poster'):
            if name in a: self.refs.append((tag, a.get('rel', ''), a[name]))

pages = {p.name: Page(p.read_text()) for p in root.glob('*.html')}
for name, page in pages.items():
    errors += [f'{name}: {p}' for p in page.problems]
    if "script-src 'self'" not in page.csp: errors.append(f'{name}: missing content security policy')
    errors += [f'{name}: duplicate id {i}' for i in set(page.ids) if page.ids.count(i) > 1]
    for tag, rel, ref in page.refs:
        url = urlparse(ref)
        if url.scheme or url.netloc:
            if tag != 'a' and rel != 'canonical': errors.append(f'{name}: <{tag}> loads {ref}')
            continue
        target = url.path or name
        if not (root / target).is_file(): errors.append(f'{name}: missing file {ref}')
        elif url.fragment and url.fragment not in pages[target].ids: errors.append(f'{name}: broken anchor {ref}')

if not (root / 'assets/og-preview.png').is_file(): errors.append('missing assets/og-preview.png')
for path in [*root.rglob('*.js'), *root.rglob('*.css'), *root.glob('*.html')]:
    text = path.read_text()
    for word in re.findall(r'TODO|FIXME|PLACEHOLDER|YOUR_[A-Z_]+|lorem ipsum', text): errors.append(f'{path.name}: leftover {word}')
    if path.suffix == '.js' and re.search(r'innerHTML|\beval\(|document\.write|\bfetch\(', text): errors.append(f'{path.name}: unsafe or network call')
    if path.suffix == '.css' and re.search(r'@import|url\(["\']?(https?:)?//', text): errors.append(f'{path.name}: outside resource')

print('\n'.join(errors) or 'All checks passed')
sys.exit(bool(errors))
PY
