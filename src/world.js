/* 对议牌 — locally bundled Three.js; geometry, textures and lighting are generated here. */
(()=>{
'use strict';
const T=window.THREE;
const SCENES={
 hall:{name:'酒馆大厅',sub:'潮声留在门外，问题留在杯中。',wood:0x4b2926,cloth:0x234e4e,glow:0xffbe73,sea:0x123c59,layout:'tavern',track:0},
 night:{name:'深海审议厅',sub:'终极追问 · 最后一盏灯',wood:0x242f49,cloth:0x214953,glow:0x7fe3e6,sea:0x092a46,layout:'council',track:1},
 classic:{name:'初见牌桌',sub:'经典对议 · 先听懂，再落牌',wood:0x56312a,cloth:0x244f4a,glow:0xffbc77,sea:0x193951,layout:'tavern',track:0},
 duel:{name:'赤潮决斗室',sub:'针锋相对 · 红与黑的距离',wood:0x3d202c,cloth:0x56273d,glow:0xff9580,sea:0x2a1838,layout:'duel',track:2},
 orbit:{name:'环星棋阁',sub:'旋驻言棋 · 每一步都改变星轨',wood:0x233348,cloth:0x294354,glow:0xc4b5ff,sea:0x171b42,layout:'chess',track:3},
 team:{name:'双桥议廊',sub:'纵横控辩 · 与另一席并肩',wood:0x25413e,cloth:0x254a40,glow:0xc7dfa0,sea:0x123b3d,layout:'bridge',track:4},
 referee:{name:'潮汐裁判庭',sub:'誉谤谋争 · 高台也要听见回声',wood:0x38333c,cloth:0x3c3854,glow:0xf2d5a5,sea:0x23334b,layout:'court',track:5},
 salon:{name:'群声圆厅',sub:'群席联议 · 六只杯子，一个问题',wood:0x4a302f,cloth:0x345250,glow:0xffcf8c,sea:0x183d49,layout:'salon',track:4},
 guess:{name:'观潮测候台',sub:'旁敲侧击 · 信息也有价格',wood:0x27384b,cloth:0x293a5a,glow:0xa9d8f7,sea:0x143d61,layout:'observatory',track:3},
 solo:{name:'沉书档案室',sub:'孤芳自赏 · 独自校准一场潮汐',wood:0x3f302c,cloth:0x32423b,glow:0xe8c99b,sea:0x162e3a,layout:'archive',track:5},
 mirror:{name:'无声镜室',sub:'自我重演 · 对面也是你',wood:0x303846,cloth:0x3b455c,glow:0xcec8ee,sea:0x213b59,layout:'mirror',track:5},
 banquet:{name:'荒宴长厅',sub:'荒宴记 · 看得见彼此，看不清自己',wood:0x332727,cloth:0x4a3038,glow:0xf2b179,sea:0x302939,layout:'feast',track:3}
};
let renderer,scene,camera,group,active='hall',view='walk',raf=0,last=0,elapsed=0,blocked=false,supported=false,dead=false;
let config={},batch=new Map(),collisions=[],actors=[],hotspots=[],particles,sea,look={yaw:0,pitch:0},position={x:0,z:8},keys=new Set(),move={x:0,y:0},drag=null,near=null,seated=null,seatReturn=null,sceneEvent=null,eventConsumed=false;
const resources=new Set(),images=new Map();let lampGroup,resizeObserver,hemiLight,keyLight,lampLight,fillLight,ambientLight,mapButton,mapPanel,mapCanvas,mapOpen=false,mapLastDraw=0;
// 三种照明主题：默认使用更明亮的「晨汐」，同时保留夜色与暖灯。
const LIGHTING={
 // 晨汐：四周白色天光、明亮而柔和的白天环境。
 bright:{bg:0xf6fafd,fog:0xf0f6fa,hemi:3.25,key:3.35,lamp:120,fill:80,exposure:1.5},
 warm:{bg:0x2a4a5e,fog:0x35566a,hemi:1.95,key:2.05,lamp:92,fill:46,exposure:1.3},
 night:{bg:0x102338,fog:0x152d43,hemi:1.45,key:1.5,lamp:72,fill:30,exposure:1.18}
};
let theme='bright';
const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function mat(color,opts={}){const m=new T.MeshStandardMaterial({color,roughness:.78,metalness:.08,...opts});resources.add(m);return m}
function tex(kind){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');if(!x)return null;
 x.fillStyle=kind==='wood'?'#b79b7d':'#b0b3a4';x.fillRect(0,0,256,256);
 let seed=41;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<1200;i++){const a=rnd();x.strokeStyle=`rgba(${a>.5?'255,238,211':'35,18,14'},${.015+rnd()*.11})`;x.beginPath();const y=rnd()*256;x.moveTo(0,y);x.bezierCurveTo(80,y+rnd()*5,160,y-rnd()*6,256,y);x.stroke()}
 if(kind==='cloth'){x.strokeStyle='rgba(0,0,0,.1)';for(let i=0;i<256;i+=3){x.beginPath();x.moveTo(i,0);x.lineTo(i,256);x.stroke()}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(kind==='wood'?2:4,kind==='wood'?1:4);resources.add(t);return t;
}
function add(geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 const mesh=new T.Mesh(geo,m);mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);mesh.updateMatrix();
 const g=(geo.index?geo.toNonIndexed():geo.clone());g.applyMatrix4(mesh.matrix);geo.dispose();
 if(!batch.has(m))batch.set(m,[]);batch.get(m).push(g);return mesh;
}
const box=(x,y,z,w,h,d,m,ry=0)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,0,ry);
const cyl=(x,y,z,r,h,m,r2=r,n=16)=>add(new T.CylinderGeometry(r2,r,h,n),m,x,y,z);
const torus=(x,y,z,r,t,m,rx=Math.PI/2)=>add(new T.TorusGeometry(r,t,6,32),m,x,y,z,rx);
function finishBatch(){
 for(const [m,gs] of batch){
  const g=new T.BufferGeometry();for(const key of ['position','normal','uv']){
   const size=key==='uv'?2:3;let length=0;for(const p of gs)length+=p.getAttribute(key).array.length;
   const arr=new Float32Array(length);let offset=0;for(const p of gs){arr.set(p.getAttribute(key).array,offset);offset+=p.getAttribute(key).array.length}g.setAttribute(key,new T.BufferAttribute(arr,size));
  }g.computeBoundingSphere();const mesh=new T.Mesh(g,m);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);resources.add(g);for(const p of gs)p.dispose();
 }batch.clear();
}
function label(text,width=512){
 const c=document.createElement('canvas');c.width=width;c.height=128;const x=c.getContext('2d');if(!x)return null;
 x.fillStyle='#10252bd9';x.fillRect(0,0,width,128);x.strokeStyle='#bca67d';x.strokeRect(5,5,width-10,118);x.fillStyle='#efddba';x.textAlign='center';x.textBaseline='middle';x.font='34px sans-serif';x.fillText(text,width/2,64,width-32);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;resources.add(t);return t;
}
function sign(text,x,y,z,w=3,ry=0){const t=label(text);if(!t)return;const m=new T.MeshBasicMaterial({map:t,transparent:true});resources.add(m);const g=new T.PlaneGeometry(w,w/4);resources.add(g);const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);mesh.rotation.y=ry;group.add(mesh)}
function bottle(x,y,z,i,mats){const m=mats[i%mats.length];cyl(x,y+.22,z,.085,.42,m,.07,10);cyl(x,y+.49,z,.034,.17,m,.034,8);box(x,y+.24,z+.073,.11,.16,.006,mats[3]);torus(x,y+.575,z,.038,.009,mats[4]);}
function chair(x,z,angle,m){const c=Math.cos(angle),s=Math.sin(angle),p=(dx,dz)=>[x+dx*c+dz*s,z-dx*s+dz*c];
 for(const dx of [-.32,.32])for(const dz of [-.3,.3]){const [a,b]=p(dx,dz);box(a,.39,b,.09,.76,.09,m.wood)}
 box(x,.8,z,.84,.16,.8,m.wood,angle);box(x,.9,z,.7,.1,.68,m.cloth,angle);
 for(const dx of [-.35,.35]){const [a,b]=p(dx,-.32);box(a,1.25,b,.08,.84,.08,m.wood)}const [a,b]=p(0,-.32);box(a,1.57,b,.76,.35,.09,m.wood,angle);
}
function table(m,def){
 const round=['salon','observatory','council'].includes(def.layout),long=def.layout==='feast',w=long?2.9:4.7,d=long?6:3.5;
 if(round){cyl(0,1.15,0,2.65,.22,m.wood,2.65,48);cyl(0,1.278,0,2.45,.03,m.cloth,2.45,48);torus(0,1.29,0,2.49,.025,m.gold);cyl(0,.55,0,.5,1.05,m.wood,.35);cyl(0,.12,0,1.1,.16,m.gold)}
 else{box(0,1.15,0,w,.23,d,m.wood);box(0,1.28,0,w-.28,.025,d-.28,m.cloth);for(const x of [-w/2+.32,w/2-.32])for(const z of [-d/2+.32,d/2-.32]){cyl(x,.55,z,.1,1.1,m.wood,.14);torus(x,.3,z,.105,.025,m.gold)}for(const x of [-w/2+.09,w/2-.09])box(x,1.29,0,.025,.025,d-.2,m.gold);for(const z of [-d/2+.09,d/2-.09])box(0,1.29,z,w-.2,.025,.025,m.gold)}
 collisions.push({x:0,z:0,w:round?5.5:w+.5,d:round?5.5:d+.5});
 const n=round?6:long?6:4;for(let i=0;i<n;i++){const a=(i/n)*Math.PI*2,rx=round?3.4:long?2.3:3.4,rz=round?3.4:long?3.6:2.8;const cx=Math.sin(a)*rx,cz=Math.cos(a)*rz;chair(cx,cz,a+Math.PI,m);collisions.push({x:cx,z:cz,w:.92,d:.92,chair:true})}
 const cw=round?1.4:w/3;for(const x of [-cw,cw]){cyl(x,1.32,0,.2,.024,m.gold);cyl(x,1.46,0,.13,.25,m.glass,.17);torus(x,1.59,0,.173,.012,m.gold)}
 for(let i=0;i<5;i++)box(-.6+i*.28,1.32,-.25,.22,.013,.34,i%2?m.card:m.cardback,Math.sin(i)*.14);
 cyl(0,1.37,.45,.12,.15,m.gold);cyl(0,1.58,.45,.045,.3,m.candle);cyl(0,1.77,.45,.035,.1,m.light,0,8);
 if(def.layout==='chess'){for(let x=0;x<8;x++)for(let z=0;z<8;z++)box((x-3.5)*.38,1.32,(z-3.5)*.38,.37,.02,.37,(x+z)%2?m.cardback:m.card);for(let i=0;i<8;i++){cyl((i-3.5)*.38,1.43,-1.33,.1,.22,i%2?m.red:m.gold,.04)}}
 if(def.layout==='feast'){for(let i=0;i<8;i++){const x=i%2?1:-1,z=(Math.floor(i/2)-1.5)*1.2;cyl(x,1.32,z,.3,.035,m.cardback);torus(x,1.345,z,.28,.015,m.gold);cyl(x,1.47,z,.09,.24,m.glass,.13);box(x*.7,1.34,z,.09,.018,.4,m.gold)}}
}
function architecture(m,def){
 // Individual planks, wall coffers, fluted pillars and brass joinery are real meshes.
 // 全厅地板：覆盖主厅与东西两侧房间，不再有空洞。
 for(let row=0;row<29;row++)for(let col=0;col<20;col++)box((col-9.5)*1.72+(row%2?.22:0),-.065,(row-14)*.8,1.7,.12,.785,row%3?m.floor:m.wood);
 // 完整外壳：北墙、东西外墙、带门洞的南墙，以及覆盖全部房间的整块天花。
 box(0,2.85,-10.15,34,5.9,.4,m.wall);
 box(-17,2.85,.7,.35,5.9,21.9,m.wall);box(17,2.85,.7,.35,5.9,21.9,m.wall);
 box(-9.2,2.85,11.45,15.6,5.9,.4,m.wall);box(9.2,2.85,11.45,15.6,5.9,.4,m.wall);box(0,5.05,11.45,2.8,1.5,.4,m.wall);
 box(0,5.78,.7,34.3,.22,22.2,m.ceiling);
 // 墙裙、腰线与柱脚，补足墙面层次。
 for(const side of [-1,1]){box(side*16.78,.55,.7,.08,1.1,21.6,m.wood);box(side*16.76,1.15,.7,.07,.08,21.6,m.gold);box(side*8.76,.55,-6,.08,1.1,8.2,m.wood);box(side*8.76,.55,7.62,.08,1.1,7.55,m.wood)}
 box(0,.55,-9.93,17.5,1.1,.08,m.wood);box(0,1.15,-9.92,17.5,.08,.07,m.gold);
 for(const z of [-8,-3,2,7,11]){box(0,5.25,z,18,.3,.3,m.wood);for(const x of [-8.65,8.65]){box(x,2.5,z,.4,5.2,.46,m.wood);box(x,.25,z,.62,.5,.7,m.gold);box(x,4.9,z,.62,.23,.7,m.gold);for(const a of [-.13,.13])box(x+a,2.6,z+.235,.025,4.2,.025,m.gold)}}
 for(const side of [-1,1]){box(side*16.8,.36,1,.13,.18,22,m.gold);box(side*16.79,1.25,1,.12,.055,22,m.gold);for(let z=-9;z<12;z+=1.25){box(side*16.8,.8,z,.08,.8,.055,m.wood)}}
 const skyDay=theme!=='night';const skyMat=skyDay?mat(0xf4fafe,{emissive:0xffffff,emissiveIntensity:.92,roughness:1}):mat(0x1c3a54,{emissive:0x2c5577,emissiveIntensity:.45,roughness:.5});
 // 东西两侧房间的隔墙留出宽门洞（z -1.9 ~ 3.85），与碰撞完全对齐，不再卡脚。
 for(const side of [-1,1]){
  box(side*8.9,2.85,-6.0,.4,5.7,8.2,m.wall);box(side*8.9,2.85,7.625,.4,5.7,7.55,m.wall);box(side*8.9,4.9,.975,.4,1.6,5.75,m.wall);
  box(side*8.68,4.08,.975,.14,.18,5.85,m.gold);box(side*8.68,1.2,.975,.1,.08,5.85,m.gold);
  for(const z of [-1.85,3.8]){box(side*8.68,2.55,z,.16,5.1,.2,m.gold);box(side*8.68,4.1,z,.16,.2,.26,m.gold)}
  collisions.push({x:side*8.9,z:-6.0,w:.55,d:8.2},{x:side*8.9,z:7.625,w:.55,d:7.55});
  // 侧房北墙的白天观景窗，白色天光从四周进入。
  box(side*12.8,3.3,-9.88,6.4,3.2,.06,skyMat);
  for(const x of [side*9.7,side*15.9])box(x,3.25,-9.8,.16,3.7,.16,m.gold);
  for(const y of [1.7,4.85])box(side*12.8,y,-9.8,6.4,.14,.18,m.gold);
  for(const x of [side*11.25,side*12.8,side*14.35])box(x,3.3,-9.76,.08,3.3,.12,m.gold);
  // 外墙上的大窗，让东西两侧也是白天。
  for(const z of [-5.2,1.0,7.2]){box(side*16.76,3.15,z,.05,2.6,3.6,skyMat);for(const dz of [-1.86,1.86])box(side*16.68,3.15,z+dz,.12,2.9,.16,m.gold);for(const y of [1.8,4.5])box(side*16.68,y,z,.12,.14,3.8,m.gold);box(side*16.68,3.15,z,.12,2.7,.08,m.gold)}
 }
 const seaMat=skyDay?skyMat:mat(def.sea,{emissive:def.sea,emissiveIntensity:.5,roughness:.4});sea=box(0,3.15,-9.77,10,3.5,.05,seaMat);
 for(const x of [-5,5])box(x,3.15,-9.65,.2,3.9,.2,m.gold);for(const y of [1.25,5.05])box(0,y,-9.65,10.25,.16,.2,m.gold);
 for(const x of [-2.5,0,2.5])box(x,3.15,-9.62,.095,3.65,.13,m.gold);box(0,3.3,-9.6,10,.085,.15,m.gold);
 const whale=mat(0x37677e,{emissive:0x173c54,emissiveIntensity:.3});const wg=new T.SphereGeometry(1,24,12);wg.scale(2,.55,.17);add(wg,whale,-1.4,3.05,-9.7,0,0,-.1);const tail=new T.ConeGeometry(.58,1.2,3);tail.scale(1,1,.15);add(tail,whale,.8,3.14,-9.69,0,0,Math.PI/2);cyl(-2.4,3.18,-9.51,.045,.015,m.light,.045,8);
 // Ornate bar and shelved bottles occupy the left alcove, clear of walking routes.
 box(-6.7,.7,-4.3,3.1,1.4,4.1,m.wood);box(-6.7,1.48,-4.3,3.45,.18,4.4,m.floor);box(-5.12,.85,-4.3,.04,.95,3.75,m.cloth);for(const z of [-5.9,-4.3,-2.7])box(-5.07,.8,z,.035,1.1,.045,m.gold);
 collisions.push({x:-6.7,z:-4.3,w:3.4,d:4.5});
 for(let j=0;j<3;j++){const y=1.7+j*.92;box(-7.7,y,-8.9,2.1,.1,.6,m.wood);for(let i=0;i<6;i++)bottle(-8.5+i*.3,y+.05,-8.9,i+j,[m.green,m.glass,m.red,m.card,m.gold])}
 for(let i=0;i<4;i++){bottle(-6.6,1.58,-5.7+i*.8,i,[m.glass,m.green,m.red,m.card,m.gold]);cyl(-5.5,.55,-6+i*1.1,.31,.15,m.wood);cyl(-5.5,.3,-6+i*1.1,.045,.55,m.gold)}
 // Wall fixtures, hanging light cages, sail-like fabric and ceiling beams.
 for(const x of [-4.5,4.5])for(const z of [-5,3,9]){cyl(x,4.85,z,.018,1.2,m.gold);cyl(x,4.2,z,.42,.18,m.gold,.22);cyl(x,4,z,.22,.3,m.light,.22);torus(x,3.83,z,.3,.025,m.gold);for(let i=0;i<6;i++){const a=i*Math.PI/3;box(x+Math.sin(a)*.24,4.02,z+Math.cos(a)*.24,.02,.4,.02,m.gold)}}
 for(const x of [-8.7,8.7])for(const z of [-5,0,5,10]){box(x,2.9,z,.12,.5,.22,m.gold);cyl(x+(x>0?-.12:.12),2.9,z,.06,.3,m.light)}
 // A styled timber portal marks the south entrance in every scene.
  const doorTrim=def.layout==='duel'?m.red:def.layout==='chess'?m.glass:m.gold;box(-1.13,1.75,11.08,.18,3.5,.32,doorTrim);box(1.13,1.75,11.08,.18,3.5,.32,doorTrim);box(0,3.48,11.08,2.35,.18,.32,doorTrim);box(-.53,1.65,11.2,1.02,3.15,.1,m.wood);box(.53,1.65,11.2,1.02,3.15,.1,m.wood);for(const x of [-.86,.86])cyl(x,1.55,11.12,.055,.11,m.gold,.055,8);sign('通 往 其 他 厅 室',0,4.2,11.02,2.3);
  sign(def.name,0,4.58,-9.35,4.4);sign('失 落 席 位',7,2.4,-9.6,2.4);
  sign('静 读 角',-8.68,4.62,.975,1.9,Math.PI/2);sign('茶 歇 间',8.68,4.62,.975,1.9,-Math.PI/2);
}
function interiors(m,def){
 // 西侧「静读角」：地毯、沙发、茶几、角落圆桌、挂画与书架。
 box(-12.7,.025,1.0,5.8,.035,6.2,m.cloth);box(-12.7,.05,1.0,5.3,.03,5.7,m.red);
 box(-15.3,.48,1.2,1.05,.52,4.4,m.cloth);box(-15.86,1.05,1.2,.22,1.25,4.4,m.wood);for(const z of [-1.1,3.5])box(-15.3,.88,z,1.05,.95,.24,m.wood);
 for(const z of [-.55,2.95])for(const x of [-15.7,-14.9])cyl(x,.1,z,.07,.2,m.gold);
 collisions.push({x:-15.3,z:1.2,w:1.35,d:4.6});
 box(-13.75,.52,1.2,.95,.09,2.0,m.wood);for(const z of [.35,2.05])for(const x of [-14.12,-13.38])cyl(x,.24,z,.055,.48,m.gold);cyl(-13.75,.62,1.2,.09,.11,m.candle);cyl(-13.75,.72,1.2,.06,.12,m.light,0,8);
 collisions.push({x:-13.75,z:1.2,w:1.15,d:2.2});
 cyl(-11.0,.72,8.6,.62,.12,m.wood,.62,24);cyl(-11.0,.35,8.6,.09,.72,m.gold);cyl(-11.0,.1,8.6,.38,.14,m.gold);cyl(-11.0,.82,8.6,.1,.16,m.glass,.14);cyl(-11.0,1.35,8.6,.035,1.05,m.gold);cyl(-11.0,1.98,8.6,.22,.28,m.light,.22);cyl(-11.0,1.82,8.6,.3,.08,m.gold,.3);
 collisions.push({x:-11.0,z:8.6,w:1.4,d:1.4});
 for(const z of [-4.6,5.2]){box(-16.72,2.85,z,.06,1.7,2.5,m.gold);box(-16.67,2.85,z,.035,1.4,2.2,m.card);box(-16.64,2.85,z,.03,1.05,1.85,m.cloth)}
 for(const z of [-7.6,7.6]){cyl(-16.55,3.2,z,.12,.2,m.light,.12);box(-16.62,3.2,z,.16,.12,.12,m.gold)}
 for(const x of [-11.4,-14.2]){for(let s=0;s<4;s++){box(x,.55+s*.82,-9.55,2.2,.09,.5,m.wood);for(let b=0;b<8;b++)box(x-.9+b*.26,.9+s*.82,-9.55,.19,.5+((b+s)%3)*.08,.34,[m.red,m.green,m.cardback,m.gold][(b+s)%4])}box(x,2.0,-9.82,2.3,3.5,.12,m.wood)}
 // 东侧「茶歇间」：地毯、茶柜、展示柜、小圆桌、绿植与挂画。
 box(12.7,.025,1.0,5.8,.035,6.2,m.cloth);box(12.7,.05,1.0,5.3,.03,5.7,m.green);
 box(15.4,.72,1.3,.95,1.44,4.8,m.wood);box(15.4,1.5,1.3,1.12,.12,5.0,m.floor);for(const z of [-1.05,3.65])box(15.4,.78,z,1.02,1.56,.18,m.gold);
 collisions.push({x:15.4,z:1.3,w:1.25,d:5.0});
 for(let i=0;i<6;i++){const z=-.7+i*.8;cyl(15.3,1.62,z,.09,.12,m.card,.11,12);cyl(15.3,1.56,z,.13,.025,m.gold,.13,12);if(i%2)cyl(15.55,1.8,z,.07,.42,m.glass,.05,10)}
 box(12.6,.9,-6.6,2.0,1.8,.55,m.wood);box(12.6,1.84,-6.6,2.12,.1,.62,m.gold);for(let i=0;i<4;i++){cyl(11.85+i*.5,2.08,-6.6,.14,.38,[m.red,m.green,m.cardback,m.gold][i],.1,12);cyl(11.85+i*.5,2.29,-6.6,.1,.06,m.gold,.1,10)}
 collisions.push({x:12.6,z:-6.6,w:2.2,d:.8});
 cyl(12.4,.72,8.4,.58,.12,m.wood,.58,24);cyl(12.4,.36,8.4,.09,.72,m.gold);cyl(12.4,.1,8.4,.36,.14,m.gold);cyl(12.4,1.4,8.4,.03,.12,m.light,.03,8);for(const dx of [-1.05,1.05]){box(12.4+dx,.46,8.4,.55,.08,.55,m.cloth);for(const dz of [-.2,.2])cyl(12.4+dx,.23,8.4+dz,.035,.46,m.wood,.035,8)}
 collisions.push({x:12.4,z:8.4,w:1.35,d:1.35},{x:11.35,z:8.4,w:.65,d:.65},{x:13.45,z:8.4,w:.65,d:.65});
 for(const [px,pz] of [[10.2,9.9],[15.2,9.9],[10.2,-9.0]]){cyl(px,.32,pz,.3,.62,m.red,.24,14);for(let k=0;k<5;k++){const a=k*Math.PI*2/5;const sg=new T.SphereGeometry(.34,10,8);add(sg,m.green,px+Math.sin(a)*.22,1.0+(k%2)*.22,pz+Math.cos(a)*.22)}}
 collisions.push({x:10.2,z:9.9,w:.6,d:.6},{x:15.2,z:9.9,w:.6,d:.6});
 for(const z of [-4.6,5.2]){box(16.72,2.85,z,.06,1.7,2.5,m.gold);box(16.67,2.85,z,.035,1.4,2.2,m.card);box(16.64,2.85,z,.03,1.05,1.85,m.mirror)}
 for(const z of [-7.6,7.6]){cyl(16.55,3.2,z,.12,.2,m.light,.12);box(16.62,3.2,z,.16,.12,.12,m.gold)}
}
function detail(m,def){
 if(['archive','court'].includes(def.layout)){for(const x of [5.4,7.2])for(let shelf=0;shelf<4;shelf++){box(x,.45+shelf*.85,-6.8,1.5,.1,.6,m.wood);for(let b=0;b<9;b++)box(x-.6+b*.15,.77+shelf*.85,-6.8,.11,.55+((b*7)%3)*.06,.34,[m.red,m.green,m.cardback][b%3])}}
 if(def.layout==='court'){box(0,.3,-6.5,5.5,.6,2.3,m.wood);box(0,1,-6.5,3.6,.8,1.1,m.wood);box(0,1.45,-6.5,4,.12,1.3,m.gold);collisions.push({x:0,z:-6.5,w:5.5,d:2.3})}
 if(['council','observatory','chess'].includes(def.layout)){for(const x of [-6,6]){cyl(x,.2,3,.65,.35,m.wood);torus(x,1.6,3,.75,.035,m.gold,Math.PI/3);torus(x,1.6,3,.61,.025,m.gold,0);cyl(x,1,3,.065,1.6,m.gold);for(let i=0;i<8;i++){const a=i*Math.PI/4;cyl(x+Math.sin(a)*.75,1.6+Math.cos(a)*.75,3,.035,.04,m.light)}}}
 if(def.layout==='mirror'){for(const x of [-6,6]){box(x,2.1,-5,2.3,3.7,.2,m.gold);box(x,2.1,-4.88,2.1,3.5,.025,m.mirror);box(x,2.1,-4.86,.035,3.5,.035,m.gold)}}
 if(def.layout==='bridge'){for(const x of [-6.2,6.2]){box(x,.08,3,2.4,.16,9,m.wood);for(const y of [.45,1.1])for(const a of [-1,1])box(x+a*1.1,y,3,.05,.06,9,m.gold)}}
 if(def.layout==='feast'){for(let i=0;i<12;i++){const x=(i%2?1:-1)*(4.8+(i%3)*.36),z=-6+Math.floor(i/2)*2.4;box(x,.08,z,.65,.12,.4,m.wood,i*.7);cyl(x,.28,z,.04,.32,m.candle);cyl(x,.48,z,.027,.08,m.light,0,8)}}
}
function build(id){
 active=SCENES[id]?id:'hall';const def=SCENES[active];group=new T.Group();scene.add(group);collisions=[];actors=[];hotspots=[];batch=new Map();
 const wood=tex('wood'),cloth=tex('cloth');const m={wood:mat(def.wood,{map:wood}),floor:mat(def.wood,{map:wood,color:new T.Color(def.wood).multiplyScalar(1.25)}),wall:mat(0x17252e),ceiling:mat(0x111c25),gold:mat(0xac8e59,{metalness:.7,roughness:.32}),cloth:mat(def.cloth,{map:cloth}),card:mat(0xe6d9bb),cardback:mat(0x1a2c42),glass:mat(0x526e7b,{metalness:.5,roughness:.25}),green:mat(0x37564e,{metalness:.35}),red:mat(0x7b3843),candle:mat(0xe5cba7),light:mat(def.glow,{emissive:def.glow,emissiveIntensity:2}),mirror:mat(0x64808d,{metalness:1,roughness:.08})};wallMat=m.wall;ceilMat=m.ceiling;syncShellColors(theme);
 actorFrameMat=mat(0x1b2a36,{roughness:.62,metalness:.22});actorBaseMat=mat(0xa8874f,{roughness:.4,metalness:.55});
 architecture(m,def);interiors(m,def);table(m,def);detail(m,def);finishBatch();
 const lights=LIGHTING[theme]||LIGHTING.bright;const day=theme==='bright';
 scene.background=new T.Color(lights.bg);scene.fog=new T.FogExp2(lights.fog,day?.005:.018);
 ambientLight=new T.AmbientLight(0xffffff,day?.74:.3);scene.add(ambientLight);
 hemiLight=new T.HemisphereLight(day?0xffffff:0x9fc9dc,day?0xdccbb5:0x3a2a1c,lights.hemi);scene.add(hemiLight);keyLight=new T.DirectionalLight(day?0xfff7ea:0xd2e4ff,lights.key);keyLight.position.set(6,13,5);scene.add(keyLight);
 lampLight=new T.PointLight(def.glow,lights.lamp,24,2);lampLight.position.set(0,4.2,1);scene.add(lampLight);fillLight=new T.PointLight(day?0xffffff:0x5bb7d0,lights.fill,22,2);fillLight.position.set(0,4.2,-6.5);scene.add(fillLight);
 if(renderer)renderer.toneMappingExposure=lights.exposure;
 const values=new Float32Array(170*3);for(let i=0;i<values.length;i+=3){values[i]=Math.sin(i*45.31)*8;values[i+1]=.3+(Math.cos(i*7.2)+1)*2.5;values[i+2]=Math.sin(i*2.43)*10}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(values,3));const pm=new T.PointsMaterial({color:0xcbdce7,size:.022,transparent:true,opacity:.4,depthWrite:false});resources.add(g);resources.add(pm);particles=new T.Points(g,pm);group.add(particles);
 // All seven paper figures inhabit the world. The selected opponent faces the table.
 const ids=['deepseek','chatgpt','claude','gemini','qianwen','zhipu','grok'];
 ids.forEach((name,i)=>{const a=(i/7)*Math.PI*1.55-Math.PI*.77;const x=name==='claude'?-3.6:Math.sin(a)*6.3,z=name==='claude'?-8.2:Math.cos(a)*-5.5;addActor(name,x,z,name==='claude'?3.85:3.55);hotspots.push({type:'character',id:name,x,z,label:'与 '+(window.DeepseaContent?.characters[name]?.name||name)+' 对话'})});
  const exploreEvents=[{id:'tide-glass',label:'拾取潮纹玻璃',title:'潮纹玻璃',text:'温热的蓝色玻璃映出远方潮汐。',reward:{kind:'insight',amount:1}},{id:'drift-token',label:'拾取漂流筹码',title:'漂流筹码',text:'木缝里藏着一枚尚未褪色的筹码。',reward:{kind:'tokens',amount:2}},{id:'quiet-current',label:'聆听静潮回响',title:'静潮回响',text:'短暂的静潮让你恢复了一点耐心。',reward:{kind:'resolve',amount:1}},{id:'morning-ledger',label:'翻到晨光账页',title:'晨光账页',text:'账本停在昨夜未写完的一行，旁边压着几枚备用筹码。',reward:{kind:'tokens',amount:3}},{id:'white-harbor',label:'拾起白港贝壳',title:'白港贝壳',text:'窗外白色天光落在贝壳上，你的思路忽然清晰。',reward:{kind:'insight',amount:2}},{id:'calm-teacup',label:'端起温茶',title:'温茶定心',text:'茶歇间留着一只温热的杯子，喝完后心跳慢了下来。',reward:{kind:'resolve',amount:2}}];
  sceneEvent=exploreEvents[Math.floor(Math.random()*exploreEvents.length)];eventConsumed=false;const eventSide=Math.random()<.5?-1:1;hotspots.push({type:'event',eventKey:sceneEvent.id,...sceneEvent,x:eventSide*12.2,z:3.5});
  const seatCount=['salon','observatory','council','feast'].includes(def.layout)?6:4,seatRx=['salon','observatory','council'].includes(def.layout)?3.4:def.layout==='feast'?2.3:3.4,seatRz=['salon','observatory','council'].includes(def.layout)?3.4:def.layout==='feast'?3.6:2.8;for(let i=0;i<seatCount;i++){const a=i/seatCount*Math.PI*2;hotspots.push({type:'chair',id:String(i),x:Math.sin(a)*seatRx,z:Math.cos(a)*seatRz,label:'坐下休息'})}
  hotspots.push({type:'table',id:active==='hall'?'classic':active,x:0,z:3.8,label:'入座 · '+def.name},{type:'archive',id:'journal',x:7,z:7.5,label:'查看航海手记与物品'},{type:'door',id:'hall',x:0,z:10.8,label:'选择另一间厅室'});
 sign('航 海 手 记',7,1.8,8.5,1.8);box(7,.8,8.5,1.4,1.6,.5,m.wood);finishBatch();
 config.onScene?.(active,def);drawMap();return {faces:group.children.filter(x=>x.isMesh).reduce((a,x)=>a+(x.geometry.index?.count||x.geometry.attributes.position?.count||0)/3,0),batches:group.children.length};
}
let actorFrameMat=null,actorBaseMat=null,wallMat=null,ceilMat=null;
// 白昼主题下墙面与天花提亮，让四周与窗外呈现白天；夜间主题恢复深色。
function syncShellColors(name){const day=name==='bright';if(wallMat)wallMat.color.set(day?0x5d7d93:0x17252e);if(ceilMat)ceilMat.color.set(day?0xa9c2d2:0x111c25)}
function addActor(id,x,z,height){
 // 人物立牌保持修长竖向比例；四周不添加背板或底座，透明区域直接透出酒馆背景。
 const width=height*0.62;
 const g=new T.PlaneGeometry(width,height);resources.add(g);const material=new T.MeshBasicMaterial({transparent:true,alphaTest:.06,side:T.DoubleSide,depthWrite:false,color:0xffffff});resources.add(material);
 const mesh=new T.Mesh(g,material);mesh.position.set(x,height/2+.05,z);group.add(mesh);
 const bg=new T.PlaneGeometry(width+.18,height+.14);resources.add(bg);const back=new T.Mesh(bg,actorFrameMat);
 const bgeo=new T.BoxGeometry(width*.88,.14,.42);resources.add(bgeo);const base=new T.Mesh(bgeo,actorBaseMat);
 actors.push({id,mesh,back,base});syncActorExtras({id,mesh,back,base});
 let t=images.get(id);if(t){material.map=t;material.needsUpdate=true}else if(config.art){new T.TextureLoader().load(config.art(id),t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=renderer?Math.min(4,renderer.capabilities.getMaxAnisotropy()):1;images.set(id,t);if(!dead){material.map=t;material.needsUpdate=true}},undefined,()=>{})}
}
function syncActorExtras(a){
 const angle=a.mesh.rotation.y;
 a.back.position.set(a.mesh.position.x-Math.sin(angle)*.055,a.mesh.position.y,a.mesh.position.z-Math.cos(angle)*.055);a.back.rotation.y=angle;
 a.base.position.set(a.mesh.position.x,.08,a.mesh.position.z);a.base.rotation.y=angle;
}
function clear(){
 if(!scene)return;scene.clear();for(const r of resources)r.dispose?.();resources.clear();batch.clear();
}
function enter(id='hall',opts={}){
 if(!supported)return false;const wanted=SCENES[id]?id:'hall';const rebuild=wanted!==active||!group;
 seated=null;seatReturn=null;view=opts.view||'walk';if(rebuild){clear();build(wanted)}
 if(view==='walk'){const p=opts.position;position={x:Number.isFinite(p?.x)?Math.max(-16,Math.min(16,p.x)):0,z:Number.isFinite(p?.z)?Math.max(-9,Math.min(11,p.z)):8};look={yaw:Number.isFinite(p?.yaw)?p.yaw:0,pitch:0};if(hit(position.x,position.z)){position={x:0,z:8}}}
 else{position={x:0,z:5.3};look={yaw:0,pitch:-.1}}
 const selected=['deepseek','chatgpt','claude','gemini','qianwen','zhipu','grok'][opts.host||0];
 // 桌边议席站在桌后；长桌(荒宴)与圆桌向外让出桌沿，避免人物平面穿入桌面或桌面摆件。
 const def=SCENES[active],roundTable=['salon','observatory','council'].includes(def.layout);
 const actorZ=view==='table'?(def.layout==='feast'?-4.05:roundTable?-3.7:-2.9):0;
 for(const a of actors){
  const h=a.mesh.geometry.parameters.height,show=view==='walk'||a.id===selected;
  a.mesh.visible=show;a.back.visible=show&&view==='walk';a.base.visible=show&&view==='walk';
  if(view==='table'&&a.id===selected){a.mesh.position.set(0,h/2+.05,actorZ);a.mesh.rotation.y=0}
  else if(view==='walk'){const spot=hotspots.find(x=>x.id===a.id);a.mesh.position.set(spot.x,h/2+.05,spot.z);a.mesh.rotation.y=0;syncActorExtras(a)}
 }
 config.onStatus?.(supported?'ready':'fallback');updateCamera(0);return true;
}
function hit(x,z){return x< -16||x>16||z< -9.1||z>11.4||collisions.some(c=>Math.abs(x-c.x)<c.w/2+.22&&Math.abs(z-c.z)<c.d/2+.22)||(view==='walk'&&actors.some(a=>Math.hypot(x-a.mesh.position.x,z-a.mesh.position.z)<.5))}
function updateCamera(dt){
 if(view==='walk'&&!blocked){let dx=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+move.x,dz=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-move.y;const len=Math.hypot(dx,dz);if(len>1){dx/=len;dz/=len}const speed=(keys.has('ShiftLeft')?5:3.4)*dt;const nx=position.x+(dx*Math.cos(look.yaw)-dz*Math.sin(look.yaw))*speed,nz=position.z+(-dx*Math.sin(look.yaw)-dz*Math.cos(look.yaw))*speed;
  if(!hit(nx,position.z))position.x=nx;if(!hit(position.x,nz))position.z=nz;
  if(len){config.onMove?.({scene:active,x:position.x,z:position.z,yaw:look.yaw});drawMap()}
 }
 camera.position.set(position.x,view==='table'?2.8:view==='seated'?1.38:1.7,position.z);camera.rotation.order='YXZ';camera.rotation.set(view==='table'?-.15:look.pitch,look.yaw,0);
 for(const a of actors){a.mesh.rotation.y=Math.atan2(camera.position.x-a.mesh.position.x,camera.position.z-a.mesh.position.z);if(view==='walk'&&a.mesh.visible)syncActorExtras(a)}
 if(view==='walk'&&!blocked){let best=null,dist=2.65;for(const h of hotspots){const d=Math.hypot(h.x-position.x,h.z-position.z);if(d<dist){best=h;dist=d}}if(best!==near){near=best;config.onNear?.(near)}}else if(near){near=null;config.onNear?.(null)}
}
function animate(t){if(dead)return;raf=requestAnimationFrame(animate);const dt=Math.min(.06,(t-last)/1000||.016);last=t;if(document.hidden)return;elapsed+=dt;
 updateCamera(dt);if(particles&&!reduced())particles.rotation.y=Math.sin(elapsed*.04)*.03;
 renderer.render(scene,camera);
}
function mapLayout(id=active){const def=SCENES[id]||SCENES.hall,rooms=[{id:'main',x:0,z:.5,w:17.6,d:21}],side={tavern:[8.2,11],council:[9,13],duel:[7,9],chess:[7,8],bridge:[6.5,17],court:[8,11],salon:[9,12],observatory:[8,13],archive:[8,11],mirror:[7.5,9],feast:[8.5,16]};const [w]=side[def.layout]||[8.2,11];rooms.push({id:'west',x:-12.8,z:.65,w,d:21.3},{id:'east',x:12.8,z:.65,w,d:21.3});if(['chess','observatory'].includes(def.layout)){rooms.push({id:'northwest',x:-9,z:-7.1,w:5.2,d:4.2},{id:'northeast',x:9,z:-7.1,w:5.2,d:4.2})}else if(['court','archive'].includes(def.layout))rooms.push({id:'archive',x:0,z:-7.7,w:7,d:4.6});else if(def.layout==='feast')rooms.push({id:'banquet-wing',x:0,z:8.7,w:7.8,d:3.6});return {id,name:def.name,layout:def.layout,rooms,door:{x:0,z:10.8}}}
 function drawMap(){if(!mapOpen||!mapCanvas)return;const now=Date.now();if(now-mapLastDraw<100)return;mapLastDraw=now;const c=mapCanvas.getContext('2d');if(!c)return;const w=mapCanvas.width,h=mapCanvas.height;c.clearRect(0,0,w,h);c.fillStyle='#081823';c.fillRect(0,0,w,h);const data=mapLayout();const sx=7,sz=7,px=x=>w/2+x*sx,py=z=>14+(z+10)*sz;c.lineWidth=2;c.strokeStyle='#9cc4c6';c.fillStyle='#29464d';for(const r of data.rooms){const x=px(r.x-r.w/2),y=py(r.z-r.d/2),rw=r.w*sx,rh=r.d*sz;c.fillRect(x,y,rw,rh);c.strokeRect(x,y,rw,rh)}c.strokeStyle='#d4b878';c.lineWidth=3;c.beginPath();c.moveTo(px(0),py(7));c.lineTo(px(0),py(data.door.z));c.stroke();c.fillStyle='#f2ce82';c.fillRect(px(data.door.x)-5,py(data.door.z)-4,10,8);for(const h of hotspots){if(h.type==='event'){c.fillStyle='#f1c75b';c.beginPath();c.arc(px(h.x),py(h.z),5,0,Math.PI*2);c.fill()}}c.fillStyle='#fff';c.beginPath();c.arc(px(position.x),py(position.z),5,0,Math.PI*2);c.fill();c.strokeStyle='#fff';c.beginPath();c.moveTo(px(position.x),py(position.z));c.lineTo(px(position.x)-Math.sin(look.yaw)*11,py(position.z)-Math.cos(look.yaw)*11);c.stroke()}
 function toggleMap(force){mapOpen=force===undefined?!mapOpen:!!force;if(mapPanel)mapPanel.hidden=!mapOpen;if(mapButton){mapButton.setAttribute('aria-expanded',String(mapOpen));mapButton.textContent=mapOpen?'关闭地图':'地图 · M'}drawMap();return mapOpen}
 function createMapUi(){if(!document.body||document.getElementById('world-map-toggle'))return;mapButton=document.createElement('button');mapButton.id='world-map-toggle';mapButton.type='button';mapButton.className='btn world-map-toggle';mapButton.textContent='地图 · M';mapButton.setAttribute('aria-expanded','false');mapButton.setAttribute('aria-controls','world-map-panel');mapPanel=document.createElement('section');mapPanel.id='world-map-panel';mapPanel.className='world-map-panel';mapPanel.hidden=true;const title=document.createElement('strong');title.textContent='厅室地图';mapCanvas=document.createElement('canvas');mapCanvas.width=320;mapCanvas.height=210;mapCanvas.setAttribute('aria-label','当前厅室与玩家位置地图');const legend=document.createElement('small');legend.textContent='白点：你的位置　门：场景出口　黄点：探索事件';mapPanel.append(title,mapCanvas,legend);document.body.append(mapButton,mapPanel);mapButton.addEventListener('click',()=>toggleMap());mapPanel.addEventListener('click',e=>{if(e.target===mapPanel)toggleMap(false)})}
 function resize(){if(!renderer)return;const w=window.innerWidth,h=window.innerHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(w,h,false)}
