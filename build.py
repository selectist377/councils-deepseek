#!/usr/bin/env python3
"""Build the complete offline 3D game, reproducible source and playable ZIP."""
from pathlib import Path
import base64
import hashlib
import json
import re
import zipfile

ROOT = Path(__file__).resolve().parent
TITLE = '对议牌'
HTML = ROOT / (TITLE + '.html')
ARCHIVE = ROOT / (TITLE + '-源码.zip')
SCRIPTS = ['core', 'duel', 'orbit', 'seats', 'tokens', 'banquet', 'narrative', 'guidebook', 'manual-rules', 'music', 'world', 'shell', 'expedition']
ART = ['deepseek', 'chatgpt', 'claude', 'gemini', 'qianwen', 'zhipu', 'grok', 'whale-logo']
STAMP = (2026, 12, 18, 0, 0, 0)

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def build_html():
    notes = (ROOT / 'input/notes.md').read_text(encoding='utf-8')
    parts = re.split(r'^## (.+)\n', notes, flags=re.M)
    drafts = [[parts[i].strip(), parts[i + 1].strip()] for i in range(1, len(parts), 2)]
    assert len(drafts) == 25, f'Expected 25 drafts, got {len(drafts)}'
    css = '\n'.join((ROOT / ('src/' + name)).read_text(encoding='utf-8') for name in ['style.css', 'world.css'])
    scene = base64.b64encode((ROOT / 'src/harbor.svg').read_bytes()).decode('ascii')
    css = css.replace('__HARBOR__', 'data:image/svg+xml;base64,' + scene)
    icon = base64.b64encode((ROOT / 'native/icons/councils.png').read_bytes()).decode('ascii')
    favicon = '<link rel="icon" type="image/png" href="data:image/png;base64,' + icon + '">'
    payloads = '\n'.join('<script type="application/octet-stream" id="art-' + name + '">' +
                         base64.b64encode((ROOT / ('characters/' + name + '.png')).read_bytes()).decode('ascii') + '</script>' for name in ART)
    data = 'const DRAFTS=' + json.dumps(drafts, ensure_ascii=False).replace('<', '\\u003c') + ';\n'
    third_party = (ROOT / 'vendor/three.min.js').read_text(encoding='utf-8')
    js = "'use strict';\n" + data + '\n'.join((ROOT / ('src/' + name + '.js')).read_text(encoding='utf-8') for name in SCRIPTS)
    assert '</script' not in (js + third_party).lower(), 'Unsafe embedded script close tag'
    html = '''<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#10232d"><meta name="description" content="对议牌：可走动的深海3D审议厅、七席原人物纸片、十一种离线牌局、剧情与多存档。"><title>对议牌</title>''' + favicon + '<style>' + css + '''</style></head><body><canvas id="world3d" aria-label="深海审议厅三维场景"></canvas><main id="stage"></main><div id="overlay" hidden></div><div id="toast" role="status" aria-live="polite" hidden></div><noscript>请在支持 JavaScript 的浏览器中打开本文件。</noscript>''' + payloads + '\n<script>\n' + third_party + '\n</script>\n<script>\n' + js + '\n</script></body></html>\n'
    HTML.write_text(html, encoding='utf-8', newline='\n')
    (ROOT / 'dist').mkdir(exist_ok=True)
    (ROOT / 'dist/game.html').write_text(html, encoding='utf-8', newline='\n')
    return HTML

def source_files():
    fixed = ['build.py', 'build.js', 'README.md', 'RULES-MAP.md', 'ATTRIBUTION.md', 'TEST-REPORT.md', 'API.md', 'testkit.js', 'package.json', 'input/notes.md', 'input/base-rules.txt', 'input/original-README.md', 'qa/manual-page-helpers.js']
    fixed += ['src/' + name + '.js' for name in SCRIPTS]
    fixed += ['src/style.css', 'src/world.css', 'src/harbor.svg', 'vendor/three.min.js', 'vendor/three-LICENSE.txt']
    fixed += ['characters/' + name + '.png' for name in ART]
    fixed += ['native/icons/councils.' + ext for ext in ['svg', 'png', 'ico']]
    missing = [name for name in fixed if not (ROOT / name).is_file()]
    if missing:
        raise FileNotFoundError('Missing required source files: ' + ', '.join(missing))
    paths = set(fixed)
    for directory, extensions in [('qa', {'.cjs'}), ('tools', {'.py', '.cjs', '.json'}), ('docs', {'.md'}), ('src/manual-shots', {'.jpg', '.jpeg', '.png', '.webp'}), ('input', {'.txt'}), ('native/android', {'.xml', '.java'}), ('native/windows', {'.json', '.cjs'}), ('native/icons', {'.svg', '.png', '.ico'}), ('native', {'.md', '.py', '.json', '.sh', '.cmd', '.gitignore'})]:
        for path in (ROOT / directory).rglob('*'):
            if path.is_file() and (path.suffix in extensions or path.name == '.gitignore') and not any(x in path.parts for x in ['.cache', 'node_modules', 'build', '__pycache__']):
                paths.add(path.relative_to(ROOT).as_posix())
    return sorted(paths)

def add_file(archive, name, data):
    info = zipfile.ZipInfo(name, STAMP)
    info.compress_type = zipfile.ZIP_DEFLATED
    info.external_attr = 0o100644 << 16
    archive.writestr(info, data, compresslevel=9)

def build_source():
    paths = source_files()
    checksums = '\n'.join(digest(ROOT / name) + '  ' + name for name in paths) + '\n'
    with zipfile.ZipFile(ARCHIVE, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for name in paths:
            add_file(archive, 'whale-night/' + name, (ROOT / name).read_bytes())
        add_file(archive, 'whale-night/SHA256SUMS.txt', checksums.encode())
    return ARCHIVE

def build_playable():
    target = ROOT / 'dist/releases/Councils-v2-Offline.zip'
    target.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        add_file(archive, '对议牌.html', HTML.read_bytes())
        add_file(archive, '开始阅读.txt', '对议牌 2.0\n解压后用现代 Chrome、Edge 或 Firefox 打开「对议牌.html」。所有图片、规则、WebGL引擎与合成音乐均已内置，无需联网。\n首次点击「进入3D酒馆」开始。WASD移动、拖动空白处看四周、E交互。触屏左下摇杆移动，右侧拖动看四周。\n如浏览器不支持WebGL，可用牌桌兼容模式游玩全部规则与剧情。\n音乐需要点击留声机曲目后开始。四份独立航程可在「我的存档」导入导出。\n'.encode())
        for doc in ['docs/GUIDEBOOK.md', 'README.md', 'ATTRIBUTION.md']:
            p = ROOT / doc
            if p.exists():
                add_file(archive, p.name, p.read_bytes())
    return target

if __name__ == '__main__':
    for path in [build_html(), build_source(), build_playable()]:
        print(f'{path.name}: {path.stat().st_size:,} bytes · SHA256 {digest(path)}')
