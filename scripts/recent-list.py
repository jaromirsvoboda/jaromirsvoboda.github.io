#!/usr/bin/env python3
"""Fill the home page's <!-- recent --> marker with the newest entries.

Usage: recent-list.py <out dir>   (run by scripts/build on the copy in <out dir>)

Entries come from two places, so nothing is listed by hand twice:
- every <section>/<slug>/index.md under library/, explainers/ and rozbory/, by the date in
  its front matter (read with pandoc, as the section indexes are);
- every project card on the home page (<a class="card" href="…" data-date="…">), by its
  data-date and the <strong> title inside it.
"""
import html
import re
import subprocess
import sys
import tempfile
from pathlib import Path

COUNT = 5
SECTIONS = {'library': 'Library', 'explainers': 'Explainer', 'rozbory': 'Czech'}
SKIP = {'library/ai-safety-seminar-1'}  # moved-page alias, not an entry of its own
MARKER = '<!-- recent -->'


def front_matter(doc: Path, template: Path) -> tuple[str, str, str]:
    out = subprocess.run(['pandoc', str(doc), '-t', 'plain', '--wrap=none', f'--template={template}'],
                         check=True, capture_output=True, text=True).stdout
    date, title, lang = (out.replace('\n', ' ').strip().split('\t') + ['', '', ''])[:3]
    return date.strip(), title.strip(), lang.strip() or 'en'


def main(out: Path) -> None:
    home = out / 'index.md'
    text = home.read_text(encoding='utf-8')
    if MARKER not in text:
        return
    entries = []  # (date, title, href, kind, lang)
    with tempfile.NamedTemporaryFile('w', suffix='.txt', delete=False) as t:
        t.write('$date$\t$title$\t$lang$')
    template = Path(t.name)
    try:
        for folder, kind in SECTIONS.items():
            for doc in sorted((out / folder).glob('*/index.md')):
                slug = doc.parent.name
                if f'{folder}/{slug}' in SKIP:
                    continue
                date, title, lang = front_matter(doc, template)
                if date:
                    entries.append((date, title, f'{folder}/{slug}/index.html', kind, lang))
    finally:
        template.unlink()
    for m in re.finditer(r'<a class="card" href="([^"]+)" data-date="([^"]+)">.*?<strong>(.*?)</strong>', text, re.S):
        entries.append((m[2], html.unescape(m[3]), m[1], 'Project', 'en'))
    entries.sort(key=lambda e: e[0], reverse=True)
    items = []
    for date, title, href, kind, lang in entries[:COUNT]:
        lang_attr = f' lang="{lang}"' if lang != 'en' else ''
        items.append(f'<li><span class="date">{date}</span> <a href="{href}"{lang_attr}>{html.escape(title)}</a>'
                     f' <span class="language">{kind}</span></li>')
    block = '```{=html}\n<ul class="recent">\n' + '\n'.join(items) + '\n</ul>\n```'
    home.write_text(text.replace(MARKER, block), encoding='utf-8')


if __name__ == '__main__':
    main(Path(sys.argv[1]))