function sit(id){if(!supported||blocked||view!=='walk'||seated!==null)return false;const h=hotspots.find(x=>x.type==='chair'&&x.id===String(id));if(!h||Math.hypot(h.x-position.x,h.z-position.z)>2.65)return false;seatReturn={position:{...position},yaw:look.yaw,pitch:look.pitch};seated=h.id;position={x:h.x,z:h.z};look={yaw:Math.atan2(h.x,h.z),pitch:0};keys.clear();move={x:0,y:0};view='seated';near=null;config.onNear?.(null);updateCamera(0);drawMap();return true}
 function stand(){if(seated===null)return false;view='walk';seated=null;if(seatReturn){position=seatReturn.position;look.yaw=seatReturn.yaw;look.pitch=seatReturn.pitch;seatReturn=null}updateCamera(0);drawMap();return true}
 function consumeEvent(eventKey){if(eventConsumed||!sceneEvent||sceneEvent.id!==eventKey)return false;eventConsumed=true;hotspots=hotspots.filter(h=>!(h.type==='event'&&h.eventKey===eventKey));if(near?.type==='event'){near=null;config.onNear?.(null)}return true}
 function interact(){if(!blocked&&view==='walk'&&near)config.onInteract?.(near)}
function setLighting(name){
 if(!LIGHTING[name])return false;theme=name;const l=LIGHTING[name],day=name==='bright';syncShellColors(name);if(scene){scene.background=new T.Color(l.bg);scene.fog=new T.FogExp2(l.fog,day?.005:.018)}
 if(ambientLight)ambientLight.intensity=day?.74:.3;if(hemiLight){hemiLight.intensity=l.hemi;hemiLight.color.set(day?0xffffff:0x9fc9dc);hemiLight.groundColor.set(day?0xdccbb5:0x3a2a1c)}if(keyLight){keyLight.intensity=l.key;keyLight.color.set(day?0xfff7ea:0xd2e4ff)}if(lampLight)lampLight.intensity=l.lamp;if(fillLight){fillLight.intensity=l.fill;fillLight.color.set(day?0xffffff:0x5bb7d0)}
 if(renderer)renderer.toneMappingExposure=l.exposure;return true;
}
function init(opts={}){
 config=opts;if(!T||(!window.WebGLRenderingContext&&!window.WebGL2RenderingContext)){config.onStatus?.('fallback');return false}
 const canvas=document.getElementById('world3d');if(!canvas)return false;
 try{renderer=new T.WebGLRenderer({canvas,antialias:(window.devicePixelRatio||1)<2,alpha:false,powerPreference:'high-performance'});renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14;scene=new T.Scene();camera=new T.PerspectiveCamera(62,1,.08,70);supported=true;resize();build('hall');enter('hall');createMapUi();document.body.classList.add('webgl-ready');raf=requestAnimationFrame(animate)}
 catch(error){supported=false;canvas.hidden=true;config.onStatus?.('fallback');return false}
 window.addEventListener('resize',resize);window.addEventListener('blur',()=>{keys.clear();move={x:0,y:0};drag=null});
 document.addEventListener('keydown',e=>{if(e.code==='KeyM'&&!e.target.closest?.('input,textarea,select')){e.preventDefault();toggleMap()}if(blocked||view!=='walk'||e.target.closest?.('input,textarea,select'))return;if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){keys.add(e.code);e.preventDefault()}if(e.code==='KeyE'){e.preventDefault();interact()}});
 document.addEventListener('keyup',e=>keys.delete(e.code));
 canvas.addEventListener('pointerdown',e=>{if(blocked||!['walk','seated'].includes(view))return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||blocked)return;look.yaw-=(e.clientX-drag.x)*.004;look.pitch=Math.max(-1,Math.min(.8,look.pitch-(e.clientY-drag.y)*.003));drag.x=e.clientX;drag.y=e.clientY;config.onMove?.({scene:active,x:position.x,z:position.z,yaw:look.yaw})});
 const end=e=>{if(drag?.id===e.pointerId)drag=null};canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();supported=false;config.onStatus?.('lost')});canvas.addEventListener('webglcontextrestored',()=>{location.reload()});config.onStatus?.('ready');return true;
}
window.DeepseaWorld={SCENES,init,enter,interact,toggleMap,mapLayout,sit,stand,consumeEvent,get seated(){return seated},setLighting,get theme(){return theme},setBlocked(value){blocked=!!value;if(blocked){keys.clear();move={x:0,y:0};drag=null}},move(x,y){move={x:Math.max(-1,Math.min(1,x)),y:Math.max(-1,Math.min(1,y))}},get position(){return {...position,yaw:look.yaw,scene:active}},get supported(){return supported},dispose(){dead=true;cancelAnimationFrame(raf);clear();for(const t of images.values())t.dispose();mapButton?.remove();mapPanel?.remove();mapButton=null;mapPanel=null;mapCanvas=null;renderer?.dispose();window.removeEventListener('resize',resize)},emit(p){config.onMove?.(p)},_test:{hit,build(id){scene=new T.Scene();return build(id)},LIGHTING,setLighting,get collisions(){return collisions},get actors(){return actors},get hotspots(){return hotspots},get sceneEvent(){return sceneEvent}}};
})();
