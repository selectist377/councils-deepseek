#!/usr/bin/env python3
"""Render the eight in-game original scores to portable stereo PCM WAV files."""
from pathlib import Path
from array import array
import json
import math
import subprocess
import sys
import wave
import zipfile

ROOT = Path(__file__).resolve().parents[1]
RATE = 22050

def render(track):
    beat = 60 / track['bpm']
    step = beat / 2
    duration = len(track['melody']) * step + beat * 4.2
    signal = [0.0] * (int(duration * RATE) + 1)
    def note(semitones, start, length, level, triangle=False):
        if semitones is None:
            return
        freq = 440 * 2 ** ((track['root'] + semitones - 69) / 12)
        first = int(start * RATE)
        count = min(int(length * RATE), len(signal) - first)
        for i in range(count):
            t = i / RATE
            env = min(1, t / .04) * math.exp(-5.8 * t / length)
            phase = t * freq
            sound = 2 / math.pi * math.asin(math.sin(2 * math.pi * phase)) if triangle else math.sin(2 * math.pi * phase)
            signal[first + i] += sound * env * level
    for i, pitch in enumerate(track['melody']):
        if pitch is not None:
            note(pitch + 12, i * step, beat * 1.7, .13, track['wave'] == 'triangle')
            note(pitch + 24, i * step + .025, beat * 1.4, .018)
        if i % 4 == 0:
            bass = track['bass'][(i // 4) % len(track['bass'])]
            if bass is not None:
                note(bass - 12, i * step, beat * 3.9, .22)
                note(bass + 7, i * step, beat * 3.7, .055, True)
    peak = max(.4, max(abs(x) for x in signal))
    samples = array('h')
    for v in signal:
        left = max(-32767, min(32767, round(v / peak * 26000)))
        samples.extend((left, left))
    if sys.byteorder != 'little':
        samples.byteswap()
    return samples.tobytes()

def main():
    js = "const fs=require('fs'),vm=require('vm');const c={window:{}};vm.runInNewContext(fs.readFileSync('src/narrative.js','utf8'),c);process.stdout.write(JSON.stringify(c.window.DeepseaContent.tracks));"
    tracks = json.loads(subprocess.check_output(['node', '-e', js], cwd=ROOT))
    out = ROOT / 'dist/music'
    out.mkdir(parents=True, exist_ok=True)
    for i, track in enumerate(tracks, 1):
        path = out / (f'{i:02d}-' + track['title'] + '.wav')
        with wave.open(str(path), 'wb') as audio:
            audio.setnchannels(2)
            audio.setsampwidth(2)
            audio.setframerate(RATE)
            audio.writeframes(render(track))
        print(f'{path.name}: {path.stat().st_size:,} bytes')
    target = ROOT / 'dist/releases/Councils-v2-Music.zip'
    target.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
        for p in sorted(out.glob('*.wav')):
            info = zipfile.ZipInfo('对议牌-原创音乐/' + p.name, (2026, 12, 18, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(info, p.read_bytes())
        archive.writestr('音乐说明.txt', '八首原创器乐短曲，与游戏内置音符乐谱一致。游戏使用WebAudio实时合成；此处为22050Hz/16bit双声道WAV离线导出。每曲演奏一次后自然衰减。\n')
    print(target)

if __name__ == '__main__':
    main()
