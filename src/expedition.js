/* Connect the 3D world, original paper characters, story, save slots and rules. */
'use strict';
const Deepsea=(()=>{
 const World=window.DeepseaWorld,Content=window.DeepseaContent||{characters:{},items:[],endings:[],tracks:[]},Guide=window.DeepseaGuide||{modes:{},specials:{}},Music=window.DeepseaMusic;
 const old={render,start,save,step,route,show,closePanel,home,help,manage,choose};
 function validGame(s){
  try{
   if(!s||!Object.hasOwn(MODES,s.id)||!s.cfg||!Array.isArray(s.log)||!s.log.every(x=>typeof x==='string'))return false;
   const m=MODES[s.id],c=s.cfg;
   if(!Number.isInteger(c.n)||c.n<m.min||c.n>m.max||!Number.isInteger(c.humans)||c.humans<0||c.humans>c.n||!Number.isInteger(c.rounds)||c.rounds<0||c.rounds>99||c.rounds===0&&m.rounds!==0||!Number.isInteger(c.level)||c.level<0||c.level>2||!c.opt||typeof c.opt!=='object'||!Number.isInteger(s.r)||s.r<1||!Number.isInteger(s.turn)||s.turn< -1||s.turn>=c.n||typeof s.phase!=='string')return false;
   const numeric=new Set(['score','chips','pool','hp','shield','damage','power','inv','cost','buff','r','b','sr','sb','nr','nb','n','night','w','winner','red','dealer','pt','pts','num','g','until','_tutorialRemainingMs']);
   const numericTree=v=>v===null||typeof v==='number'&&Number.isFinite(v)||Array.isArray(v)&&v.every(numericTree);
   const cardTree=v=>Array.isArray(v)&&v.every(x=>Array.isArray(x)?cardTree(x):Number.isInteger(x)&&x>=0&&x<54);
   for(const k of ['h','pile','bin','cover','common','held','reveal','seen','open','bets','other','otherBin'])if(s[k]!==undefined&&!cardTree(s[k]))return false;
   if(s.id==='mirror'&&!cardTree(s.chosen))return false;
   function walk(o,depth=0){if(depth>32)return false;if(!o||typeof o!=='object')return true;return Object.entries(o).every(([k,v])=>!['__proto__','constructor','prototype'].includes(k)&&(!numeric.has(k)||numericTree(v))&&(k!=='c'||v==null||Number.isInteger(v)&&v>=0&&v<54)&&walk(v,depth+1))}
   if(!walk(s))return false;
   const template=make(s.id,c);
   for(const [k,v] of Object.entries(template)){if(v===null)continue;if(Array.isArray(v)){if(!Array.isArray(s[k]))return false}else if(typeof v==='number'){if(typeof s[k]!=='number'||!Number.isFinite(s[k]))return false}else if(typeof v!==typeof s[k])return false}
   return typeof m.view(s)==='string';
  }catch{return false}
 }
 // 休闲/标准/深思：只改决策，不改数值。
  function diffDesc(){
   const f=document.getElementById('config');if(!f)return;const lv=f.elements.level;if(!lv)return;const d=document.getElementById('level-desc');if(!d)return;
   d.textContent=[['休闲','电脑会随机出牌，偶尔错过最佳行动，适合熟悉规则。'],['标准','电脑会按可见信息估算胜率并评估伤害与恢复。'],['深思','电脑扩大采样、比较更多出牌组合，并在劣势时考虑换牌，但不会读取隐藏手牌。']][Number.isInteger(+lv.value)&&+lv.value>=0&&+lv.value<=2?+lv.value:1];
  }
  const freshProfile=n=>({name:'航程 '+(n+1),items:[],flags:[],endings:[],tutorials:{},relationships:{},seenEvents:[],boons:{insight:0,resolve:0,tokens:0},world:{scene:'hall',x:0,z:8,yaw:0},spots:{},visited:['hall'],updated:0});
  let meta=readKey('deepsea.v2');
  if(!meta||meta.version!==2||!Array.isArray(meta.profiles))meta={version:2,slot:0,profiles:Array.from({length:8},(_,i)=>freshProfile(i))};
  if(meta.profiles.length<8)while(meta.profiles.length<8)meta.profiles.push(freshProfile(meta.profiles.length));
  meta.slot=Number.isInteger(meta.slot)&&meta.slot>=0&&meta.slot<8?meta.slot:0;for(let i=0;i<8;i++)meta.profiles[i]={...freshProfile(i),...(meta.profiles[i]||{})};
  // 长期进度：跨八份航程共享的等级、成就与统计。
  if(!meta.progress||typeof meta.progress!=='object')meta.progress={};
  const prog=meta.progress;prog.xp=Number.isInteger(prog.xp)&&prog.xp>=0?prog.xp:0;prog.level=Number.isInteger(prog.level)&&prog.level>=1?prog.level:1;prog.achievements=Array.isArray(prog.achievements)?prog.achievements.filter(x=>typeof x==='string'):[];prog.stats=prog.stats&&typeof prog.stats==='object'?prog.stats:{games:0,wins:0,chats:0,explores:0,talks:0};for(const k of ['games','wins','chats','explores','talks'])if(!Number.isInteger(prog.stats[k])||prog.stats[k]<0)prog.stats[k]=0;
  // ===== 成就、收藏与长期等级 =====
  const allFlags=pre=>[...new Set(meta.profiles.flatMap(p=>p.flags).filter(f=>f.startsWith(pre)))];
  const allItems=()=>[...new Set(meta.profiles.flatMap(p=>p.items))];
  const allVisited=()=>[...new Set(meta.profiles.flatMap(p=>p.visited))];
  const ACHIEVEMENTS=[
   {id:'first-game',name:'初次入席',desc:'完整结束任意一场牌局',test:()=>prog.stats.games>=1},
   {id:'first-win',name:'潮头初胜',desc:'第一次在牌局中胜出',test:()=>prog.stats.wins>=1},
   {id:'explorer',name:'拾光旅人',desc:'领取 3 处厅室探索发现',test:()=>prog.stats.explores>=3},
   {id:'social',name:'七席之友',desc:'与全部七位议席都交谈过',test:()=>cast.every(c=>allFlags('talk:').includes('talk:'+c[0]))},
   {id:'collector',name:'收藏家',desc:'累计收藏 5 件纪念品',test:()=>allItems().length>=5},
   {id:'ending',name:'故事未完',desc:'解锁任意一个航程结局',test:()=>meta.profiles.some(p=>p.endings.length>0)},
   {id:'chatter',name:'圆桌发言者',desc:'在公开交流中累计发言 10 次',test:()=>prog.stats.chats>=10},
   {id:'scholar',name:'博采众长',desc:'体验 5 种不同玩法',test:()=>allFlags('game:').length>=5},
   {id:'allmodes',name:'十一席通览',desc:'体验全部 11 种玩法',test:()=>modeList.every(m=>allFlags('game:').includes('game:'+m))},
   {id:'night-clear',name:'鲸歌响起',desc:'通关终极追问三幕',test:()=>allFlags('ultimate:').includes('ultimate:finished')},
   {id:'trial-clear',name:'潮汐试炼者',desc:'完成潮汐试炼三幕连战',test:()=>allFlags('trial:').includes('trial:clear')},
   {id:'world-tour',name:'厅室巡礼',desc:'走遍全部 12 间厅室',test:()=>allVisited().length>=12},
   {id:'full-collection',name:'群声不散',desc:'集齐全部 13 件纪念品',test:()=>allItems().length>=(Content.items?.length||13)},
   {id:'level5',name:'长夜同行',desc:'长期等级达到 Lv.5',test:()=>prog.level>=5}
  ];
  const LEVEL_TIPS=[
   '提示：桌面端悬停、触屏点按带虚线的术语，可以立刻看到白话解释。',
   '提示：每间厅室里都有一处随机探索发现，靠近后按 E 领取增益。',
   '提示：公开交流时 AI 会随机发言或沉默，而且它们会说谎——别全信。',
   '提示：对局顶部随时可以手动保存，也可以从「读取存档」切换八份航程。',
   '提示：输掉一轮后，AI 娘的反馈里往往藏着下一轮的思路。',
   '提示：在开局设置里展开「高级规则」，可以组合互问、牌注与执行方针。',
   '提示：座位的椅子可以坐下休息，再选择「站起」或「直接入座」开局。',
   '提示：完成日常对话、探索与牌局都会累积长期经验，升级只给提示，不改数值。'
  ];
  const levelNeed=lv=>80+(lv-1)*50;
  function grantXp(n,why){
   if(!Number.isFinite(n)||n<=0)return;prog.xp+=Math.round(n);let up=0,tip='';
   while(prog.xp>=levelNeed(prog.level)){prog.xp-=levelNeed(prog.level);prog.level++;up++;tip=LEVEL_TIPS[(prog.level-2)%LEVEL_TIPS.length];prog.lastTip=tip}
   if(up)say(`升级！长期等级 Lv.${prog.level}　${tip}`);else if(why)say(`+${Math.round(n)} 经验 · ${why}`);
   persist();
  }
  function checkAch(){let changed=false;for(const a of ACHIEVEMENTS){if(prog.achievements.includes(a.id))continue;let ok=false;try{ok=!!a.test()}catch{}if(ok){prog.achievements.push(a.id);changed=true;say('解锁成就 · '+a.name);grantXp(15)}}if(changed)persist();return changed}
  for(const p of meta.profiles){if(!Array.isArray(p.seenEvents))p.seenEvents=[];p.seenEvents=p.seenEvents.filter(x=>typeof x==='string');p.boons=p.boons&&typeof p.boons==='object'?p.boons:{};for(const k of ['insight','resolve','tokens'])if(!Number.isInteger(p.boons[k])||p.boons[k]<0||p.boons[k]>99)p.boons[k]=0;for(const k of ['items','flags','endings','visited'])if(!Array.isArray(p[k]))p[k]=[];if(!p.tutorials||typeof p.tutorials!=='object')p.tutorials={};if(!p.relationships||typeof p.relationships!=='object')p.relationships={};if(!p.spots||typeof p.spots!=='object')p.spots={};if(!p.world||!World.SCENES[p.world.scene]||!['x','z','yaw'].every(k=>Number.isFinite(p.world[k])))p.world={scene:'hall',x:0,z:8,yaw:0}}
  // 界面偏好：主题/字号/术语提示/动效，与每位玩家的航程一起保存在本机。
  const uiRaw=readKey('ui')||{};
  const uiState={theme:['bright','warm','night'].includes(uiRaw.theme)?uiRaw.theme:'bright',text:uiRaw.text==='lg'?'lg':'md',tips:uiRaw.tips!==false,motionForce:uiRaw.motion==='off'};
  function persistUi(){store('ui',{theme:uiState.theme,text:uiState.text,tips:uiState.tips,motion:uiState.motionForce?'off':'on'})}
  function applyUi(){
   const b=document.body;if(!b)return;
   b.dataset.theme=uiState.theme;b.classList.toggle('text-lg',uiState.text==='lg');b.classList.toggle('no-motion',uiState.motionForce);
   World?.setLighting?.(uiState.theme);
  }
 if(validGame(saved)&&!readKey('slot.0')&&!readKey('v1.migrated')&&store('slot.0',saved))store('v1.migrated',true);if(readKey('v1.migrated'))store('save',null);
 saved=readKey('slot.'+meta.slot);if(!validGame(saved))saved=null;
 let locationId='hall',sceneKey='',talking=null,tour=null,tourQueue=[],pausedTimer=0,liveNear=null,worldStatus='loading',joystick=null,tut=null;
 const profile=()=>meta.profiles[meta.slot];
 function persist(){profile().updated=Date.now();store('deepsea.v2',meta)}
 function addSet(key,value){if(!value)return;for(const v of Array.isArray(value)?value:[value])if(!profile()[key].includes(v))profile()[key].push(v)}
 function unlock(){for(const e of Content.endings)if(!profile().endings.includes(e.id)&&(e.requires||[]).every(x=>profile().items.includes(x)||profile().flags.includes(x))){profile().endings.push(e.id);say('解锁结局 · '+e.title)}persist()}
 function award(){if(!game?.over||game._storyAwarded)return;game._storyAwarded=true;addSet('flags','game:'+game.id);if(game.id==='night')addSet('flags','ultimate:finished');if(/三幕通关/.test(game.over?.headline||''))addSet('flags','trial:clear');
  const win=game.winner===0||(game.winner==null&&Array.isArray(game.score)&&game.score[0]>game.score[1]);prog.stats.games++;if(win)prog.stats.wins++;grantXp(win?55:35,win?'牌局胜利':'完成牌局');unlock();checkAch()}
 function storeGame(){if(game){award();saved=game;store('slot.'+meta.slot,game)}persist()}
 save=function(){storeGame();if(!persistent)for(const el of document.querySelectorAll('[data-save]'))el.textContent='仅本次运行暂存'};
 const placeName=id=>World?.SCENES[id]?.name||'对议牌';
 function roomCards(){return `<div class="room-grid">${['hall',...modeList].map((id,i)=>`<button class="room-card tone${i%4}" type="button" data-a="@room" data-v="${id}"><span>${id==='hall'?'⌂':symbols[modeList.indexOf(id)]||'✦'}</span><b>${placeName(id)}</b><small>${id==='hall'?'自由走动 · 人物对话':MODES[id].title}</small></button>`).join('')}</div>`}
 home=function(){
  const p=profile(),slotN=meta.slot+1,live=saved&&!saved.over,done=saved&&saved.over;
  const resume=live?btn(`继续游戏 <small>${esc(titleOf(saved))}</small>`,'@resume','','continue primary'):done?btn(`查看结算 <small>${esc(titleOf(saved))} · ${esc(saved.over.headline)}</small>`,'@slotplay',meta.slot,'continue primary'):'';
  return `<div class="landing deepsea-landing"><div class="intro"><div class="eyebrow"><i></i> COUNCILS · 存档 ${slotN} · ${esc(p.name)}</div><h1>对议<span>牌</span></h1><p class="verse">海面沉默以后，<br>还有七种声音愿意等你。</p><div class="launchers">
   ${resume}${btn((live||done?'进入 3D 酒馆':'开始游戏 · 进入 3D 酒馆')+' <span>→</span>','@world','',live||done?'continue':'primary start')}
   ${btn('选择玩法 <span>11</span>','@modes','','start')}${btn('互动教学','@tutorialplay','','quiet')}${btn('图文手册','@manual','','quiet')}${btn('新手指引','@tutorial','world','quiet')}${btn('经典对议 · 快速入座','@setup','classic','quiet')}</div>
   <div class="menu-dock">${btn('<i>▣</i>读取存档<small>八槽位 · 继续/新建/导入导出</small>','@saves','','dock-btn')}${btn('<i>?</i>玩法手册<small>规则书 · 术语速查 · 渐进教学</small>','@help','world','dock-btn')}${btn('<i>⚙</i>游戏设置<small>主题 · 字号 · 术语提示</small>','@settings','','dock-btn')}${btn('<i>✎</i>航海手记<small>等级 · 成就 · 物品 · 结局</small>','@journal','','dock-btn')}</div>
   <div class="home-status"><span>当前：存档 ${slotN} · ${esc(p.name)}</span><span>长期等级 Lv.${prog.level} · 成就 ${prog.achievements.length}/${ACHIEVEMENTS.length}</span><span>${persistent?'自动保存已开启':'仅本页暂存'}</span><span>${p.tutorials['mode:world']?'已看过 3D 走动指引':'建议先看新手指引'}</span></div>
   <p class="hint">可自由走动的深海审议厅 · 原七席纸片人物 · 11 种玩法 · 公开交流文字讨论 · 离线可玩</p></div><div id="hero">${hero()}</div></div>
   <section id="modes"><div class="section-head"><h2>今夜，在哪一间厅里相遇？</h2>${btn('查看场景','@rooms','','small')}</div><div class="mode-grid">${modeList.map((id,i)=>{const m=MODES[id];return `<button type="button" data-a="@setup" data-v="${id}" class="mode-tile tone${i%4}"><span class="tile-head"><i>${symbols[i]||'✦'}</i>${themes[i]}<small>${seatCount(m)}</small></span><b>${m.title} <span>↗</span></b><span>${m.tagline}</span></button>`}).join('')}</div></section><footer><span>对议牌 · 2.1 · 离线独立版</span>${btn('航海手记','@journal','','quiet small')}${btn('图文手册','@manual','','quiet small')}${btn('制作与原作署名','@help','credit','quiet small')}</footer>${persistent?'':'<p class="warn">当前环境不支持本地保存；可用存档导出保留进度。</p>'}`;
 };
 function worldHUD(){return `${header()}<div class="world-caption"><div class="eyebrow">${esc(profile().name)} · ${profile().visited.length} 间厅室</div><h1>${placeName(locationId)}</h1><p>${World?.SCENES[locationId]?.sub||''}</p></div><div class="world-tools">${World?.seated?btn('站起 · 继续走动','@stand','','primary'):''}${btn('选择厅室','@rooms','','small')}${btn('保存进度','@quicksave','','small')}${btn('直接入座','@setup',locationId==='hall'?'classic':locationId,'small')}${btn('航海手记','@journal','','small')}${btn('走动教学','@tutorial','world','small')}${btn('游戏设置','@settings','','small')}</div><div id="interact-hint" class="interact-hint" ${liveNear?'':'hidden'}>${btn('E · '+esc(liveNear?.label||'交互'),'@interact','','primary')}</div><div class="world-controls"><div id="joystick" aria-label="拖动摇杆移动" role="group"><i></i></div><p>W A S D / 方向键移动 · 空白处拖动视角<br>E 交互 · 触屏左侧摇杆，右侧拖动</p></div>${!World?.supported?`<div class="fallback-world panel stack"><h2>牌桌兼容模式</h2><p>当前设备未提供 WebGL，仍可进入全部牌局、人物对话和剧情。</p>${roomCards()}<div class="row">${cast.map(([id,name])=>btn(name,'@talk',id,'small')).join('')}</div></div>`:''}`}
 function syncScene(){const id=game?.id||(screen==='world'?locationId:'hall'),view=game?'table':'walk',key=[id,view,host].join(':');if(sceneKey!==key){World?.enter(id,{view,host:game?adviser(game):host,position:screen==='world'?profile().world:null});sceneKey=key;if(music)Music?.play(World?.SCENES[id]?.track||0)}World?.setBlocked(screen!=='world'||!!panel)}
 let closeTip=()=>{};
 render=function(top=false){
  closeTip();document.body.classList.toggle('in-world',screen==='world');document.body.classList.toggle('at-table',!!game);applyUi();
  if(screen==='world'){root.className='world';root.innerHTML=worldHUD();mountImages(root);bindJoystick()}else{old.render(top);if(game){root.querySelector('.table-top')?.insertAdjacentHTML('beforeend',btn('离桌走动','@leave','','small'));root.querySelector('.companion')?.classList.add('paper-companion');}}
  if(screen==='setup')syncRules();else if(game&&screen==='play')decorateTable();
  syncScene();
 };
 show=function(...args){World?.setBlocked(true);return old.show(...args)};
 closePanel=function(){if(tour)finishTour();tourQueue=[];old.closePanel();World?.setBlocked(screen!=='world');talking=null;tut=null};
 function enterWorld(id,reset=false){if(game)save();game=null;covered=false;old.closePanel();screen='world';const p=profile(),target=World?.SCENES[id]?id:(p.world.scene||'hall');locationId=target;p.spots=p.spots||{};
  if(reset){p.world={scene:target,x:0,z:8,yaw:0};p.spots[target]={x:0,z:8,yaw:0}}
  else if(p.world.scene!==target){const at=p.spots[target];p.world={scene:target,x:Number.isFinite(at?.x)?at.x:0,z:Number.isFinite(at?.z)?at.z:8,yaw:Number.isFinite(at?.yaw)?at.yaw:0}}
  else p.spots[target]={x:p.world.x,z:p.world.z,yaw:p.world.yaw||0};
  addSet('visited',target);persist();sceneKey='';render(true);if(!profile().tutorials['mode:world'])setTimeout(()=>{if(screen==='world'&&!panel)queueTutorials(['mode:world'])},80)}
 function awardExploreEvent(h){
   if(screen!=='world'||!h||typeof h.eventKey!=='string')return false;
   const p=profile(),key=locationId+':'+h.eventKey,reward=h.reward;
   if(p.seenEvents.includes(key)){World?.consumeEvent?.(h.eventKey);say('这一处的发现已经记入本航程。');return false}
   if(!reward||!['insight','resolve','tokens'].includes(reward.kind)||!Number.isInteger(reward.amount)||reward.amount<1||reward.amount>9)return false;
   // Claim before showing UI: repeated E/pointer events can never duplicate a grant.
   p.seenEvents.push(key);p.boons[reward.kind]=Math.min(99,p.boons[reward.kind]+reward.amount);persist();World?.consumeEvent?.(h.eventKey);prog.stats.explores++;grantXp(10,'厅室发现');checkAch();
   const names={insight:'灵感',resolve:'定心',tokens:'筹码'},uses={insight:'下次针锋相对或终极追问开局增加知识，最多补到 6 点，多余储备保留',resolve:'下次针锋相对或终极追问首轮获得临时盾：每消耗 1 点定心，伤害上限从 6 降低 1，最低 1；多余储备保留',tokens:'下次拥有筹码的牌局，为你增加初始筹码'};
   show('explore',h.title||'旅途中的发现',`<div class="explore-event stack"><div class="eyebrow">航程发现 · 已记入存档</div><p>${esc(h.text||'你在厅室的一角，找到了一份留给后来者的小小心意。')}</p><h3>获得 ${names[reward.kind]} +${reward.amount}</h3><p>${uses[reward.kind]}。当前储备 ${p.boons[reward.kind]}；匹配玩法开局时自动使用，仅影响本机第一席。</p><p class="hint">同一航程、同一厅室的这项发现只能领取一次。${persistent?'已保存至本机。':'本环境仅本次运行暂存，请导出航程备份。'}</p>${btn('收下，继续走动','@close','','primary')}</div>`);return true;
  }
  function applyExploreBoons(s){
   const p=profile(),used=[];
    if(s.battle&&Array.isArray(s.power)){const n=Math.min(p.boons.insight,Math.max(0,6-s.power[0]));if(n){s.power[0]+=n;p.boons.insight-=n;used.push('知识 +'+n)}}
    if(s.battle&&Array.isArray(s.shield)){const n=Math.min(p.boons.resolve,5);if(n){s.shield[0]=Math.min(s.shield[0]??6,6-n);p.boons.resolve-=n;used.push('首轮伤害上限 '+s.shield[0])}}
    if(Array.isArray(s.chips)&&Number.isFinite(s.chips[0])){const n=p.boons.tokens;if(n){s.chips[0]+=n;p.boons.tokens=0;used.push('筹码 +'+n)}}
   if(used.length){s.log.push('航程发现生效：'+used.join('、')+'（本机第一席）。');save();render();say('探索增益已用于本局：'+used.join('、'))}
  }
  function interact(h){if(!h)return false;if(h.type==='event')return awardExploreEvent(h);if(h.type==='chair'){if(screen!=='world'||!World?.sit?.(h.id))return false;render();say('已坐下。可选择「站起」恢复走动，或「直接入座」开局。');return true}if(h.type==='character')dialogue(h.id);else if(h.type==='table'){chosen=h.id;route('@setup',h.id)}else if(h.type==='archive')journal();else rooms()}
 function bindJoystick(){const pad=document.getElementById('joystick');if(!pad)return;const handle=e=>{const r=pad.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.35),y=(e.clientY-r.top-r.height/2)/(r.height*.35),len=Math.max(1,Math.hypot(x,y));World?.move(x/len,y/len);pad.firstElementChild.style.transform=`translate(${x/len*30}px,${y/len*30}px)`};pad.addEventListener('pointerdown',e=>{joystick=e.pointerId;pad.setPointerCapture(e.pointerId);handle(e);e.preventDefault()});pad.addEventListener('pointermove',e=>{if(joystick===e.pointerId)handle(e)});const end=()=>{joystick=null;World?.move(0,0);pad.firstElementChild.style.transform='translate(0,0)'};pad.addEventListener('pointerup',end);pad.addEventListener('pointercancel',end)}
 function rooms(){show('rooms','对议牌 · 厅室导览',`<p class="muted">每间厅都可以走动。走近人物谈话，走近中央牌桌入座。</p>${roomCards()}`,'rooms-modal')}
 function dialogue(id,node='intro'){
  const c=Content.characters[id];if(!c)return say('这位议席尚在整理手记。');const n=c.nodes[node]||c.nodes.intro;talking={id,node:c.nodes[node]?node:'intro'};
  const greeting=c.greetings[(profile().relationships[id]||0)%c.greetings.length];
  show('dialogue',c.name,`<div class="dialogue-layout dialogue-stage"><div class="dialogue-portrait" aria-hidden="true"><span class="dialogue-orbit"></span><img data-art="${id}" alt=""></div><div class="dialogue-copy"><div class="eyebrow">此刻，听 ${esc(c.name)} 说</div><small class="gold">${placeName(locationId)} · 相知 ${profile().relationships[id]||0}</small>${talking.node==='intro'?`<p class="dialogue-greeting">${esc(typeof greeting==='string'?greeting:greeting?.text||'')}</p>`:''}<p class="dialogue-text">${esc(n.text)}</p><div class="stack dialogue-choices" role="group" aria-label="回应 ${esc(c.name)}">${n.choices.map((ch,i)=>btn(`<span class="choice-index" aria-hidden="true">${String(i+1).padStart(2,'0')}</span>${esc(ch.label)}`,'@reply',i,i===0?'primary':'')).join('')}</div></div></div>`,'story-modal character-focus');
 }
 function reply(i){if(!talking)return;const {id,node}=talking,c=Content.characters[id],ch=c.nodes[node].choices[+i];if(!ch)return;profile().relationships[id]=Math.min(99,(profile().relationships[id]||0)+1);addSet('flags','talk:'+id);addSet('items',ch.grant);addSet('flags',ch.flag);if(ch.grant){const got=(Array.isArray(ch.grant)?ch.grant:[ch.grant]).map(k=>Content.items.find(x=>x.id===k)?.name||k);say('获得 · '+got.join('、'))}unlock();prog.stats.talks++;grantXp(4,'与 '+c.name+' 交谈');checkAch();if(ch.next&&ch.next!=='close')dialogue(id,ch.next);else closePanel()}
 function journal(){const p=profile(),need=levelNeed(prog.level),pct=Math.min(100,Math.round(prog.xp/need*100));show('journal','航海手记 · '+p.name,`<div class="journal-stats"><span><b>${p.items.length}</b> / ${Content.items.length} 件物品</span><span><b>${p.endings.length}</b> / ${Content.endings.length} 个结局</span><span><b>${p.flags.filter(x=>x.startsWith('game:')).length}</b> / ${modeList.length} 种玩法</span><span><b>${prog.achievements.length}</b> / ${ACHIEVEMENTS.length} 项成就</span></div>
 <section class="progress-card" aria-label="长期进度"><div class="level-badge">Lv.${prog.level}</div><div class="progress-copy"><b>长期等级 · 长夜同行</b><span>经验 ${prog.xp} / ${need}　·　累计完成牌局 ${prog.stats.games}　胜出 ${prog.stats.wins}　交流发言 ${prog.stats.chats}　探索 ${prog.stats.explores}</span><div class="xp-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${need}" aria-valuenow="${prog.xp}"><i style="width:${pct}%"></i></div><small>${prog.lastTip?esc(prog.lastTip):'升级只会给出小提示，不会改变牌局数值。'}</small></div></section>
 <h3>成就墙</h3><div class="ach-grid">${ACHIEVEMENTS.map(a=>{const got=prog.achievements.includes(a.id);return `<div class="ach ${got?'unlocked':''}"><b>${got?'★':'☆'} ${esc(a.name)}</b><small>${esc(a.desc)}</small></div>`}).join('')}</div>
 <h3>随身物品</h3><div class="collection-grid">${Content.items.map(it=>`<div class="collection ${p.items.includes(it.id)?'unlocked':'locked'}"><b>${p.items.includes(it.id)?'✦ '+esc(it.name):'◇ 未知纪念品'}</b><p>${p.items.includes(it.id)?esc(it.description):'与酒馆里的议席交谈，或完成一场牌局。'}</p></div>`).join('')}</div><h3>可以走向的结局</h3><div class="stack">${Content.endings.map(e=>{const yes=p.endings.includes(e.id),met=(e.requires||[]).filter(x=>p.items.includes(x)||p.flags.includes(x)).length;return `<div class="collection ${yes?'unlocked':''}"><b>${esc(e.title)}</b><p>${yes?esc(e.text):'尚未解锁 · '+met+' / '+e.requires.length+' 条线索。'+e.requires.map(k=>Content.items.find(x=>x.id===k)?.name||(k.startsWith('game:')?'完成「'+(MODES[k.slice(5)]?.title||k.slice(5))+'」':k.startsWith('talk:')?'与 '+(Content.characters[k.slice(5)]?.name||k.slice(5))+' 交谈':'继续倾听各席的往事')).join('；')}</p>${yes?btn('回看这个结局','@ending',e.id,'small'):''}</div>`}).join('')}</div>`,'journal-modal')}
 function ending(id){const e=Content.endings.find(x=>x.id===id);if(!e||!profile().endings.includes(id))return;show('ending',e.title,`<div class="ending-page"><div class="eyebrow">已记录的航程结局</div><h2>${esc(e.title)}</h2><p>${esc(e.text)}</p><p class="hint">这一页已夹进航海手记。你仍可以留在酒馆，寻找其他回答。</p>${btn('回到手记','@journal','','primary')}${btn('继续走动','@world','','quiet')}</div>`)}
 manage=function(){storeGame();const cur=meta.slot;show('saves','读取存档 · 八份独立航程',`<p>每份航程分别保存牌局进度、场景位置、对话、物品、结局、教学进度与规则配置；退出牌桌再回来，会站在原来走过的位置。</p><div class="save-summary"><span>当前槽位：存档 ${cur+1}</span><span>${persistent?'本机自动保存可用':'仅本页暂存，请导出备份'}</span><span>${meta.profiles.filter((p,i)=>validGame(readKey('slot.'+i))).length} / 8 槽位有牌局</span></div><div class="save-grid">${meta.profiles.map((p,i)=>{const g=readKey('slot.'+i),ok=validGame(g),on=i===meta.slot;return `<div class="collection ${on?'unlocked current':''}"><div class="slot-head"><span class="slot-tag${on?'':' other'}">${on?'当前 · ':''}存档 ${i+1}</span><span>${ok?(g.over?'已结算':'进行中'):'空闲'}</span></div><h3>${esc(p.name)}</h3><p class="slot-progress">${ok?esc(titleOf(g))+(g.over?' · '+esc(g.over.headline):''):'尚未入座，可新建一局。'}<br><span class="slot-meta">物品 ${p.items.length} · 结局 ${p.endings.length} · 最近保存：${p.updated?new Date(p.updated).toLocaleString():'尚无记录'}</span></p><div class="slot-actions">${ok?btn(g.over?'读取结算':'继续此存档','@slotplay',i,'primary'):btn('新建对局','@slotnew',i,'primary')}${on?'':btn('切换为当前','@slot',i)}${btn('重命名','@slotname',i)}${btn('清空','@slotclear',i,'quiet')}</div></div>`}).join('')}</div><div class="row">${btn('导出全部航程','@export','','small')}${btn('导入航程备份','@import','','small')}<input hidden type="file" accept="application/json,.json" id="save-import"></div><p class="hint">存档包含未公开的牌与手记，请勿把设备交给不信任的人。导出文件可备份和换设备；关闭页面或切到后台前会自动保存。</p>`,'saves-modal')};
 function switchSlot(i){if(!Number.isInteger(i)||i<0||i>7)return;if(game)save();meta.slot=i;saved=readKey('slot.'+i);if(!validGame(saved))saved=null;game=null;covered=false;persist();old.closePanel();screen='home';sceneKey='';render(true);say('切换至 '+profile().name)}
 function playSlot(i){if(!Number.isInteger(i)||i<0||i>7)return;if(game)save();meta.slot=i;saved=readKey('slot.'+i);if(!validGame(saved)){saved=null;persist();manage();return say('这份存档尚未入座')}old.closePanel();game=saved;locationId=game.id;covered=false;screen='play';sceneKey='';persist();step(-2,true)}
 function newInSlot(i){if(!Number.isInteger(i)||i<0||i>7)return;if(game)save();meta.slot=i;saved=readKey('slot.'+i);if(!validGame(saved))saved=null;game=null;covered=false;persist();old.closePanel();screen='home';locationId='hall';render(true);say('已切换到存档 '+(i+1)+'，请选择玩法开局')}
 function exportSaves(){save();const payload={type:'deepsea-councils-save',version:2,meta,slots:meta.profiles.map((_,i)=>readKey('slot.'+i))};downloadText('对议牌-航程备份.json',JSON.stringify(payload,null,2),'application/json')}
 async function importSaves(file){if(!file)return;try{if(file.size>8*1024*1024)throw Error('文件超过 8 MB');const data=JSON.parse(await file.text());if(data.type!=='deepsea-councils-save'||data.version!==2||!Array.isArray(data.meta?.profiles)||data.meta.profiles.length!==8||!Array.isArray(data.slots)||data.slots.length!==8)throw Error('不是本游戏的航程备份');if(!Number.isInteger(data.meta.slot)||data.meta.slot<0||data.meta.slot>7)throw Error('航程编号无效');for(const g of data.slots)if(g!==null&&!validGame(g))throw Error('牌局数据不完整');for(const p of data.meta.profiles){if(typeof p.name!=='string'||p.name.length>80||!['items','flags','endings','visited'].every(k=>Array.isArray(p[k])&&p[k].every(v=>typeof v==='string'))||!p.world||!World.SCENES[p.world.scene]||!['x','z','yaw'].every(k=>typeof p.world[k]==='number'&&Number.isFinite(p.world[k]))||!p.tutorials||typeof p.tutorials!=='object'||!Object.values(p.tutorials).every(v=>typeof v==='boolean')||!p.relationships||typeof p.relationships!=='object'||!Object.values(p.relationships).every(v=>Number.isInteger(v)&&v>=0&&v<=99))throw Error('航程数据不完整')}for(const p of data.meta.profiles){if(p.seenEvents!==undefined&&(!Array.isArray(p.seenEvents)||!p.seenEvents.every(x=>typeof x==='string'&&x.length<=160)))throw Error('探索记录无效');if(p.boons!==undefined&&(!p.boons||typeof p.boons!=='object'||Array.isArray(p.boons)||!Object.entries(p.boons).every(([k,n])=>['insight','resolve','tokens'].includes(k)&&Number.isInteger(n)&&n>=0&&n<=99)))throw Error('探索奖励无效');p.seenEvents=p.seenEvents||[];p.boons={insight:0,resolve:0,tokens:0,...p.boons}}window.__pendingSaveImport=data;show('import-confirm','导入会替换八份航程',`<p>已检查备份格式。可先导出当前航程作为备份。</p><div class="row">${btn('先导出当前航程','@export')}${btn('导入这份备份','@importconfirm','','primary')}</div>`)}catch(e){say('导入失败：'+e.message)}}
 function chapterData(key){if(key.startsWith('mode:'))return Guide.modes[key.slice(5)];return Guide.specials[key]}
 function stopTutorialClock(){if(game?._tutorialRemainingMs){pausedTimer=game._tutorialRemainingMs}else if(game?.until&&!pausedTimer){pausedTimer=Math.max(1000,game.until-Date.now());game._tutorialRemainingMs=pausedTimer;game.until=0;save()}}
 function restoreTutorialClock(){const remaining=pausedTimer||game?._tutorialRemainingMs;if(game&&remaining){game.until=Date.now()+remaining;delete game._tutorialRemainingMs;pausedTimer=0;save()}}
 function queueTutorials(keys,force=false){for(const key of keys)if(chapterData(key)&&(force||!profile().tutorials[key])&&!tourQueue.includes(key)&&tour?.key!==key)tourQueue.push(key);if(!tour&&tourQueue.length)beginTour(tourQueue.shift())}
 function beginTour(key){tour={key,index:0};stopTutorialClock();tourView()}
 function tourView(){const d=chapterData(tour.key),s=d.steps[tour.index];show('tutorial',d.title+' · 上手指引',`<div class="tutorial-page"><div class="tutorial-progress"><i style="width:${(tour.index+1)/d.steps.length*100}%"></i></div><small>第 ${tour.index+1} / ${d.steps.length} 步</small><h2>${esc(s.title)}</h2><p>${esc(s.text)}</p><div class="row">${tour.index?btn('上一步','@tourback','','quiet'):''}${btn(tour.index===d.steps.length-1?'明白了，开始':'下一步','@tournext','','primary')}${btn('跳过本项','@tourskip','','quiet small')}</div><small class="muted">初次使用会自动打开；规则书里可以随时重看。</small></div>`,'tutorial-modal')}
 function finishTour(){if(!tour)return;profile().tutorials[tour.key]=true;tour=null;persist();restoreTutorialClock()}
 function nextTour(skip=false){if(!tour)return;const d=chapterData(tour.key);if(!skip&&tour.index<d.steps.length-1){tour.index++;tourView()}else{finishTour();old.closePanel();if(tourQueue.length)beginTour(tourQueue.shift());else{World?.setBlocked(screen!=='world');render()}}}
 // ===== 交互式教学模式：在弹层里真正选牌、扣牌、看裁定，并完成一次小测 =====
 const TUT_HAND=[8,26,35],TUT_FOE=[45],TUT_LABELS={8:'♥9',26:'♠A',35:'♠10',45:'♠7'};
 function tutView(){
  if(!tut)return;const st=tut.step;let body='';
  if(st===0){body=`<div class="tut-hero"><div class="eyebrow">互动教学 · 第 1 / 5 步</div><h2>先认识你手里的牌</h2><p>对议牌每轮从手牌里暗置 <b>1–2 张</b>。红桃♥、方块♦和大王算红组；黑桃♠、梅花♣和小王算黑组。A=1，J/Q/K=11/12/13，王=0。</p><div class="hand">${TUT_HAND.map(c=>pc(c,'','',false)).join('')}</div><p class="hint">示例手牌：♥9、♠A、♠10。注意：你出什么颜色都可以，不是只能出自己阵营的颜色。</p><div class="row">${btn('下一步：选牌','@tutnext','','primary')}</div></div>`}
  else if(st===1){body=`<div class="tut-hero"><div class="eyebrow">互动教学 · 第 2 / 5 步</div><h2>亲手选 1–2 张牌</h2><p>试着选中 <b>♥9</b> 和 <b>♠A</b>，再点「扣牌」。点已选中的牌可以取消。</p><div class="hand">${TUT_HAND.map(c=>pc(c,'@tutpick',c,tut.sel.includes(c))).join('')}</div><p>已选：${tut.sel.length?tut.sel.map(c=>TUT_LABELS[c]).join('、'):'还没有选牌'}</p><div class="row">${btn('清空重选','@tutclear','','small',!tut.sel.length)}${btn('扣牌 · 亮牌','@tutplay','','primary',tut.sel.length!==2)}</div></div>`}
  else if(st===2){const j=judge([...tut.sel,...TUT_FOE]);body=`<div class="tut-hero"><div class="eyebrow">互动教学 · 第 3 / 5 步</div><h2>一起亮牌，按颜色算均点</h2><div class="row tut-table"><div><small>你出</small>${cards(tut.sel)}</div><span class="muted">＋</span><div><small>对席出</small>${cards(TUT_FOE)}</div></div>${judged(j)}<p>红组只有 ♥9，均点 <b>9</b>；黑组是 ♠A(1) 与 ♠7(7)，(1+7)÷2 = <b>4</b>。所以<b>红方胜</b>。你出的 ♠A 虽然计入黑组，却拉低了对面的黑均点——这就是“用对面的颜色打低对手”。</p><div class="row">${btn('下一步：小测','@tutnext','','primary')}</div></div>`}
  else if(st===3){body=`<div class="tut-hero"><div class="eyebrow">互动教学 · 第 4 / 5 步</div><h2>小测：王与翻转</h2><p>如果这一轮双方亮出的牌里，<b>王（大王或小王）一共有奇数张</b>，裁定会怎样变化？</p><div class="row">${btn('红黑胜负翻转','@tutquiz','flip','primary')}${btn('王最多的颜色直接获胜','@tutquiz','most')}${btn('本局作废，重新发牌','@tutquiz','reset')}</div><p class="hint">提示：王都按 0 点计算，大王算红、小王算黑。平局时不会翻转。</p></div>`}
  else{body=`<div class="tut-hero"><div class="eyebrow">互动教学 · 第 5 / 5 步 · 完成</div><h2>你已经会打一轮了</h2><p>记住这条顺序：<b>选牌 → 扣牌 → 亮牌 → 分色求均点 → 判胜负</b>。在针锋相对与终极追问里，赢家还能把均点变成语言伤害、恢复信念或下轮护盾。</p><div class="tut-badge">✦ 互动教学完成 · +20 经验</div><div class="row">${btn('去实战一局','@setup','classic','primary')}${btn('返回大厅','@close','','quiet')}</div></div>`}
  show('tutorial-play','互动教学',`<div class="tut-page"><div class="tutorial-progress"><i style="width:${(st+1)/5*100}%"></i></div>${body}</div>`,'tutorial-modal tutorial-play-modal');
 }
 function tutPick(c){if(!tut||tut.step!==1)return;const i=tut.sel.indexOf(c);if(i>=0)tut.sel.splice(i,1);else if(tut.sel.length<2)tut.sel.push(c);else say('最多选 2 张，先取消一张吧');tutView()}
 function tutNext(){if(!tut)return;if(tut.step===1&&tut.sel.length!==2)return say('请先选 2 张牌');if(tut.step>=4)return;tut.step++;if(tut.step===4&&!profile().tutorials['interactive']){profile().tutorials['interactive']=true;persist();grantXp(20,'完成互动教学');checkAch()}tutView()}
 function tutQuiz(v){if(!tut)return;if(v==='flip'){say('答对了！奇数张王会把红黑胜负翻转。');tut.step=4;tutView()}else say('再想想：王只有 0 点，不会让某种颜色直接获胜，也不会作废。')}
 function interactiveTutorial(){tut={step:0,sel:[]};tutView()}
 // ===== 图文并茂的教学手册：优先使用真实游戏截图，红圈标出要说明的位置 =====
 function manualShot(key,title,caption,rings,fallback){
  const shots=window.DEEPSEA_SHOTS||{},src=shots[key];
  const marks=rings.map(([x,y,w,h,label],i)=>`<span class="shot-ring" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"><i>${i+1}</i><em${x+w/2>55?' class="right"':''}>${esc(label)}</em></span>`).join('');
  return `<figure class="manual-figure">${src?`<div class="shot-wrap"><img src="${src}" alt="${esc(title)} 游戏实际截图">${marks}</div>`:fallback}<figcaption><b>${esc(title)}</b>${caption}</figcaption></figure>`;
 }
 function manualSvg(kind){
  const base=`<svg viewBox="0 0 640 360" role="img" aria-label="界面示意图" class="manual-fallback"><rect width="640" height="360" fill="#101a2e"/><rect x="0" y="0" width="640" height="42" fill="#0b1324"/><rect x="20" y="14" width="88" height="14" rx="7" fill="#f3d59d"/><rect x="470" y="12" width="50" height="18" rx="6" fill="#2a405c"/><rect x="528" y="12" width="50" height="18" rx="6" fill="#2a405c"/><rect x="586" y="12" width="36" height="18" rx="6" fill="#2a405c"/>`;
  const tails={home:`<rect x="24" y="70" width="230" height="42" rx="10" fill="#f3d59d"/><rect x="24" y="122" width="230" height="32" rx="8" fill="#2d5060"/><rect x="24" y="162" width="112" height="30" rx="8" fill="#274058"/><rect x="142" y="162" width="112" height="30" rx="8" fill="#274058"/><rect x="24" y="204" width="230" height="34" rx="8" fill="#172a40"/><rect x="360" y="70" width="250" height="210" rx="16" fill="#1a2c44"/><circle cx="485" cy="150" r="56" fill="#2f4d64"/><path d="M440 250 Q485 190 530 250 Z" fill="#3b6c7a"/>`,world:`<rect x="0" y="42" width="640" height="318" fill="#213c4b"/><rect x="20" y="70" width="180" height="28" rx="8" fill="#0e2434"/><rect x="520" y="70" width="100" height="22" rx="6" fill="#173044"/><rect x="520" y="98" width="100" height="22" rx="6" fill="#173044"/><rect x="520" y="126" width="100" height="22" rx="6" fill="#173044"/><circle cx="92" cy="300" r="48" fill="#122a38" stroke="#d6e1de"/><circle cx="92" cy="300" r="20" fill="#9db9b5"/><rect x="230" y="282" width="180" height="34" rx="17" fill="#f3d59d"/><rect x="520" y="322" width="104" height="26" rx="8" fill="#173044"/>`,table:`<rect x="0" y="42" width="640" height="318" fill="#16243b"/><rect x="20" y="56" width="600" height="34" rx="9" fill="#1d334b"/><rect x="30" y="66" width="60" height="14" rx="5" fill="#f3d59d"/><rect x="520" y="64" width="42" height="18" rx="5" fill="#2c5664"/><rect x="566" y="64" width="42" height="18" rx="5" fill="#2c5664"/><rect x="20" y="104" width="150" height="230" rx="12" fill="#1c3048"/><circle cx="95" cy="180" r="46" fill="#33556b"/><rect x="190" y="104" width="430" height="230" rx="12" fill="#13253a"/><rect x="210" y="120" width="190" height="42" rx="8" fill="#203a56"/><rect x="410" y="120" width="190" height="42" rx="8" fill="#203a56"/><g>${[0,1,2,3].map(i=>`<rect x="${250+i*46}" y="214" width="38" height="56" rx="5" fill="#f1e8d6"/><text x="${269+i*46}" y="248" font-size="14" text-anchor="middle" fill="#b23555">${['♥9','♠A','♠10','♦K'][i]}</text>`).join('')}</g><rect x="398" y="292" width="150" height="30" rx="8" fill="#f3d59d"/>`,chat:`<rect x="0" y="42" width="640" height="318" fill="#16243b"/><rect x="170" y="70" width="300" height="250" rx="14" fill="#0f1e31" stroke="#f3d59d"/><rect x="190" y="90" width="180" height="34" rx="10" fill="#264563"/><rect x="300" y="136" width="150" height="34" rx="10" fill="#3d5f4e"/><rect x="190" y="182" width="200" height="34" rx="10" fill="#264563"/><rect x="190" y="240" width="180" height="30" rx="8" fill="#1a2f48"/><rect x="378" y="240" width="72" height="30" rx="8" fill="#f3d59d"/><rect x="190" y="280" width="120" height="26" rx="8" fill="#4a2b44"/>`,saves:`<rect x="0" y="42" width="640" height="318" fill="#14243a"/><g>${Array.from({length:8},(_,i)=>`<rect x="${34+(i%4)*148}" y="${74+Math.floor(i/4)*116}" width="132" height="98" rx="10" fill="${i===0?'#25465a':'#1b3048'}" stroke="${i===0?'#f3d59d':'#3a5670'}"/><rect x="${46+(i%4)*148}" y="${88+Math.floor(i/4)*116}" width="54" height="16" rx="8" fill="#f3d59d"/><rect x="${46+(i%4)*148}" y="${116+Math.floor(i/4)*116}" width="96" height="10" rx="4" fill="#8fa6bd"/><rect x="${46+(i%4)*148}" y="${136+Math.floor(i/4)*116}" width="58" height="20" rx="6" fill="#2b5064"/>`).join('')}</g>`,dialogue:`<rect x="0" y="42" width="640" height="318" fill="#122236"/><rect x="20" y="64" width="210" height="270" rx="12" fill="#1d3a4d"/><circle cx="125" cy="170" r="66" fill="#3d6878"/><path d="M70 290 Q125 200 180 290 Z" fill="#5a8a8e"/><rect x="250" y="80" width="360" height="24" rx="6" fill="#f3d59d"/><rect x="250" y="120" width="340" height="52" rx="8" fill="#1d3149"/><rect x="250" y="188" width="340" height="36" rx="8" fill="#233e58"/><rect x="250" y="234" width="340" height="36" rx="8" fill="#233e58"/><rect x="250" y="280" width="340" height="36" rx="8" fill="#233e58"/>`};
  return base+(tails[kind]||tails.home)+`</svg>`;
 }
  function manual(){
   const shot=(k,t,c,r)=>manualShot(k,t,c,r,manualSvg(k));
   const ruleIndex=[...Object.entries(Guide.modes).map(([k,v])=>['mode:'+k,v.title]),...Object.entries(Guide.specials).map(([k,v])=>[k,'规则 · '+v.title])];
   const indexHtml=`<section class="rule-index"><h2>⑧ 规则图解目录</h2><p>打开对应章节，查看真实对局截图、红圈编号与逐条说明。</p><div class="rule-index-grid">${ruleIndex.map(([key,label],i)=>btn(`${String(i+1).padStart(2,'0')} · ${esc(label)}`,'@help',key,'small')).join('')}</div></section>`;
   const body=`<div class="manual-book">
  <nav class="manual-toc" aria-label="手册目录"><a href="#m-start">① 入场与主界面</a><a href="#m-world">② 3D 酒馆</a><a href="#m-table">③ 牌桌基础</a><a href="#m-chat">④ 公开交流</a><a href="#m-save">⑤ 八份存档与等级</a><a href="#m-talk">⑥ 人物对话</a><a href="#m-journal">⑦ 航海手记</a></nav>
  <p class="muted">本手册的截图来自当前版本的实际运行画面，红圈与编号标出说明位置；也可以随时关闭手册回到游戏。首次游玩建议先走一遍「互动教学」。</p>
  <section id="m-start"><h2>① 入场与主界面</h2>${shot('home','主界面','红圈 1 是开始 / 继续游戏；2 是选择玩法（共 11 种）；3 是互动教学与图文手册；4 是读取存档、玩法手册、游戏设置与航海手记（长期等级 / 成就）。',[[6.9,46.6,26.7,6.6,'开始 / 继续游戏'],[6.9,54.9,26.7,6.2,'选择玩法'],[9.6,63.3,21.4,4.4,'互动教学 / 图文手册'],[6.2,75.4,28.4,11.6,'存档 · 手册 · 设置 · 手记']])}<p>首次打开会播放一段可点击跳过的入场动画；开启「减少动效」或系统 prefers-reduced-motion 时会自动缩短。</p></section>
  <section id="m-world"><h2>② 3D 酒馆探索</h2>${shot('world','3D 酒馆','红圈 1 是左下摇杆 / 移动提示（桌面 WASD、Shift 加速）；2 是靠近人物或物品后出现的 E 交互按钮；3 是右侧厅室、保存与教学工具；4 是右下地图。',[[1.2,84.8,24.5,13.8,'移动 / 摇杆提示'],[42,77.2,16,7.4,'E 交互按钮'],[90.5,11.8,8.6,28.8,'厅室 / 保存 / 教学'],[91.5,92.4,7.6,5.4,'地图 M']])}<p>大厅四周已补全墙体、地板与天花，左右侧厅和北侧房间都有独立内景；窗外是白天的白色天光。沿中央过道可绕桌一周，侧门与南门都留有通道，不会卡脚。每间厅室随机出现探索发现，按 E 领取灵感、定心或筹码。</p></section>
  <section id="m-table"><h2>③ 牌桌基础</h2>${shot('table','经典对议牌桌','红圈 1 是顶部「保存」，可随时手动存档；2 是手牌，点选 1–2 张；3 是扣牌按钮；4 是左侧 AI 娘与每轮胜负反馈气泡。',[[75.5,8.2,7.2,6.6,'顶部「保存」'],[49.3,53.6,27.8,17.6,'手牌 · 选 1–2 张'],[57.3,71.3,13.2,8.2,'扣牌 / 确认'],[0.8,66.4,19.6,31.2,'AI 娘 · 每轮反馈']])}<p>出牌后双方亮牌：红桃♦、方块♥ 与大王算红组，黑桃♠、梅花♣ 与小王算黑组，各色点数相加除以张数并向上取整，均点高者得议点。奇数张王会翻转胜负；平局不翻。</p></section>
  <section id="m-chat"><h2>④ 公开交流</h2>${shot('chat','公开交流聊天室','红圈 1 是聊天记录，所有玩家与 AI 的发言按顺序展示；2 是输入框与发送；3 是快捷发言；4 是保持沉默或结束交流。AI 每轮随机说 0–2 句，而且可能说谎。',[[28.6,33.3,68.5,38.6,'聊天记录 · 可能说谎或沉默'],[28.8,73.2,67.4,6.2,'输入 / 发送'],[28.8,81.3,38,5.2,'快捷发言'],[47.6,88.3,31.5,5.6,'保持沉默 / 结束交流']])}<p>在竞猜类玩法里，公开交流不再只是占位文字。AI 会结合本轮真实牌局、自己的预测与「互问 / 针对方针」思路发言，可能如实、可能误导，也可能沉默；玩家可用输入框自由发言或说谎，也可以选择沉默。</p></section>
  <section id="m-save"><h2>⑤ 八份存档与长期等级</h2>${shot('saves','读取存档','红圈 1 是当前槽位与槽位统计；2 是继续 / 重命名 / 清空；3 是存档 5–8，共八份独立航程；4 是导出与导入全部航程。长期等级与成就请在主界面「航海手记」查看。',[[13.2,19.8,18,3.8,'当前槽位与槽位统计'],[14.4,44.4,13.8,5,'继续 / 重命名 / 清空'],[13,54.5,74.2,26.4,'存档 5–8 · 八份独立航程'],[42.3,83.1,16.8,4.6,'导出 / 导入全部航程']])}<p>对局内顶部随时可以点「保存」写入当前槽位；每次有效行动也会自动保存。完成牌局、对话、探索与公开交流都会获得长期经验，升级只解锁小提示与成就，不改变牌局数值。</p></section>
  <section id="m-talk"><h2>⑥ 人物对话</h2>${shot('dialogue','人物对话','红圈 1 是当前议席的大立绘；2 是角色标题与对话文本；3 是编号回应选项，选择会推进剧情并可能获得纪念品。',[[16,23.6,28.4,53,'人物立绘'],[46.5,26.4,36,32.5,'角色标题与对话文本'],[46.5,60.4,35.6,19.4,'编号回应选项']])}<p>与七位议席交谈会解锁纪念品、结局与成就；每次交谈也会增加长期经验。</p></section>
   <section id="m-journal"><h2>⑦ 航海手记与长期等级</h2>${shot('journal','航海手记','红圈 1 是收藏统计（物品、结局、玩法与成就）；2 是长期等级与经验条；3 是成就墙，共 14 项。',[[26.4,15.6,32.3,3.3,'收藏统计'],[26.5,23.1,47,14.5,'长期等级 · 经验条'],[26.5,38,47,46.5,'成就墙 · 14 项']])}<p>完成牌局、赢得对局、与七席交谈、探索厅室、在公开交流中发言以及收集物品与结局都会累积经验。升级只会给出小提示与成就，不会改变牌局数值；长期进度与收藏会随当前槽位的航程一起保存。</p></section>
   ${indexHtml}
  <div class="row">${btn('开始互动教学','@tutorialplay','','primary')}${btn('打开规则书','@help','world','')}${btn('返回','@close','','quiet')}</div></div>`;
  show('manual','图文教学手册',body,'manual manual-illustrated');
 }
 function currentTutorialKeys(){if(!game)return [];const opt=game.cfg.opt||{},keys=['mode:'+game.id];if(['night','classic','duel'].includes(game.id)){keys.push('base:'+(opt.base||'plain'));for(const k of ['return','ask','show','link','again','invert','color','browse','gift','bet','invest'])if(opt[k])keys.push('extra:'+k)}if(/^[0-8]$/.test(opt.policy))keys.push('policy:'+opt.policy);const pk=game.policy?.k??game.policy?.id;if(Number.isInteger(pk))keys.push('policy:'+pk);return keys}
  function chapterList(){return [...Object.entries(Guide.modes).map(([k,v])=>[k,v.title]),...Object.entries(Guide.specials).map(([k,v])=>[k,'规则 · '+v.title]),['glossary','术语速查'],['notes','原始规则原稿'],['changes','补充约定'],['credit','原作与署名']]}
  function ruleFigures(key){
   const shots=Guide.shots?.[key]||[];
   if(!shots.length)return '<p class="shot-empty">本章的实机截图暂不可用。</p>';
    return `<div class="shot-gallery rule-shots">${shots.map(s=>{const name=String(s.file||'').replace(/\.[^.]+$/,'');const src=(window.DEEPSEA_SHOTS||{})[name];return `<figure class="manual-figure">${src?`<div class="shot-wrap"><img src="${src}" alt="${esc(s.title||'规则实机截图')}"></div>`:`<div class="shot-missing">截图未能加载：${esc(s.file||'未命名')}</div>`}<figcaption><b>${esc(s.title||'规则图解')}</b><span>${esc(s.caption||'')}</span>${s.notes?.length?`<ol class="shot-notes">${s.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ol>`:''}</figcaption></figure>`}).join('')}</div>`;
  }
 function glossaryBody(){return `<div class="glossary-grid">${GLOSSARY.map(k=>`<div class="glossary-item"><b>${esc(TERMS[k][0])}</b><p>${esc(TERMS[k][1])}</p></div>`).join('')}</div><p class="hint">桌面端可悬停带下划线的术语，触屏可点按查看。也可在「游戏设置」里开关术语提示。</p>`}
 help=function(id='world'){
  if(['notes','changes','credit'].includes(id)){old.help(id);return}
  if(id==='glossary'){show('help','酒馆规则书',`<label class="lookup">章节<select id="chapter">${options(chapterList(),'glossary')}</select></label><article><h2>术语速查</h2><p>界面中带虚线下划线的词都可以点按或悬停查看解释。这里集中列出当前玩法会用到的词。</p>${glossaryBody()}<p>${btn('重新看渐进提示','@hintreset','','small')}</p></article>`,'manual');return}
   const key=Guide.specials[id]?id:id.startsWith('mode:')&&Guide.modes[id.slice(5)]?id:'mode:'+(Guide.modes[id]?id:'world'),d=chapterData(key),chapterId=key.startsWith('mode:')?key.slice(5):key;if(!d)return old.help(id);
   show('help','酒馆规则书',`<label class="lookup">章节<select id="chapter">${options(chapterList(),chapterId)}</select></label><article><h2>${esc(d.title)}</h2><p>${esc(d.intro)}</p>${ruleFigures(key)}${btn('重新看分步教学','@tutorial',key,'small primary')}<h3>按顺序玩</h3><ol>${d.steps.map(s=>`<li><b>${esc(s.title)}</b><p>${esc(s.text)}</p></li>`).join('')}</ol><h3>详细规则与边界</h3>${d.rules.map(t=>`<p>${esc(t)}</p>`).join('')}${d.example?'<h3>完整例子</h3><p>'+esc(d.example)+'</p>':''}<p>${btn('术语速查','@glossary','','small')}${btn('重置渐进提示','@hintreset','','small quiet')}</p></article>`,'manual')
 };
 // 与开局设置联动：只显示当前规则真正需要的数值，并实时更新说明。
 function syncRules(){
  const f=document.getElementById('config');if(!f||!f.elements)return;
  const el=n=>f.elements[n];
  if(el('base')){const d=document.getElementById('base-desc');if(d){const o=el('base').selectedOptions?.[0];d.textContent=o?.dataset?.desc||''}}
  if(el('policy')){const d=document.getElementById('policy-desc');if(d){const o=el('policy').selectedOptions?.[0];d.textContent=o?.dataset?.desc||''}}
  if(el('return')){const on=!!el('return').checked;for(const x of f.querySelectorAll('[data-cond="return"]')){x.hidden=!on;for(const control of x.querySelectorAll('input,select,textarea'))control.disabled=!on}}
  if(el('invert')){const on=!!el('invert').checked;for(const x of f.querySelectorAll('[data-cond="invert"]')){x.hidden=!on;for(const control of x.querySelectorAll('input,select,textarea'))control.disabled=!on}}
  const sum=document.getElementById('extra-summary');if(sum){const on=[...f.querySelectorAll('.choices input[type=checkbox]:checked')].map(x=>x.closest('label')?.querySelector('b')?.textContent||x.name);const tr=el('trial')?.checked?'潮汐试炼':'';const all=[...on,...(tr?[tr]:[])];sum.textContent=all.length?'已启用 '+all.length+' 项：'+all.join('、'):'当前未启用'}
  diffDesc();
 }
 function applyPreset(kind){
  const f=document.getElementById('config');if(!f)return;const set=(n,v)=>{const x=f.elements[n];if(!x)return;if(x.type==='checkbox')x.checked=!!v;else x.value=String(v)};
  if(kind==='pure'){set('base','plain');set('policy','');for(const x of f.querySelectorAll('.choices input[type=checkbox]'))x.checked=false;set('trial',false);say('已套用「纯净入门」：只按基础牌规与王翻转练习')}
  else if(kind==='classic'){set('base','plain');set('policy','');for(const x of f.querySelectorAll('.choices input[type=checkbox]'))x.checked=x.name==='return';set('target',12);set('trial',false);say('已套用「经典对议」：纯净牌规 + 回归目标 12')}
  else if(kind==='rich'){set('base','plain');set('policy','random');for(const x of f.querySelectorAll('.choices input[type=checkbox]'))x.checked=['return','ask','bet','invest'].includes(x.name);set('target',20);say('已套用「热闹夜谈」：每轮随机方针 + 回归/互问/牌注/投资')}
  syncRules();
 }
 function settingsPanel(){
  const themes=[['bright','晨汐 · 明亮'],['warm','暖灯 · 黄昏'],['night','夜色 · 深海']];
  show('settings','游戏设置',`<div class="settings-grid">
   <div class="setting-card"><h3>画面主题</h3><p>默认使用更明亮的「晨汐」照明；也可切回暖灯或夜色，不影响牌局规则。</p><div class="seg">${themes.map(([k,n])=>btn(n,'@settheme',k,uiState.theme===k?'on':'')).join('')}</div></div>
   <div class="setting-card"><h3>文字大小</h3><p>放大界面与规则文字，适合小屏或长辈阅读。</p><div class="seg">${btn('标准','@settext','md',uiState.text==='md'?'on':'')}${btn('大号','@settext','lg',uiState.text==='lg'?'on':'')}</div></div>
   <div class="setting-card"><h3>术语提示</h3><p>带虚线的词（信念、议点、均点等）桌面悬停或触屏点按即可看白话解释。</p><div class="seg">${btn('开启','@settip','on',uiState.tips!==false?'on':'')}${btn('关闭','@settip','off',uiState.tips===false?'on':'')}${btn('术语速查表','@glossary','')}</div></div>
   <div class="setting-card"><h3>动效</h3><p>关闭后减少浮字与过渡动画，适合容易眩晕的玩家。</p><div class="seg">${btn('保留动效','@setmotion','on',!uiState.motionForce?'on':'')}${btn('减少动效','@setmotion','off',uiState.motionForce?'on':'')}</div></div>
   <div class="setting-card"><h3>声音</h3><p>音效与留声机配乐可在此或顶部栏随时开关。</p><div class="seg">${audioButtons()}</div></div>
   <div class="setting-card"><h3>数据与存档</h3><p>八份独立航程保存在本机浏览器；可在读取存档中导出或导入 JSON 备份。</p><div class="seg">${btn('读取存档','@saves','','primary')}${btn('玩法手册','@help','world','')}</div></div>
   </div>`,'settings-modal');
 }
 // 首次遇到机制时的上下文提示；只给最相关的一条，可关闭、可从规则书重置。
 const CTX_HINTS=[
  {key:'commit',match:g=>['night','classic','duel'].includes(g.id)&&g.phase==='commit'&&!g.over,title:'红黑怎么比？',text:'红桃、方块和大王算红；黑桃、梅花和小王算黑。双方出的牌合在一起，各色分别“点数相加 ÷ 张数”再向上取整，均点高的一方得议点；全场王为奇数张时会翻转胜负。'},
  {key:'battle',match:g=>['night','duel'].includes(g.id)&&g.phase==='battle'&&!g.over,title:'信念就是你的血量',text:'你赢下这一手后，用均点值选择：造成语言伤害、恢复自己的信念，或为下一轮设临时盾。任何一方信念归零，这一局（或这一幕）立刻结束。'},
  {key:'bet',match:g=>g.phase==='bet'&&!g.over,title:'牌注是暗置加码',text:'除扣牌外再暗置 0–2 张手牌。胜者按双方牌注总张数多得议点；平局不加分，牌注随后弃掉。'},
  {key:'token',match:g=>['guess','solo'].includes(g.id)&&!g.over,title:'筹码与竞猜',text:'筹码是局内积分。先标出要买的信息或交流，再猜本轮胜色与均点；竞猜不会触发翻王。'},
  {key:'blind',match:g=>g.id==='banquet'&&g.phase==='blind'&&!g.over,title:'盲扣：看得到对席，看不到自己',text:'你的手牌被扣成暗牌，对席的牌公开；根据自己的猜测与对席牌型，推断翻牌后的胜负。'},
  {key:'mirror',match:g=>g.id==='mirror'&&!g.over,title:'这不是输赢局',text:'先写下你的第一反应，再听另一席怎么回应。草稿会自动保存，随时可以从主菜单继续。'},
  {key:'trial',match:g=>g.phase==='trial'&&!g.over,title:'守住一幕 · 挑一项恩赐带入下一幕',text:'潮汐试炼共三幕，信念会保留到下一幕（对席回满）。从尚未拥有的五项恩赐里挑一项带入下一幕；每幕最多 4 轮，第三幕守住即通关。'},
  {key:'gift',match:g=>g.phase==='gift'&&!g.over,title:'挑一件纪念品再入下一幕',text:'每守住一幕可挑一件纪念品，效果带入余下所有幕。若已有同名纪念品，列表里不会重复出现。'}
 ];
 function activeHint(){
  if(!game||covered)return null;const t=profile().tutorials;return CTX_HINTS.find(h=>!t['hint:'+h.key]&&h.match(game))||null;
 }
 // 术语提示：桌面悬停/聚焦显示；触屏或点击则固定，直到再次点击、点走或滚动。
 function bindTips(){
  let pinned=null;
  const bubble=()=>{let b=document.getElementById('tip-bubble');if(!b){b=document.createElement('div');b.id='tip-bubble';b.setAttribute('role','tooltip');b.hidden=true;document.body.append(b)}return b};
  const place=target=>{const b=bubble(),text=target.dataset.tip||'';if(!text){b.hidden=true;return}b.textContent=text;b.hidden=false;const r=target.getBoundingClientRect();const w=Math.min(300,window.innerWidth-16);const left=Math.min(window.innerWidth-w-8,Math.max(8,r.left));let top=r.bottom+8;if(top+150>window.innerHeight)top=Math.max(8,r.top-b.offsetHeight-8);b.style.left=left+'px';b.style.top=top+'px'};
  closeTip=()=>{pinned?.classList.remove('tip-open');pinned=null;const b=document.getElementById('tip-bubble');if(b)b.hidden=true};
  document.addEventListener('pointerover',e=>{const t=e.target.closest?.('.term,[data-tip]');if(t&&uiState.tips&&!pinned)place(t)});
  document.addEventListener('pointerout',e=>{const t=e.target.closest?.('.term,[data-tip]');if(t&&!pinned){const b=document.getElementById('tip-bubble');if(b)b.hidden=true}});
  document.addEventListener('focusin',e=>{const t=e.target.closest?.('.term');if(t&&uiState.tips&&!pinned)place(t)});
  document.addEventListener('focusout',e=>{const t=e.target.closest?.('.term');if(t&&!pinned){const b=document.getElementById('tip-bubble');if(b)b.hidden=true}});
  document.addEventListener('click',e=>{const t=e.target.closest?.('.term');if(!t)return;e.preventDefault();if(!uiState.tips){say('术语提示已在设置中关闭');return}if(pinned===t){t.classList.remove('tip-open');pinned=null;bubble().hidden=true}else{pinned?.classList.remove('tip-open');pinned=t;t.classList.add('tip-open');place(t)}e.stopPropagation()},true);
  document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const t=e.target.closest?.('.term');if(!t)return;e.preventDefault();e.stopPropagation();t.click()});
  document.addEventListener('click',e=>{if(pinned&&!e.target.closest?.('.term'))closeTip()},true);
  window.addEventListener('scroll',closeTip,true);
 }
 // 操作反馈：比较行动前后状态，生成浮动提示（不写入存档，不改变规则）。
 const pendingFx=new WeakMap();
 const fxSnap=s=>({hp:Array.isArray(s.hp)?s.hp.slice():null,score:Array.isArray(s.score)?s.score.slice():null,chips:Array.isArray(s.chips)?s.chips.slice():null,power:Array.isArray(s.power)?s.power.slice():null,nextShield:Array.isArray(s.nextShield)?s.nextShield.slice():null,over:!!s.over});
 function fxDiff(before,after,items){
  if(!before||!after)return;
  const push=(text,side,tone)=>{if(items.length<5)items.push({text,side,tone})};
  if(before.score&&after.score)for(let i=0;i<after.score.length;i++){const d=after.score[i]-(before.score[i]||0);if(d)push(`${d>0?'+':''}${d} 议点`,i===0?'left':'right',d>0?'gold':'bad')}
  if(before.hp&&after.hp)for(let i=0;i<after.hp.length;i++){const d=after.hp[i]-(before.hp[i]??after.hp[i]);if(d)push(`${d>0?'+':''}${d} 信念`,i===0?'left':'right',d>0?'good':'bad')}
  if(before.chips&&after.chips)for(let i=0;i<after.chips.length;i++){const d=after.chips[i]-(before.chips[i]||0);if(d)push(`${d>0?'+':''}${d} 筹码`,i===0?'left':'right',d>0?'gold':'bad')}
  if(before.power&&after.power)for(let i=0;i<after.power.length;i++){const d=after.power[i]-(before.power[i]||0);if(d)push(`${d>0?'+':''}${d} 知识`,i===0?'left':'right',d>0?'mint':'bad')}
  if(before.nextShield&&after.nextShield)for(let i=0;i<after.nextShield.length;i++){const v=after.nextShield[i];if(v!=null&&v!==before.nextShield[i])push(`下轮伤害上限 ${v}`,i===0?'left':'right','mint')}
  if(after.over&&!before.over)push('本局结束 · 查看结算','center','gold');
 }
 function queueFx(s,before){
  try{const items=[];fxDiff(before,fxSnap(s),items);if(!items.length)return;const old=pendingFx.get(s);if(old&&Date.now()-old.t<2600)old.items=old.items.concat(items).slice(-6);else pendingFx.set(s,{t:Date.now(),items:items.slice(0,6)})}catch{}
 }
 // 行动与电脑回合都可能改变议点/信念，分别比较前后状态，合并进同一批浮字。
 for(const id of Object.keys(MODES)){
  const m=MODES[id],act0=m.act;if(typeof act0!=='function')continue;
  m.act=function(s,...args){const before=fxSnap(s);const out=act0.apply(this,[s,...args]);queueFx(s,before);return out};
  const bot0=m.bot;if(typeof bot0==='function')m.bot=function(s,...args){const before=fxSnap(s);const out=bot0.apply(this,[s,...args]);queueFx(s,before);return out};
 }
 function decorateTable(){
  if(!game)return;const play=root.querySelector('.play');
  if(play&&!covered){const fx=pendingFx.get(game);if(fx&&Date.now()-fx.t<2600){const layer=document.createElement('div');layer.className='fx-layer';layer.setAttribute('aria-hidden','true');fx.items.forEach((it,i)=>{const b=document.createElement('span');b.className=`fx-item ${it.side||'right'} fx-${it.tone||'gold'}`;b.style.animationDelay=(i*.12)+'s';b.textContent=it.text;layer.append(b)});play.append(layer);pendingFx.delete(game)}}
  if(game&&!covered){const h=activeHint();if(h){const box=document.createElement('div');box.className='ctx-hint';box.setAttribute('role','note');box.innerHTML=`<div class="ctx-copy"><b>${esc(h.title)}</b>${esc(h.text)}</div>${btn('知道了','@hintclose',h.key,'small')}`;const topEl=root.querySelector('.table-top');if(topEl)topEl.insertAdjacentElement('afterend',box);else root.prepend(box)}}
 }
 start=function(id,cfg,force=false){const was=game;old.start(id,cfg,force);if(game&&game!==was&&game.id===id){World?.stand?.();applyExploreBoons(game);sceneKey='';render();setTimeout(()=>queueTutorials(currentTutorialKeys()),0)}};
 // 每轮结算后，由当前 AI 娘给出一句胜负反馈（每席每类至少五条）。
 const fbSnap=s=>({score:Array.isArray(s.score)?s.score.slice():[],hp:Array.isArray(s.hp)?s.hp.slice():[],chips:Array.isArray(s.chips)?s.chips.slice():[],round:s.r});
 function applyRoundFeedback(s,before){
  if(!s||!before)return false;const k=adviser(s),fb=Content.feedback?.[cast[k][0]];if(!fb)return false;
  const ds=(s.score?.[0]||0)-(before.score[0]||0),dh=(s.hp?.[0]??0)-(before.hp[0]??0),dc=(s.chips?.[0]||0)-(before.chips[0]||0);
  let win=null;
  if(ds>0||dh>0||dc>0)win=true;else if(ds<0||dh<0||dc<0)win=false;
  else if(typeof s.w==='number'&&s.w>=0&&['battle','result','done','toast'].includes(s.phase))win=s.w===0;
  if(win===null)return false;
  const next=pick(win?fb.win:fb.lose);if(next===s.feedback)return false;s.feedback=next;return true;
 }
 step=function(...args){const before=game?fbSnap(game):null,beforeLog=game&&Array.isArray(game.talkLog)?game.talkLog.length:0;old.step(...args);let changed=false;if(game){changed=applyRoundFeedback(game,before);if(Array.isArray(game.talkLog)&&game.talkLog.length>beforeLog){const mine=game.talkLog.slice(beforeLog).filter(e=>e.seat===0&&!e.silent).length;if(mine){prog.stats.chats+=mine;grantXp(mine*2,'公开交流发言');checkAch()}}if(changed){save();if(!game.over){const q=root.querySelector('.companion .quote p');if(q)q.textContent=game.feedback}}game._fbPrev=fbSnap(game)}if(!tour&&!panel)queueTutorials(currentTutorialKeys());if(!tour&&!tourQueue.length)restoreTutorialClock()};
 function musicPanel(){show('music','酒馆留声机',`<p>六首原创合成曲在本机实时演奏，进入不同厅室会换曲。</p><div class="track-grid">${Content.tracks.map((t,i)=>btn((Music?.playing&&Music.current===i?'♫ ':'▷ ')+esc(t.title),'@track',i,'')).join('')}</div><label>配乐音量<input id="music-volume" type="range" min="0" max="80" value="${(Music?.volume||.36)*100}"></label><div class="row">${btn('停止配乐','@stopmusic','','small')}${btn('查看 WAV 获取方式','@musicexport','','small')}</div>`)}
 route=function(a,v=''){
  switch(a){
   case '@stand':World?.stand?.();return render();
    case '@quicksave':save();return say(persistent?'已保存到存档 '+(meta.slot+1)+(game?' · '+titleOf(game):''):'当前环境仅本页暂存，请用「存档」导出备份');
    case '@manual':return manual();
    case '@tutorialplay':return interactiveTutorial();
    case '@tutpick':tutPick(+v);return;
    case '@tutclear':if(tut){tut.sel=[];tutView()}return;
    case '@tutplay':if(tut&&tut.sel.length===2){tut.step=2;tutView()}return;
    case '@tutnext':return tutNext();
    case '@tutquiz':return tutQuiz(v);
    case '@chatquick':{const s=game;if(!s||s.phase!=='talk')return;MODES[s.id].act(s,'chat',v);step(s.turn,false,true);return}
    case '@chatstay':{const s=game;if(!s||s.phase!=='talk')return;MODES[s.id].act(s,'chatstay','');step(s.turn,false,true);return}
    case '@chatmore':{const s=game;if(!s||s.phase!=='talk')return;MODES[s.id].act(s,'chatmore','');step(s.turn,false,true);return}
    case '@chatend':{const s=game;if(!s||s.phase!=='talk')return;MODES[s.id].act(s,'chatend','');step(s.turn,false,true);return}
    case '@world':return enterWorld(profile().world.scene);
   case '@leave':return enterWorld(game?.id||locationId);
   case '@room':return enterWorld(v,true);
   case '@rooms':return rooms();
   case '@interact':return World?.supported?World.interact():route('@setup',locationId==='hall'?'classic':locationId);
   case '@talk':return dialogue(v);
   case '@reply':return reply(+v);
   case '@journal':return journal();
   case '@ending':return ending(v);
   case '@saves':return manage();
   case '@slot':return switchSlot(+v);
   case '@slotplay':return playSlot(+v);
   case '@slotnew':return newInSlot(+v);
   case '@settings':return settingsPanel();
   case '@settheme':if(['bright','warm','night'].includes(v)){uiState.theme=v;persistUi();applyUi();settingsPanel();say('画面主题 · '+({bright:'晨汐',warm:'暖灯',night:'夜色'})[v])}return;
   case '@settext':uiState.text=v==='lg'?'lg':'md';persistUi();applyUi();settingsPanel();return;
   case '@settip':uiState.tips=v!=='off';persistUi();settingsPanel();return;
   case '@setmotion':uiState.motionForce=v==='off';persistUi();applyUi();settingsPanel();return;
   case '@glossary':return help('glossary');
   case '@hintclose':if(v&&!profile().tutorials['hint:'+v]){profile().tutorials['hint:'+v]=true;persist();render()}return;
   case '@hintreset':{for(const k of Object.keys(profile().tutorials))if(k.startsWith('hint:'))delete profile().tutorials[k];persist();old.closePanel();render();return say('渐进提示已重置，下次遇到机制时会再次出现')}
   case '@preset':applyPreset(v);return;
   case '@menu':old.route(a,v);overlay.querySelector('.modal-body .stack')?.insertAdjacentHTML('beforeend',btn('游戏设置 · 主题/字号/提示','@settings','','small'));return;
   case '@slotname':if(!Number.isInteger(+v)||+v<0||+v>7)return;return show('slotname','航程名称',`<label>名称<input id="slot-name" maxlength="24" value="${esc(meta.profiles[+v].name)}"></label>${btn('保存名称','@slotrename',v,'primary')}`);
   case '@slotrename':if(!Number.isInteger(+v)||+v<0||+v>7||!document.getElementById('slot-name'))return;meta.profiles[+v].name=document.getElementById('slot-name').value.trim().slice(0,24)||'航程 '+(+v+1);persist();return manage();
   case '@slotclear':if(!Number.isInteger(+v)||+v<0||+v>7)return;return show('clear-slot','清空这份航程？',`<p>此航程的牌局、剧情与收藏将清空。其他航程保留。</p>${btn('确认清空','@slotdelete',v,'danger')}`);
   case '@slotdelete':{const i=+v;if(!Number.isInteger(i)||i<0||i>7)return;meta.profiles[i]=freshProfile(i);store('slot.'+i,null);if(i===0)store('save',null);if(i===meta.slot){saved=null;game=null;covered=false;screen='home';sceneKey='';render()}persist();return manage()}
   case '@export':return exportSaves();
   case '@import':return document.getElementById('save-import')?.click();
   case '@importconfirm':{const d=window.__pendingSaveImport;if(!d)return;game=null;meta=d.meta;meta.slot=Math.max(0,Math.min(7,+meta.slot||0));d.meta.profiles.forEach(p=>{if(!p.spots||typeof p.spots!=='object')p.spots={}});d.slots.forEach((g,i)=>store('slot.'+i,g));saved=d.slots[meta.slot];delete window.__pendingSaveImport;persist();enterWorld(profile().world.scene);return say('航程已导入')}
   case '@music':return musicPanel();
   case '@track':if(Music?.play(+v)){music=true;render();musicPanel()}else say('当前环境没有开放音频');return;
   case '@stopmusic':Music?.stop();music=false;render();return musicPanel();
   case '@musicexport':return say('音乐 WAV 文件随完整发行包附送；此处可以直接试听。');
   case '@tutorial':{const key=v.includes(':')?v:'mode:'+v;return queueTutorials([key],true)}
   case '@tournext':return nextTour();
   case '@tourskip':return nextTour(true);
   case '@tourback':if(tour){tour.index=Math.max(0,tour.index-1);tourView()}return;
   case '@resume':if(saved){locationId=saved.id;sceneKey=''}break;
   case '@setup':if(!MODES[v])return;locationId=v;sceneKey='';break;
  }
  return old.route(a,v)
 };
 document.addEventListener('change',e=>{if(e.target.id==='save-import')importSaves(e.target.files[0]);if(e.target.closest?.('#config'))syncRules()});
 document.addEventListener('submit',e=>{
  if(e.target.id!=='chat-form')return;e.preventDefault();const s=game;if(!s||s.phase!=='talk')return;
  const input=e.target.querySelector('#chat-input'),text=(input?.value||'').trim().slice(0,160);if(!text)return say('输入想说的话，或点「保持沉默」');
  MODES[s.id].act(s,'chat',text);step(s.turn,false,true);
 });
 document.addEventListener('input',e=>{if(e.target.id==='music-volume')Music.volume=+e.target.value/100});
 document.addEventListener('keydown',e=>{if(e.code==='Escape'&&!e.defaultPrevented&&screen==='world'&&!panel)rooms()});
 let lastMovePersist=0;
 const onMove=p=>{const prof=profile();prof.world=p;prof.spots=prof.spots||{};if(p?.scene)prof.spots[p.scene]={x:p.x,z:p.z,yaw:p.yaw||0};if(Date.now()-lastMovePersist>1500){lastMovePersist=Date.now();persist()}};
 World?.init({art,onMove,onScene(id){locationId=id},onNear(h){liveNear=h;const el=document.getElementById('interact-hint');if(el){el.hidden=!h;el.innerHTML=btn('E · '+esc(h?.label||'交互'),'@interact','','primary')}},onInteract:interact,onStatus(s){worldStatus=s;if(s==='lost')say('3D 显示暂时中断，请重新打开游戏。')}});
 window.addEventListener('pagehide',storeGame);document.addEventListener('visibilitychange',()=>{if(document.hidden)storeGame()});
 applyUi();bindTips();
 render(true);
 return {get state(){return {screen,location:locationId,slot:meta.slot,profile:JSON.parse(JSON.stringify(profile())),worldStatus,tutorial:tour?{...tour}:null,ui:{...uiState},pendingHints:CTX_HINTS.map(h=>h.key).filter(k=>!profile().tutorials['hint:'+k])}},route,enterWorld,get content(){return Content},get guide(){return Guide},exportSaves,importSaves};
})();
window.DeepseaApp=Deepsea;
// 入场动画：首次打开时播放一段可点击跳过的白昼开幕，再无缝淡入主界面。
(()=>{
 try{
  if(typeof document==='undefined'||!document.body||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  const el=document.createElement('div');el.id='opening-curtain';el.className='opening-curtain';el.setAttribute('aria-hidden','true');
  el.innerHTML='<div class="curtain-rays"></div><div class="curtain-stripes"></div><div class="curtain-card"><small>COUNCILS · 白昼审议厅</small><div class="curtain-title"><span>对</span><span>议</span><span>牌</span></div><p>潮声退去，七席入座。</p></div><div class="curtain-skip">点击任意处进入</div>';
  document.body.appendChild(el);document.body.classList.add('opening');
  let done=false;const timer=setTimeout(close,2800);
  function close(){if(done)return;done=true;clearTimeout(timer);el.classList.add('leaving');document.body.classList.remove('opening');setTimeout(()=>el.remove(),680)}
  el.addEventListener('click',close);el.addEventListener('pointerdown',close);
  document.addEventListener('keydown',e=>{if(!done&&['Enter',' ','Escape'].includes(e.key))close()},{once:true});
 }catch{}
})();
