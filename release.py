#!/usr/bin/env python3
"""Stamp one SemVer release across the static app. No network or build dependency."""
import argparse
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument('version', nargs='?')
parser.add_argument('--check', action='store_true')
args = parser.parse_args()
version = (ROOT / 'VERSION').read_text().strip()

def parts(value):
    if not re.fullmatch(r'(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)', value):
        raise SystemExit('Version must be MAJOR.MINOR.PATCH, for example 0.4.3')
    return tuple(map(int, value.split('.')))

parts(version)
if not args.check:
    target = args.version or '.'.join(map(str, (*parts(version)[:2], parts(version)[2] + 1)))
    if parts(target) <= parts(version):
        raise SystemExit('The next release must be newer than VERSION')
    html = (ROOT / 'index.html').read_text()
    html = re.sub(r'Version \d+\.\d+(?:\.\d+)? ·', f'Version {target} ·', html)
    html = re.sub(r'src="\./face-detector\.js(?:\?v=[0-9.]+)?"', f'src="./face-detector.js?v={target}"', html)
    html = re.sub(r'src="\./photo-date\.js(?:\?v=[0-9.]+)?"', f'src="./photo-date.js?v={target}"', html)
    html = re.sub(r'src="\./camera\.js(?:\?v=[0-9.]+)?"', f'src="./camera.js?v={target}"', html)
    html = re.sub(r'src="\./gallery\.js(?:\?v=[0-9.]+)?"', f'src="./gallery.js?v={target}"', html)
    (ROOT / 'index.html').write_text(html)
    sw = (ROOT / 'sw.js').read_text()
    sw = re.sub(r"const CACHE='retroscan-v[0-9.]+'", f"const CACHE='retroscan-v{target}'", sw)
    sw = re.sub(r"'\./face-detector\.js(?:\?v=[0-9.]+)?'", f"'./face-detector.js?v={target}'", sw)
    sw = re.sub(r"'\./photo-date\.js(?:\?v=[0-9.]+)?'", f"'./photo-date.js?v={target}'", sw)
    sw = re.sub(r"'\./camera\.js(?:\?v=[0-9.]+)?'", f"'./camera.js?v={target}'", sw)
    sw = re.sub(r"'\./gallery\.js(?:\?v=[0-9.]+)?'", f"'./gallery.js?v={target}'", sw)
    (ROOT / 'sw.js').write_text(sw)
    model = (ROOT / 'face-detector.js').read_text()
    model = re.sub(r"dataset\.faceDetectorVersion='[0-9.]+'", f"dataset.faceDetectorVersion='{target}'", model)
    (ROOT / 'face-detector.js').write_text(model)
    test = (ROOT / 'selftest.html').read_text()
    test = re.sub(r'<html lang="fr"(?: data-version="[0-9.]+")?>', f'<html lang="fr" data-version="{target}">', test)
    (ROOT / 'selftest.html').write_text(test)
    readme = (ROOT / 'README.md').read_text()
    readme = re.sub(r'^# RétroScan [0-9.]+', f'# RétroScan {target}', readme)
    (ROOT / 'README.md').write_text(readme)
    (ROOT / 'VERSION').write_text(target + '\n')
    version = target

checks = {
    'index.html': [f'Version {version} ·', f'src="./face-detector.js?v={version}"', f'src="./photo-date.js?v={version}"', f'src="./camera.js?v={version}"', f'src="./gallery.js?v={version}"'],
    'sw.js': [f"const CACHE='retroscan-v{version}'", f"'./face-detector.js?v={version}'", f"'./photo-date.js?v={version}'", f"'./camera.js?v={version}'", f"'./gallery.js?v={version}'", "cache:'reload'"],
    'face-detector.js': [f"dataset.faceDetectorVersion='{version}'"],
    'selftest.html': [f'data-version="{version}"', "dataset.faceDetectorVersion===document.documentElement.dataset.version"],
    'README.md': [f'# RétroScan {version}'],
}
for name, expected in checks.items():
    content = (ROOT / name).read_text()
    for value in expected:
        if value not in content:
            raise SystemExit(f'Inconsistent release: {name} is missing {value}')
html = (ROOT / 'index.html').read_text()
for removed in ['id="download"', 'id="readyShare"', 'id="save"', 'id="original"']:
    if removed in html:
        raise SystemExit('The single-save-button interface must be preserved')
print(f'PASS: release {version}, app, detector, offline cache and UI agree')
