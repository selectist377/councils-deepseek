#!/usr/bin/env python3
"""Read back final release files and check their contents against local source.

This verifies archive integrity and native file structure, not device execution.
"""
from pathlib import Path
import base64
import hashlib
import io
import json
import re
import struct
import wave
import zipfile
import pe_icon

ROOT = Path(__file__).resolve().parents[1]
RELEASES = ROOT / 'dist/releases'
PREFIX = 'councils-2.0.0'
ORIGINAL_IMAGES = {
    'deepseek': 'f47c9ab85f10474839e131b74bc675ed9925cdfac0586854ffa22427564f7a39',
    'chatgpt': 'b33809f41f099673c6a30b92d43a76e6bdf6c60ac96288c6a1b01d796b758a0d',
    'claude': '98b46ab8ea07a2ce665f3995a30df84a86905f3befbae2ac52e235b4daa6d2aa',
    'gemini': 'e2731e71dad69f43d01cf3d9d9e26225b188fc5384e030a565a740d6c5f4cee6',
    'qianwen': '7e7c797b719662e7cfce233f02ce333b70f4453d9b68f7e9cddad12152344976',
    'zhipu': 'f6e95b9efcb6d49b2eb1a8b411f88d68a654a272e5ab6700b25f094049b7d163',
    'grok': 'c5fdb28a8ddb17617955bfc30e88c9fabc65c5a987d1494ee04bb432179b5272',
    'whale-logo': '41726d1e72175f5a1a187d6c5e099122f1747d102dd5512d2c898b0f85e3d39c',
}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def file_digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def require(value, message):
    if not value:
        raise RuntimeError(message)


def asar_files(data):
    size_pickle, header_size, payload_size, json_size = struct.unpack_from('<IIII', data)
    require(size_pickle == 4 and header_size == payload_size + 4, 'Invalid ASAR pickle')
    tree = json.loads(data[16:16+json_size])['files']
    return {name: data[8+header_size+int(node['offset']):
                       8+header_size+int(node['offset'])+node['size']]
            for name, node in tree.items()}


