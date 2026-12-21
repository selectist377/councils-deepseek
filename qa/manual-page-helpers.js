/* Page-side helpers used by qa/manual-capture.cjs. They only run on a real game page. */
(()=>{
'use strict';
const card=(suit,rank)=>suit*13+(rank-1);
const C={h:(r)=>card(0,r),d:(r)=>card(1,r),s:(r)=>card(2,r),c:(r)=>card(3,r),big:52,small:53};
/* Hide transient layers that are not part of the rule being illustrated (opening curtain, toasts, context hint, fx). */
function neutral(){
  try{if(typeof panel!=='undefined'&&panel==='tutorial')closePanel();}catch(e){}
  document.getElementById('manual-ann')?.remove();
  document.getElementById('opening-curtain')?.remove();
  document.body.classList.remove('opening');
  const t=document.getElementById('toast');if(t)t.hidden=true;
  document.getElementById('tip-bubble')?.setAttribute('hidden','');
  document.querySelectorAll('.ctx-hint,.fx-layer').forEach(e=>e.remove());
  if(!document.getElementById('manual-shot-css')){
    const st=document.createElement('style');st.id='manual-shot-css';
    st.textContent='#opening-curtain{display:none!important}*{animation-duration:0s!important;transition-duration:0s!important;caret-color:transparent!important}html{scroll-behavior:auto!important}';
    document.head.append(st);
  }
  return true;
}
/* Put a constructed real game state on screen without running step()/start() side effects. */
function show(s){
  try{if(panel)closePanel();}catch(e){}
  try{if(tut)tut=null;}catch(e){}
  try{pending=null;}catch(e){}
  covered=false;
  game=s;screen='play';chosen=s.id;document.getElementById('opening-curtain')?.remove();
  render(true);window.scrollTo(0,0);neutral();return s.id+'/'+s.phase;
}
function duel(id,opt,extra){
  const rounds=id==='night'?8:id==='classic'?16:12;
  return make(id,Object.assign({n:2,humans:1,cast:0,level:1,rounds,opt:Object.assign({base:'plain'},opt||{})},extra||{}));
}
/* Mirror of duel.js effective()/rule() (IIFE-scoped there) for constructing real settled states. */
function rule(s,k){return !!(s.cfg.opt&&s.cfg.opt[k])||s.temp===k;}
function effective(s,c){
  let side=+!red(c),pt=val(c),joker=c>=52||(s.base==='court'&&pt>=11);const e=s.evt||{};
  if(s.base==='tide'&&Math.floor(s.r/2)%2)side=1-side;
  if(rule(s,'color')&&val(c)%2!==s.r%2)side=1-side;
  if(joker)pt=0;else{
    if(s.base==='binary')pt%=2;
    if(s.base==='tide')pt=(pt+s.r)%13;
    if(e.change&&e.change.includes(pt))pt=e.change[1-e.change.indexOf(pt)];
    if(e.delta)pt+=(val(c)%2?-1:1)*e.delta;
    if(rule(s,'invert')&&s.r%2===+(s.cfg.opt.roundParity??1)&&val(c)%2===+(s.cfg.opt.cardParity??1))pt=-pt;
  }
  return {side,pt,joker,c};
}
function conv(s,x){return typeof x==='number'?effective(s,x):x;}
function tallyNow(s,list){
  const evt=Object.assign({},s.evt||{});
  return evaluate(list.map(x=>conv(s,x)),Object.assign({},evt,{buff:[s.red,1-s.red].map(i=>+(s.inv[i]>=2))}));
}
function evalNow(s,list,extra){
  const evt=Object.assign({},s.evt||{},extra||{});
  return evaluate(list.map(x=>conv(s,x)),evt);
}
/* Fill s.play / s.j / s.w / s.reveals directly so the real view() renders a settled hand. */
function result(s,p0,p1,o={}){
  s.play=[p0.map(x=>conv(s,x)),p1.map(x=>conv(s,x))];
  const j=tallyNow(s,p0.concat(p1));s.j=j;s.w=j.w<0?-1:j.w===0?s.red:1-s.red;
  s.bets=o.bets||s.bets||[[],[]];
  s.firstPlay=null;s.secondPlay=null;
  s.reveals=[{j,play:s.play,bets:s.bets,w:s.w}];
  s.phase=o.phase||'result';s.turn=o.turn==null?-1:o.turn;s.sel=[];s.sp='';
  if(o.score)s.score=o.score;if(o.h)s.h=o.h;if(o.lines)s.lines=o.lines;
  return j;
}
function classicResult(s,p0,p1,o={}){
  s.base=s.cfg.opt.base||'plain';s.battle=false;
  s.red=o.red!=null?o.red:(s.r-1)%2;
  const j=result(s,p0,p1,o);
  const label=p=>p.map(x=>face(x)).join(' ')||'空覆';
  if(!o.lines)s.lines=[`摊牌　${label(p0)} ／ ${label(p1)}　红 ${j.r} · 黑 ${j.b}${j.rev?' · 翻王':''}　${s.w<0?'平局':who(s,s.w)+'胜'}`];
  return j;
}
function roundsClassic(opt,extra){
  return duel('classic',Object.assign({base:'plain'},opt||{}),extra||{});
}
function setHands(s,h0,h1){s.h[0]=h0.slice();s.h[1]=h1.slice();}
function lines(s,arr){s.lines=arr.slice();}
function waitImg(){
  return Promise.all([...document.images].map(img=>img.complete&&img.naturalWidth?0:new Promise(res=>{img.addEventListener('load',res,{once:true});img.addEventListener('error',res,{once:true});setTimeout(res,1200)})));
}
/* Draw red boxes + numbered badges + labels on a page-level layer that is not part of the game DOM.
   items: {sel, idx|idx:[..]|all, rect:[x,y,w,h] (document px), label, at, pad, nudge:[dx,dy]} */
function annotate(items){
  document.getElementById('manual-ann')?.remove();
  document.getElementById('tip-bubble')?.setAttribute('hidden','');
  const W=Math.max(document.documentElement.scrollWidth,innerWidth), VH=innerHeight;
  const docH=Math.max(document.documentElement.scrollHeight,VH);
  const layer=document.createElement('div');layer.id='manual-ann';
  layer.style.cssText='position:absolute;left:0;top:0;width:'+W+'px;height:'+docH+'px;pointer-events:none;z-index:99990;font-family:system-ui,-apple-system,"Microsoft YaHei","Noto Sans CJK SC",sans-serif;';
  document.body.appendChild(layer);
  const issues=[],recs=[];
  items.forEach((it,idx)=>{
    let r=null;
    if(it.sel){
      const all=[...document.querySelectorAll(it.sel)];
      let els;
      if(Array.isArray(it.idx))els=it.idx.map(k=>all[k]).filter(Boolean);
      else if(Number.isInteger(it.idx))els=[all[it.idx]].filter(Boolean);
      else if(it.all)els=all;
      else els=all.slice(0,1);
      if(!els.length){issues.push('missing '+it.sel+' (found '+all.length+')');return}
      for(const el of els){
        const b=el.getBoundingClientRect();if(b.width<1||b.height<1)continue;
        const x=b.left+scrollX,y=b.top+scrollY;
        if(!r)r={l:x,t:y,r:x+b.width,b:y+b.height};
        else{r.l=Math.min(r.l,x);r.t=Math.min(r.t,y);r.r=Math.max(r.r,x+b.width);r.b=Math.max(r.b,y+b.height)}
      }
      if(!r){issues.push('empty '+it.sel);return}
    }else if(it.rect){
      const [x,y,w,h]=it.rect;r={l:x,t:y,r:x+w,b:y+h};
    }else{issues.push('no target #'+(idx+1));return}
    const pad=it.pad==null?(it.sel?5:0):it.pad;
    r={l:Math.max(1,r.l-pad),t:Math.max(1,r.t-pad),r:Math.min(W-1,r.r+pad),b:Math.min(docH-1,r.b+pad)};
    if(r.r-r.l<4||r.b-r.t<4){issues.push('too small #'+(idx+1));return}
    recs.push({it,r});
  });
  recs.forEach(({r},idx)=>{
    const b=document.createElement('div');
    b.style.cssText='position:absolute;left:'+r.l+'px;top:'+r.t+'px;width:'+(r.r-r.l)+'px;height:'+(r.b-r.t)+'px;box-sizing:border-box;border:3px solid #ff2d20;border-radius:11px;box-shadow:0 0 0 2px #fff,0 0 0 6px rgba(255,45,32,.28),inset 0 0 20px rgba(255,45,32,.16);background:rgba(255,45,32,.045);';
    const badge=document.createElement('i');badge.textContent=idx+1;
    badge.style.cssText='position:absolute;left:-14px;top:-14px;width:28px;height:28px;display:grid;place-items:center;background:#ff2d20;color:#fff;font-style:normal;font-weight:800;font-size:15px;line-height:1;border-radius:50%;border:2px solid #fff;box-shadow:0 3px 9px rgba(0,0,0,.65);';
    b.appendChild(badge);layer.appendChild(b);
  });
  const placed=[];
  const overlap=(a,b)=>{const w=Math.min(a.r,b.r)-Math.max(a.l,b.l),h=Math.min(a.b,b.b)-Math.max(a.t,b.t);return w>0&&h>0?w*h:0};
  recs.forEach(({it,r},idx)=>{
    const n=idx+1;
    const lab=document.createElement('div');
    lab.className='manual-ann-label';
    lab.textContent=(it.badge?it.badge+' ':'')+(it.label||'');
    lab.style.cssText='position:absolute;left:0;top:0;background:rgba(18,7,7,.94);color:#fff;font-weight:700;font-size:15px;line-height:1.25;padding:4px 11px 5px;border:2px solid #ff5a4c;border-radius:7px;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.6);letter-spacing:.01em;';
    layer.appendChild(lab);
    const w=lab.offsetWidth,h=lab.offsetHeight;
    const topM=4,bottomM=docH-4,leftM=4,rightM=W-4;
    const cx=(r.l+r.r)/2,cy=(r.t+r.b)/2;
    if(it.in){
      const inset=it.inPad==null?7:it.inPad;
      const q={tl:[r.l+inset,r.t+inset],tr:[r.r-inset-w,r.t+inset],bl:[r.l+inset,r.b-inset-h],br:[r.r-inset-w,r.b-inset-h],tc:[cx-w/2,r.t+inset],bc:[cx-w/2,r.b-inset-h],cl:[r.l+inset,cy-h/2],cr:[r.r-inset-w,cy-h/2]}[it.in]||[r.l+inset,r.t+inset];
      let x=Math.max(leftM,Math.min(rightM-w,q[0])),y=Math.max(topM,Math.min(bottomM-h,q[1]));
      if(it.nudge){x+=it.nudge[0];y+=it.nudge[1]}
      lab.style.left=x+'px';lab.style.top=y+'px';
      const rect={l:x,t:y,r:x+w,b:y+h};placed.push(rect);
      if(rect.t<0||rect.b>VH+0.5||rect.l<0||rect.r>W+0.5)issues.push('label '+n+' outside viewport');
      return;
    }
    const raw={
      top:{x:r.l,y:r.t-9-h},bottom:{x:r.l,y:r.b+9},right:{x:r.r+10,y:cy-h/2},left:{x:r.l-10-w,y:cy-h/2},
      'top-right':{x:r.r-w,y:r.t-9-h},'bottom-right':{x:r.r-w,y:r.b+9},
      'right-top':{x:r.r+10,y:r.t-2},'left-top':{x:r.l-10-w,y:r.t-2},
      'right-bottom':{x:r.r+10,y:r.b-h+2},'left-bottom':{x:r.l-10-w,y:r.b-h+2},
      'top-center':{x:cx-w/2,y:r.t-9-h},'bottom-center':{x:cx-w/2,y:r.b+9}
    };
    const pref=it.at||'top';
    const order=[pref,...['top','bottom','right','left','top-right','bottom-right','top-center','bottom-center','right-top','left-top','right-bottom','left-bottom'].filter(k=>k!==pref)];
    let best=null;
    for(let oi=0;oi<order.length;oi++){
      const key=order[oi];const src=raw[key];const q={x:src.x,y:src.y};
      q.x=Math.max(leftM,Math.min(rightM-w,q.x));q.y=Math.max(topM,Math.min(bottomM-h,q.y));
      const rect={l:q.x,t:q.y,r:q.x+w,b:q.y+h};
      let pen=0;
      for(const p of placed)pen+=overlap(rect,p)*8;
      for(const rec of recs){if(rec.r===r)continue;pen+=overlap(rect,{l:rec.r.l-4,t:rec.r.t-4,r:rec.r.r+4,b:rec.r.b+4})*2}
      pen+=overlap(rect,r)*4;
      if(q.x<=leftM&&src.x<leftM)pen+=25;
      if(q.x+w>=rightM&&src.x+w>rightM)pen+=25;
      if(q.y<=topM&&src.y<topM)pen+=25;
      if(q.y+h>=bottomM&&src.y+h>bottomM)pen+=25;
      pen+=oi*3;
      if(!best||pen<best.pen)best={pen,rect};
    }
    const rect=best.rect;
    if(it.nudge){rect.l+=it.nudge[0];rect.r+=it.nudge[0];rect.t+=it.nudge[1];rect.b+=it.nudge[1];}
    lab.style.left=rect.l+'px';lab.style.top=rect.t+'px';
    placed.push(rect);
    if(rect.t<0||rect.b>VH+0.5||rect.l<0||rect.r>W+0.5)issues.push('label '+n+' outside viewport ['+[rect.l,rect.t,rect.r,rect.b].map(Math.round).join(',')+']');
  });
  recs.forEach(({r},idx)=>{if(r.t<0||r.l<0||r.r>W+0.5||r.b>VH+0.5)issues.push('box '+(idx+1)+' outside viewport ['+[r.l,r.t,r.r,r.b].map(Math.round).join(',')+']')});
  return JSON.stringify({n:recs.length,issues,boxes:recs.map(x=>[x.r.l,x.r.t,x.r.r-x.r.l,x.r.b-x.r.t].map(Math.round)),labels:placed.map(x=>[x.l,x.t,x.r-x.l,x.b-x.t].map(Math.round))});
}
window.H={C,card,neutral,show,duel,rule,effective,conv,tallyNow,evalNow,result,classicResult,roundsClassic,setHands,lines,waitImg,annotate};
})();
