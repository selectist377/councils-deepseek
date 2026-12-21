/* Drive the real offline build in headless Edge, construct each rule's game state, annotate it and save JPEGs.
   Usage: node qa/manual-capture.cjs [key filters...] [--q=76] [--port=9431]
   Requires DRV (default: temp tools/drv.cjs of the build machine) which exposes launch()/sleep(). */
'use strict';
const path=require('path'),fs=require('fs');
const DRV=process.env.DRV||'C:/Users/Administrator/AppData/Local/Temp/opencode/tools/drv.cjs';
const {launch,sleep}=require(DRV);
const ROOT=path.join(__dirname,'..');
const URL='file:///'+path.join(ROOT,'dist/game.html').replace(/\\/g,'/');
const OUT=path.join(ROOT,'src/manual-shots');
const helpers=fs.readFileSync(path.join(__dirname,'manual-page-helpers.js'),'utf8');
const plans=[...require('./manual-plan-modes.cjs'),...require('./manual-plan-specials.cjs')];
const args=process.argv.slice(2);
const filters=args.filter(a=>!a.startsWith('--'));
const opt=k=>{const a=args.find(x=>x.startsWith('--'+k+'='));return a?a.split('=').slice(1).join('='):''};
const quality=+(opt('q')||74), port=+(opt('port')||9431), W=+(opt('w')||1200), H=+(opt('h')||900);
const only=opt('only');
(async()=>{
 const keys=plans.filter(p=>!filters.length||filters.some(f=>p.key===f||p.key.startsWith(f+':')||p.key.endsWith(':'+f)||p.key.replace(':','-')===f));
 if(!keys.length)throw new Error('no chapters matched '+filters.join(','));
 fs.mkdirSync(OUT,{recursive:true});
 const b=await launch({port});
 await b.send('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:false});
 await b.goto(URL);await sleep(700);
 await b.ev(`(()=>{document.getElementById('opening-curtain')?.click();document.body.classList.remove('opening');document.getElementById('opening-curtain')?.remove();return 1})()`);
 await b.ev(helpers);
 const fails=[];let done=0;let cur={w:W,h:H};
 for(const chapter of keys){
  for(const shot of chapter.shots){
   if(only&&!shot.file.includes(only))continue;
   const out=path.join(OUT,shot.file);
   try{
    const vw=shot.w||W,vh=shot.h||H;
    if(vw!==cur.w||vh!==cur.h){await b.send('Emulation.setDeviceMetricsOverride',{width:vw,height:vh,deviceScaleFactor:1,mobile:false});cur={w:vw,h:vh};await sleep(160);}
    await b.ev(`H.neutral()`);
    const r1=await b.ev(`(()=>{const r=(${shot.setup.toString()})(H);return JSON.stringify({r:r==null?null:r,id:typeof game!=='undefined'&&game?game.id:null,phase:window.game?game.phase:null})})()`);
    const info=JSON.parse(r1);
    const isWorld=typeof info.r==='string'&&info.r.startsWith('world');
    if(isWorld){
     await sleep(260);await b.ev('H.neutral()');
     if(shot.post)await b.ev(`(${shot.post.toString()})(H)`);
     await sleep(shot.wait||900);
    }else{
     if(shot.post)await b.ev(`(${shot.post.toString()})(H)`);
     await sleep(120);
     await b.ev('H.waitImg()');
     await sleep(shot.wait||260);
    }
    await b.ev('H.neutral();window.scrollTo(0,0);');
    const ann=JSON.parse(await b.ev(`H.annotate(${JSON.stringify(shot.ann)})`));
    const dims=JSON.parse(await b.ev(`(()=>{const m=document.querySelector('#overlay .modal-body'),p=document.querySelector('#stage .play');return JSON.stringify({sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,iw:innerWidth,ih:innerHeight,mb:m&&m.scrollHeight>m.clientHeight+2?m.scrollHeight+'/'+m.clientHeight:null,play:p&&p.scrollHeight>p.clientHeight+2?p.scrollHeight+'/'+p.clientHeight:null})})()`));
    const r=await b.send('Page.captureScreenshot',{format:'jpeg',quality,fromSurface:true,captureBeyondViewport:false});
    fs.writeFileSync(out,Buffer.from(r.data,'base64'));
    const kb=Math.round(fs.statSync(out).size/1024);
    const extra=[];if(dims.sw>dims.iw+1||dims.sh>dims.ih+1)extra.push('page-scroll '+dims.sw+'x'+dims.sh);
    if(dims.mb)extra.push('modal-scroll '+dims.mb);if(dims.play)extra.push('play-scroll '+dims.play);
    const prominent=ann.issues.length||extra.length;
    console.log(`${prominent?'[!!]':'[ok]'} ${shot.file}  ${kb}KB  ann=${ann.n}  ${info.id||info.r}/${info.phase||''}${ann.issues.length?'  issues='+JSON.stringify(ann.issues):''}${extra.length?'  '+extra.join(' '):''}`);
    if(prominent)fails.push({file:shot.file,issues:ann.issues,extra});
    done++;
   }catch(e){
    fails.push({file:shot.file,error:String(e.message||e).slice(0,600)});
    console.log('[FAIL] '+shot.file+'  '+String(e.message||e).slice(0,600));
    try{await b.ev('H.neutral()')}catch{}
   }
  }
 }
 console.log(`\n${done} shots saved. ${fails.length} need attention.`);
 for(const f of fails)console.log(' - '+f.file+': '+JSON.stringify(f.issues||f.extra||f.error));
 if(b.logs.length)console.log('console:',b.logs.slice(0,8));
 await b.close();process.exit(fails.length?2:0);
})().catch(e=>{console.error(e);process.exit(1)});
