#!/usr/bin/env python3
"""Render and check shared current status in the static pages, without a runtime build."""
import argparse
from datetime import date
from html import escape
import json
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
status = json.loads((root / 'data/project-status.json').read_text())
demo = status['demo']
evidence = status['evidence']
assert status['schema'] == 1
assert demo['status'] == 'public-preview' and demo['download'] == 'not-public'
assert all(v.startswith('/') for v in evidence.values())
assert demo['url'] == 'https://demo.rustmine.org/' and demo['gantt'].startswith(demo['url'])

reference = escape(status['activeReference'])
historical = ' and '.join(map(escape, status['historicalReferences']))
baseline = f'{reference} is the active parity reference. Historical {historical} results keep their original scope and version.'
distribution = 'The hosted demo is public, but there’s no public application download.'
open_demo = f'<a href="{escape(demo["url"])}">Open the public Alpha demo</a>'
themes = ''.join(f'<li><strong>{escape(t["name"])}:</strong> {escape(t["description"])}</li>' for t in status['themes'])
blocks = {
    'distribution-inline': distribution,
    'availability': (
        f'<p>{open_demo} to explore fictional projects and issues in your browser. There’s no public installer or container download. '
        f'Application source remains private. The public <a href="https://github.com/ricp/rustmine-site">website repository</a> contains this site, not the application.</p>'
        f'<p>The <a href="{evidence["privateAlpha"]}">Apple Silicon build</a> is separate from the browser demo. Plugin compatibility is deferred. No full compatibility, performance advantage, release date or production readiness is claimed.</p>'
    ),
    'reference-list': f'<li><strong>Redmine baseline:</strong> {baseline} <a href="/method/#database-title">How we compare behavior</a>.</li>',
    'reference-method': (
        f'<p><a href="https://www.redmine.org/projects/redmine/wiki/Download">{reference}</a> is the active parity reference. '
        f'Historical {historical} results keep their original scope and version. Each dated result identifies its own database and test scope. '
        'SQLite, PostgreSQL and MySQL are checked separately, not assumed interchangeable.</p>'
    ),
    'themes': (
        '<section class="build-progress" id="themes" aria-labelledby="themes-title"><h2 id="themes-title">Where the themes stand</h2>'
        '<p>Demo styling can change. A theme being available or previously selected is not a whole-screen compatibility claim.</p>'
        f'<ul>{themes}</ul><p><a href="{evidence["greenboard"]}">Read the dated Greenboard comparison</a>. '
        '<a href="/design/">See the separate brand concepts</a>.</p></section>'
    ),
    'demo-catalog': (
        f'<section class="works-notes" id="public-demo" aria-labelledby="works-demo-title"><h2 id="works-demo-title">Try it in the browser</h2>'
        f'<p>{open_demo}. The current public checks cover guest views with fictional data, not every action in the menu catalog below.</p><ul>'
        f'<li><a href="{escape(demo["url"])}issues">Issue list</a>: the active sort direction is exposed in the HTML. This is not a screen-reader speech test or acceptance of multi-column sorting.</li>'
        f'<li><a href="{escape(demo["gantt"])}">Harborlight Gantt</a>: the chart opens without signing in. <a href="{evidence["ganttLocal"]}">The separate local Status-filter comparison</a> does not certify every filter, layout, edit or export.</li>'
        f'<li><a href="{evidence["feedback"]}">Report a problem</a>: use the demo’s footer link to open the editable feedback form in a new tab. No account needed.</li></ul></section>'
    ),
}
placements = {
    'index.html': {'distribution-inline'},
    'method/index.html': {'reference-method'},
    'progress/index.html': {'distribution-inline'},
    'status/index.html': {'availability', 'reference-list', 'themes'},
    'what-works/index.html': {'demo-catalog'},
}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--write', action='store_true')
args = parser.parse_args()
for filename, expected in placements.items():
    path = root / filename
    original = path.read_text()
    found = set()

    def render(match):
        start, name, end = match.groups()
        assert name in expected and name not in found, f'{filename}: unexpected block {name}'
        found.add(name)
        return start + blocks[name] + end

    rendered = re.sub(r'(<!-- project-status:([\w-]+) -->).*?(<!-- /project-status:\2 -->)', render, original, flags=re.S)
    assert found == expected, f'{filename}: missing blocks: {expected - found}'
    if rendered != original:
        if not args.write:
            raise SystemExit(f'{filename}: regenerate with python3 scripts/render-project-status.py --write')
        path.write_text(rendered)
print(f'Static project-status blocks verified across {len(placements)} pages ({status["revision"]}).')

# The ribbon names the whole site. The footer still dates the individual page.
ribbon = re.compile(r'(<span>SITE UPDATED</span><time datetime=")[^"]+(">)[^<]+(</time>)')
footer = re.compile(r'Site content updated · <time datetime="([^"]+)">')
pages = {}
for path in sorted(root.glob('**/index.html')):
    original = path.read_text()
    if not ribbon.search(original):
        continue
    page_date = footer.search(original)
    assert page_date, f'{path.relative_to(root)}: missing page date'
    pages[path] = original, date.fromisoformat(page_date[1])

updated = max(page_date for _, page_date in pages.values())
label = f'{updated.day} {updated:%b %Y}'.upper()
for path, (original, _) in pages.items():
    rendered, count = ribbon.subn(lambda m: f'{m[1]}{updated.isoformat()}{m[2]}{label}{m[3]}', original)
    assert count == 1, f'{path.relative_to(root)}: expected one update ribbon'
    if rendered != original:
        if not args.write:
            raise SystemExit(f'{path.relative_to(root)}: regenerate with python3 scripts/render-project-status.py --write')
        path.write_text(rendered)
print(f'Site update ribbon verified across {len(pages)} pages ({updated.isoformat()}).')
