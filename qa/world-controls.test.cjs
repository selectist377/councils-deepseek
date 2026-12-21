'use strict';
// Real scene/camera/control logic with only the GPU renderer replaced.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {JSDOM}=require('jsdom'),THREE=require('../vendor/three.min.js');
const dom=new JSDOM('<body><canvas id="world3d"></canvas></body>',{pretendToBeVisual:true});
const w=dom.window,d=w.document,ctx=new Proxy({},{get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
w.HTMLCanvasElement.prototype.getContext=()=>ctx;w.HTMLCanvasElement.prototype.setPointerCapture=()=>{};
let tick,renderedCamera,now=0;const frame=(delta=16)=>tick(now+=delta);
class Renderer{constructor(){this.capabilities={getMaxAnisotropy:()=>1}}setPixelRatio(){}setSize(){}render(s,c){renderedCamera=c}dispose(){}}
w.THREE={...THREE,WebGLRenderer:Renderer};w.WebGLRenderingContext=function(){};
const sandbox=vm.createContext({window:w,document:d,console,Math,Float32Array,Map,Set,Date,requestAnimationFrame:f=>(tick=f,1),cancelAnimationFrame(){}});
vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../src/world.js'),'utf8'),sandbox);
const W=w.DeepseaWorld;assert(W.init());frame();assert.equal(renderedCamera.position.y,1.7);
for(const id of Object.keys(W.SCENES)){
 W.enter(id,{view:'walk',position:{x:0,z:4.8,yaw:.1}});frame();
 for(const a of W._test.actors)assert(Math.abs(a.mesh.position.y-a.mesh.geometry.parameters.height/2-.05)<1e-9,'standing figure keeps feet above floor');
 const claude=W._test.actors.find(a=>a.id==='claude');assert.equal(claude.mesh.position.x,-3.6);assert.equal(claude.mesh.position.z,-8.2);
 assert(!W._test.collisions.some(c=>!c.chair&&Math.abs(c.x-claude.mesh.position.x)<c.w/2&&Math.abs(c.z-claude.mesh.position.z)<c.d/2),'Claude center clears furniture');
 assert(!W.sit('missing'));assert(!W.sit('2'),'far chair rejected');
 const before={...W.position};assert(W.sit('0'),'near chair can be seated');frame();assert.equal(W.seated,'0');assert.equal(renderedCamera.position.y,1.38);assert.equal(W.position.z,W._test.hotspots.find(h=>h.type==='chair'&&h.id==='0').z);
 const forward=new THREE.Vector3(0,0,-1).applyEuler(renderedCamera.rotation),toTable=new THREE.Vector3(-W.position.x,0,-W.position.z).normalize();assert(forward.dot(toTable)>.99,'seated camera faces table');
 const sitting={...W.position};W.move(1,1);frame();assert.deepEqual({...W.position},sitting,'seated movement is blocked');
 assert(W.stand());assert.deepEqual({...W.position},before);frame();assert.equal(renderedCamera.position.y,1.7);assert.equal(W.seated,null);assert(!W.stand());
 W.enter(id,{view:'table'});assert(!W.sit('0'));W.enter(id,{view:'walk',position:{x:0,z:8,yaw:0}});W.move(0,-1);frame(1000);assert(W.position.z<8&&W.position.z>7.7,'walk movement advances at bounded delta');W.move(0,0);
}
W.dispose();dom.window.close();console.log('WORLD CONTROLS: 12 scenes, Claude placement/feet, real sit/stand height, facing, distance guards and movement passed. Renderer mocked; no GPU claim.');
