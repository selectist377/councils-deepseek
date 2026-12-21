#!/usr/bin/env node
/* Node port of build.py: single-file offline build for the Windows/Linux toolchain. */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),zlib=require('zlib');
const ROOT=__dirname,TITLE='对议牌';
const HTML=path.join(ROOT,TITLE+'.html');
const ARCHIVE=path.join(ROOT,TITLE+'-源码.zip');
const SCRIPTS=['core','duel','orbit','seats','tokens','banquet','narrative','guidebook','manual-rules','music','world','shell','expedition'];
const ART=['deepseek','chatgpt','claude','gemini','qianwen','zhipu','grok','whale-logo'];
const STAMP=new Date(Date.UTC(2026,11,18,0,0,0));
const read=n=>fs.readFileSync(path.join(ROOT,n));
const readText=n=>read(n).toString('utf8');
const digest=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

function buildHtml(){
 const notes=readText('input/notes.md');
 const parts=notes.split(/^## (.+)\r?\n/m);
 const drafts=[];
 for(let i=1;i<parts.length;i+=2)drafts.push([parts[i].trim(),(parts[i+1]||'').trim()]);
 if(drafts.length!==25)throw new Error('Expected 25 drafts, got '+drafts.length);
 let css=['style.css','world.css'].map(n=>readText('src/'+n)).join('\n');
 const scene=read('src/harbor.svg').toString('base64');
 css=css.replace(/__HARBOR__/g,'data:image/svg+xml;base64,'+scene);
 const icon=read('native/icons/councils.png').toString('base64');
 const favicon='<link rel="icon" type="image/png" href="data:image/png;base64,'+icon+'">';
 const payloads=ART.map(name=>'<script type="application/octet-stream" id="art-'+name+'">'+read('characters/'+name+'.png').toString('base64')+'</script>').join('\n');
  const shots={},shotDir=path.join(ROOT,'src','manual-shots');if(fs.existsSync(shotDir))for(const name of fs.readdirSync(shotDir).filter(n=>path.extname(n).toLowerCase()==='.jpg')){const p=path.join(shotDir,name);if(fs.statSync(p).isFile())shots[path.basename(name,path.extname(name))]='data:image/jpeg;base64,'+fs.readFileSync(p).toString('base64')}
  const rulePlans=[...require('./qa/manual-plan-modes.cjs'),...require('./qa/manual-plan-specials.cjs')];
  const ruleShots=Object.fromEntries(rulePlans.map(({key,shots})=>[key,shots.map(({file,title,caption,notes})=>({file,title,caption,notes}))]));
  const data='const DRAFTS='+JSON.stringify(drafts).replace(/</g,'\\u003c')+';\nwindow.DEEPSEA_SHOTS='+JSON.stringify(shots)+';\nwindow.DEEPSEA_MANUAL_RULES='+JSON.stringify(ruleShots).replace(/</g,'\\u003c')+';\n';
 const third=readText('vendor/three.min.js');
 const js="'use strict';\n"+data+SCRIPTS.map(n=>readText('src/'+n+'.js')).join('\n');
 if((js+third).toLowerCase().includes('</script'))throw new Error('Unsafe embedded script close tag');
 const html='<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#10232d"><meta name="description" content="对议牌：可走动的深海3D审议厅、七席原人物纸片、十一种离线牌局、剧情与多存档。"><title>对议牌</title>'+favicon+'<style>'+css+'</style></head><body><canvas id="world3d" aria-label="深海审议厅三维场景"></canvas><main id="stage"></main><div id="overlay" hidden></div><div id="toast" role="status" aria-live="polite" hidden></div><noscript>请在支持 JavaScript 的浏览器中打开本文件。</noscript>'+payloads+'\n<script>\n'+third+'\n</script>\n<script>\n'+js+'\n</script></body></html>\n';
 fs.writeFileSync(HTML,html,{encoding:'utf8'});
 fs.mkdirSync(path.join(ROOT,'dist'),{recursive:true});
 fs.writeFileSync(path.join(ROOT,'dist/game.html'),html,{encoding:'utf8'});
 return HTML;
}

function sourceFiles(){
 const fixed=['build.py','build.js','README.md','RULES-MAP.md','ATTRIBUTION.md','TEST-REPORT.md','API.md','testkit.js','package.json','input/notes.md','input/base-rules.txt','input/original-README.md'];
  fixed.push(...SCRIPTS.map(n=>'src/'+n+'.js'));
  fixed.push('qa/manual-page-helpers.js');
 fixed.push('src/style.css','src/world.css','src/harbor.svg','vendor/three.min.js','vendor/three-LICENSE.txt');
 fixed.push(...ART.map(n=>'characters/'+n+'.png'));
 fixed.push('native/icons/councils.svg','native/icons/councils.png','native/icons/councils.ico');
 const missing=fixed.filter(n=>!fs.existsSync(path.join(ROOT,n)));
 if(missing.length)throw new Error('Missing required source files: '+missing.join(', '));
 const paths=new Set(fixed);
 const dirs=[['qa',new Set(['.cjs'])],['tools',new Set(['.py','.cjs','.json'])],['docs',new Set(['.md','.png','.jpg','.jpeg','.webp'])],['src/manual-shots',new Set(['.jpg','.png','.jpeg','.webp'])],['input',new Set(['.txt'])],['native/android',new Set(['.xml','.java'])],['native/windows',new Set(['.json','.cjs'])],['native/icons',new Set(['.svg','.png','.ico'])],['native',new Set(['.md','.py','.json','.sh','.cmd','.gitignore'])]];
 for(const [dir,exts] of dirs){
  const base=path.join(ROOT,dir);if(!fs.existsSync(base))continue;
  const walk=d=>{for(const ent of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,ent.name);if(ent.isDirectory()){if(!['.cache','node_modules','build','__pycache__'].includes(ent.name))walk(p)}else if(exts.has(path.extname(ent.name).toLowerCase())||ent.name==='.gitignore')paths.add(path.relative(ROOT,p).replace(/\\/g,'/'))}};
  walk(base);
 }
 return [...paths].sort();
}

