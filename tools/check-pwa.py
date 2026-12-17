#!/usr/bin/env python3
"""Check PWA wiring stays in sync: manifest, icons, service-worker precache.

Run from the repo root:  python3 tools/check-pwa.py
Exits non-zero and prints every problem found.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
problems = []


def check(cond, msg):
    if not cond:
        problems.append(msg)


os.chdir(ROOT)
html = open('index.html', encoding='utf-8').read()
check('rel="manifest" href="manifest.webmanifest"' in html, 'index.html: manifest link missing')
check('name="theme-color"' in html, 'index.html: theme-color meta missing')

manifest = json.load(open('manifest.webmanifest', encoding='utf-8'))
for key in ('name', 'short_name', 'start_url', 'scope', 'display', 'icons'):
    check(key in manifest, f'manifest: {key} missing')
check(manifest.get('display') == 'standalone', 'manifest: display should be standalone')
check(manifest.get('start_url') == '.' and manifest.get('scope') == '.',
      'manifest: start_url/scope must stay relative (".") for Pages subpaths')
sizes = {icon.get('sizes') for icon in manifest.get('icons', [])}
check('192x192' in sizes and '512x512' in sizes, 'manifest: 192 and 512 icons required')
for icon in manifest.get('icons', []):
    check(os.path.isfile(icon['src']), f"manifest: icon file missing {icon['src']}")

sw = open('sw.js', encoding='utf-8').read()
precache = set(re.findall(r'"([^"]+)"', re.search(r'PRECACHE = \[(.*?)\];', sw, re.S).group(1)))
referenced = set(re.findall(r'(?:src|href)="((?:js|css)/[^"]+)"', html))
for path in sorted(referenced - precache):
    problems.append(f'sw.js: {path} referenced by index.html but not precached')
for path in sorted(precache):
    if path != './':
        check(os.path.isfile(path), f'sw.js: precached file missing {path}')

pwa = open('js/core/pwa.js', encoding='utf-8').read()
check("register('sw.js')" in pwa, 'pwa.js: relative sw.js registration missing')
check('js/core/pwa.js' in html, 'index.html: pwa.js script tag missing')

if problems:
    print('PWA CHECK FAILED:')
    for p in problems:
        print(' -', p)
    sys.exit(1)
print(f'PWA check OK: manifest + {len(manifest["icons"])} icons, '
      f'{len(precache)} precached files cover all {len(referenced)} index.html assets.')