def verify():
    report = json.loads((RELEASES/'native-build-report.json').read_text())
    require(report['version'] == '2.0.0' and not report['development_stub'], 'Not a final build')
    result = {'title': '对议牌', 'version': '2.0.0', 'artifacts': {}, 'checks': []}
    for target, item in report['artifacts'].items():
        path = ROOT/item['path']
        require(path.name.startswith(PREFIX), 'Unexpected release name')
        require(path.stat().st_size == item['size'] and file_digest(path) == item['sha256'],
                target+' artifact checksum mismatch')
        result['artifacts'][target] = {'file': path.name, 'bytes': item['size'], 'sha256': item['sha256']}
    html = (ROOT/'dist/game.html').read_bytes()
    require(digest(html) == report['html']['sha256'], 'HTML report mismatch')
    require(b'<title>'+'对议牌'.encode()+b'</title>' in html, 'HTML title mismatch')
    require('<h1>对议<span>牌</span></h1>'.encode() in html, 'Landing title mismatch')
    favicon = re.search(rb'<link rel="icon" type="image/png" href="data:image/png;base64,([^"]+)">', html)
    require(favicon is not None and base64.b64decode(favicon[1], validate=True) ==
            (ROOT/'native/icons/councils.png').read_bytes(), 'Embedded favicon mismatch')
    for term in ['群声酒馆', '鲸落三夜', '三夜航程']:
        require(term.encode() not in html, 'Obsolete visible branding: '+term)
    for name, expected in ORIGINAL_IMAGES.items():
        original = (ROOT/('characters/'+name+'.png')).read_bytes()
        require(digest(original) == expected, 'Original PNG changed: '+name)
        pattern = rb'<script type="application/octet-stream" id="art-'+name.encode()+rb'">([^<]+)</script>'
        matches = re.findall(pattern, html)
        require(len(matches) == 1 and base64.b64decode(matches[0], validate=True) == original,
                'Embedded original PNG mismatch: '+name)
    result['checks'].append('Eight original PNGs byte-identical and embedded once')
    android = report['artifacts']['android']
    require(android['html_sha256'] == digest(html), 'Android HTML report mismatch')
    require("application-label:'对议牌'" in android['badging'], 'APK application name mismatch')
    for version in (2,3):
        require(f'Verified using v{version} scheme (APK Signature Scheme v{version}): true' in android['verification'],
                'APK signature verification missing')
    require(not android['internet_permission'], 'APK unexpectedly needs Internet')
    with zipfile.ZipFile(ROOT/android['path']) as apk:
        require(apk.testzip() is None, 'APK CRC failure')
        require(apk.read('assets/game.html') == html, 'APK HTML bytes mismatch')
        require(apk.read('classes.dex').startswith(b'dex\n'), 'APK lacks real DEX')
        require('res/drawable/icon.xml' in apk.namelist(), 'APK launcher icon missing')
    result['checks'].append('APK CRC, DEX, application identity, v2/v3 signing and exact HTML')
    windows = report['artifacts']['windows']
    staged = ROOT/windows['staged_executable']
    with zipfile.ZipFile(ROOT/windows['path']) as archive:
        require(archive.testzip() is None, 'Windows ZIP CRC failure')
        exe_name = windows['executable_in_zip']
        with archive.open(exe_name) as stream:
            require(hashlib.file_digest(stream,'sha256').hexdigest() == file_digest(staged), 'Packaged EXE differs')
        folder = str(Path(exe_name).parent).replace('\\','/')
        for license_name in ['LICENSE','LICENSES.chromium.html']:
            require(folder+'/'+license_name in archive.namelist(), 'Runtime license missing')
        contents = asar_files(archive.read(folder+'/resources/app.asar'))
        require(contents['game.html'] == html, 'Windows HTML bytes mismatch')
        for name in ['main.cjs','package.json']:
            require(contents[name] == (ROOT/'native/windows'/name).read_bytes(), 'ASAR source mismatch')
        require(contents['councils.ico'] == (ROOT/'native/icons/councils.ico').read_bytes(), 'Window icon mismatch')
    result['windows_icon'] = pe_icon.verify_icon(staged, ROOT/'native/icons/councils.ico')
    require(windows.get('icon_patch'), 'EXE icon patch provenance missing')
    result['checks'].append('Windows ZIP CRC, actual PE icon resources, ASAR, licenses and exact HTML')
    source = report['artifacts']['source']
    with zipfile.ZipFile(ROOT/source['path']) as archive:
        require(archive.testzip() is None, 'Source ZIP CRC failure')
        rows = archive.read('whale-night/SHA256SUMS.txt').decode().splitlines()
        require(len(rows) == source['source_file_count'], 'Source file count mismatch')
        for row in rows:
            expected, name = row.split('  ',1)
            require(not any(p in name.split('/') for p in ['.cache','node_modules','__pycache__']), 'Cache in source')
            require(not name.endswith(('.p12','.jks','.keystore')), 'Private signing key in source')
            content = archive.read('whale-night/'+name)
            require(digest(content) == expected, 'Source manifest mismatch: '+name)
            require(content == (ROOT/name).read_bytes(), 'Stale archived source: '+name)
        for name in ['tools/draw-icon.py','tools/pe_icon.py','tools/verify-release.py',
                     'native/icons/councils.svg','native/icons/councils.png','native/icons/councils.ico',
                     'native/android/res/drawable/icon.xml','RULES-MAP.md']:
            require('whale-night/'+name in archive.namelist(), 'Required source missing: '+name)
    result['checks'].append(f"Source ZIP CRC and {source['source_file_count']} per-file hashes/readbacks; no build cache/private key")
    music = RELEASES/'Councils-v2-Music.zip'
    with zipfile.ZipFile(music) as archive:
        require(archive.testzip() is None, 'Music ZIP CRC failure')
        tracks = [name for name in archive.namelist() if name.endswith('.wav')]
        require(len(tracks) == 8, 'Expected eight music tracks')
        for name in tracks:
            with wave.open(io.BytesIO(archive.read(name)),'rb') as track:
                require((track.getnchannels(),track.getsampwidth(),track.getframerate()) == (2,2,22050),
                        'Unexpected WAV format')
                require(track.getnframes() > 22050, 'Truncated music track')
    result['artifacts']['music'] = {'file': music.name, 'bytes': music.stat().st_size,'sha256':file_digest(music)}
    with zipfile.ZipFile(RELEASES/'Councils-v2-Offline.zip') as archive:
        require(archive.testzip() is None and archive.read('对议牌.html') == html, 'Offline ZIP mismatch')
    result['checks'].append('Eight stereo 22050Hz/16bit WAVs and standalone offline HTML ZIP')
    result['html_sha256'] = digest(html)
    result['untested'] = ['Final APK installation and gameplay','Windows program launch',
                          'GPU rendering and layout','Real touch input','Speaker/audio listening','Device frame rate']
    return result


if __name__ == '__main__':
    result = verify()
    text = json.dumps(result,ensure_ascii=False,indent=2)+'\n'
    (RELEASES/'release-verification.json').write_text(text,encoding='utf-8')
    print(text)