/* Minimal ZIP writer (deflate) to keep the build dependency-free. */
const CRC_TABLE=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(buf){let c=0xffffffff;for(const b of buf)c=CRC_TABLE[(c^b)&0xff]^(c>>>8);return (c^0xffffffff)>>>0}
function dosTime(d){const t=((d.getUTCHours()<<11)|(d.getUTCMinutes()<<5)|(d.getUTCSeconds()>>1))&0xffff;const dt=(((d.getUTCFullYear()-1980)<<9)|((d.getUTCMonth()+1)<<5)|d.getUTCDate())&0xffff;return {t,dt}}
function zipWrite(target,entries){
 const local=[],central=[];let offset=0;
 for(const {name,data,mode=0o100644} of entries){
  const nb=Buffer.from(name,'utf8'),raw=Buffer.from(data),comp=zlib.deflateRawSync(raw,{level:9}),crc=crc32(raw),{t,dt}=dosTime(STAMP);
  const lh=Buffer.alloc(30);lh.writeUInt32LE(0x04034b50,0);lh.writeUInt16LE(20,4);lh.writeUInt16LE(0x0800,6);lh.writeUInt16LE(8,8);lh.writeUInt16LE(t,10);lh.writeUInt16LE(dt,12);lh.writeUInt32LE(crc,14);lh.writeUInt32LE(comp.length,18);lh.writeUInt32LE(raw.length,22);lh.writeUInt16LE(nb.length,26);lh.writeUInt16LE(0,28);
  local.push(lh,nb,comp);
  const ch=Buffer.alloc(46);ch.writeUInt32LE(0x02014b50,0);ch.writeUInt16LE(20,4);ch.writeUInt16LE(20,6);ch.writeUInt16LE(0x0800,8);ch.writeUInt16LE(8,10);ch.writeUInt16LE(t,12);ch.writeUInt16LE(dt,14);ch.writeUInt32LE(crc,16);ch.writeUInt32LE(comp.length,20);ch.writeUInt32LE(raw.length,24);ch.writeUInt16LE(nb.length,28);ch.writeUInt16LE(0,30);ch.writeUInt16LE(0,32);ch.writeUInt16LE(0,34);ch.writeUInt16LE(0,36);ch.writeUInt32LE((mode<<16)>>>0,38);ch.writeUInt32LE(offset,42);
  central.push(ch,nb);
  offset+=lh.length+nb.length+comp.length;
 }
 const cd=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(0,4);end.writeUInt16LE(0,6);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(cd.length,12);end.writeUInt32LE(offset,16);end.writeUInt16LE(0,20);
 fs.writeFileSync(target,Buffer.concat([...local,cd,end]));
}
function buildSource(){
 const paths=sourceFiles();
 const checksums=paths.map(n=>digest(path.join(ROOT,n))+'  '+n).join('\n')+'\n';
 const entries=paths.map(n=>({name:'whale-night/'+n,data:read(n)}));
 entries.push({name:'whale-night/SHA256SUMS.txt',data:Buffer.from(checksums)});
 zipWrite(ARCHIVE,entries);return ARCHIVE;
}
function buildPlayable(){
 const target=path.join(ROOT,'dist/releases/Councils-v2-Offline.zip');fs.mkdirSync(path.dirname(target),{recursive:true});
 const entries=[{name:'对议牌.html',data:fs.readFileSync(HTML)},{name:'开始阅读.txt',data:Buffer.from('对议牌 2.1\n解压后用现代 Chrome、Edge 或 Firefox 打开「对议牌.html」。所有图片、规则、WebGL引擎与合成音乐均已内置，无需联网。\n首次点击「进入3D酒馆」开始。WASD移动、拖动空白处看四周、E交互。触屏左下摇杆移动，右侧拖动看四周。\n如浏览器不支持WebGL，可用牌桌兼容模式游玩全部规则与剧情。\n音乐需要点击留声机曲目后开始。八份独立航程可在「读取存档」切换与导入导出；主界面还有「互动教学」与带真实截图红圈标注的「图文手册」。\n')}];
 for(const doc of ['docs/GUIDEBOOK.md','README.md','ATTRIBUTION.md']){const p=path.join(ROOT,doc);if(fs.existsSync(p))entries.push({name:path.basename(doc),data:read(doc)})}
 zipWrite(target,entries);return target;
}
if(require.main===module){
 for(const p of [buildHtml(),buildSource(),buildPlayable()])console.log(`${path.basename(p)}: ${fs.statSync(p).size.toLocaleString()} bytes · SHA256 ${digest(p)}`);
}
module.exports={buildHtml,buildSource,buildPlayable};
