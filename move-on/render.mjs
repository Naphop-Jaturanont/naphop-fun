import {W,H,TOP,STAGES} from './levels.mjs?v=4';
import {clamp,HALF,STAND,CROUCH} from './engine.mjs?v=4';
import {frameCamera} from './camera.mjs?v=4.2';
import {paintAtmosphere,paintSurface,paintPortal} from './art.mjs?v=4';
const touchMedia=typeof matchMedia==='function'?matchMedia('(pointer:coarse), (max-width:760px), ((max-width:1000px) and (max-height:500px))'):null;
const portraitMedia=typeof matchMedia==='function'?matchMedia('(orientation:portrait)'):null;
const hash=(a,b=0)=>{const n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)};
const tint=(hex,f)=>{let v=hex.slice(1);const a=[0,2,4].map(i=>clamp(Math.round(parseInt(v.slice(i,i+2),16)*f),0,255));return 'rgb('+a.join(',')+')'};
const poly=(c,pts,fill,stroke)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.stroke()}};
const line=(c,x,y,x2,y2,color,w=1)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()};
function heart(c,x,y,r,fill){c.beginPath();c.moveTo(x,y+r*.9);c.bezierCurveTo(x-r*1.45,y-r*.05,x-r*.82,y-r*1.05,x,y-r*.4);c.bezierCurveTo(x+r*.82,y-r*1.05,x+r*1.45,y-r*.05,x,y+r*.9);c.fillStyle=fill;c.fill()}
function branch(c,x,y,len,angle,width,seed,depth){const x2=x+Math.cos(angle)*len,y2=y+Math.sin(angle)*len;line(c,x,y,x2,y2,'#080610',width);if(depth>0){branch(c,x2,y2,len*.62,angle-.48-hash(seed,1)*.18,width*.55,seed+4,depth-1);branch(c,x2,y2,len*.54,angle+.56,width*.55,seed+9,depth-1)}}
export class Renderer{
 constructor(canvas){this.canvas=canvas;this.c=canvas.getContext('2d');this.w=0;this.h=0;this.dpr=1;this.cam=-240;this.camX=0;this.shake=0;this.particles=[];this.menuTime=0;this.rings=[];this.trails=[];this.squash=0;this.flash=0;this.flashColor='#ffffff';this.stageWave=0;this.stageColor='#c9a2fe';this.trailAt=0}
 resize(){const r=this.canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);if(this.w!==r.width||this.h!==r.height||this.dpr!==dpr){this.w=r.width;this.h=r.height;this.dpr=dpr;this.canvas.width=Math.round(this.w*dpr);this.canvas.height=Math.round(this.h*dpr)}}
 resetEffects(){this.particles=[];this.rings=[];this.trails=[];this.squash=0;this.flash=0;this.stageWave=0;this.shake=0;this.trailAt=0}
 stagePulse(i){this.stageWave=1;this.stageColor=STAGES[i].light}
 winPulse(){this.flash=1;this.flashColor='#f0edb0'}
 spark(x,y,color,n,spread=1,lift=1,kind='dust',seed=0){
  for(let j=0;j<n;j++){const life=.25+hash(j,seed+4)*.5;this.particles.push({x,y,vx:(hash(j,seed)-.5)*230*spread,vy:(hash(j,seed+8)*175+25)*lift,life,max:life,color,kind,size:2+hash(j,seed+9)*4})}
  if(this.particles.length>180)this.particles.splice(0,this.particles.length-180)
 }
 ring(x,y,color,r=15){this.rings.push({x,y,color,r,life:.52,max:.52});if(this.rings.length>14)this.rings.shift()}
 footstep(g,reduced){if(reduced)return;const p=g.p;this.spark(p.x-p.face*8,p.y+2,STAGES[g.stage()].light,3,.45,.25,'dust',g.t*9)}
 react(g,ev,reduced){
  const p=g.p,col=STAGES[g.stage()].light;const type=ev.type,x=ev.x??p.x,y=ev.y??p.y;
  if(type==='jump'){this.squash=-.085;if(!reduced){this.spark(x,y+3,col,11,.8,.42,'dust',g.t*30);this.ring(x,y+2,col,12)}}
  if(type==='land'){this.squash=.18;if(!reduced){this.shake=Math.max(this.shake,3.8);this.spark(x,y+2,col,12,1,.38,'dust',g.t*31);this.ring(x,y+2,col,13)}}
  if(type==='heart'){if(!reduced){this.spark(x,y+28,'#ffacc8',26,1.1,.95,'heart',g.t*41);this.ring(x,y+24,'#f9add1',15)}this.flash=.23;this.flashColor='#e684ac'}
  if(type==='fake'){if(!reduced){this.spark(x,y,'#e78bb9',19,1.1,.31,'spark',g.t*27);this.ring(x,y,'#eab7db',16)}this.flash=.15;this.flashColor='#b76bb1'}
  if(type==='crack'){if(!reduced){this.spark(x,y-4,'#ba75df',26,1.5,.32,'shard',g.t*30);this.shake=5;this.ring(x,y,'#bd8be8',18)}}
  if(type==='switch'||type==='torch'){if(!reduced){this.spark(x,y+17,type==='torch'?'#fdd58a':'#a6f5bd',18,.8,.7,'spark',g.t*31);this.ring(x,y+20,type==='torch'?'#f9c56d':'#a4f3c7',20)}}
  if(type==='overload'){this.flash=.48;this.flashColor='#ef8e62';if(!reduced){this.spark(x+p.face*18,y+30,'#ffbb72',26,1.05,.75,'spark',g.t*23);this.shake=5}}
  if(type==='death'){this.flash=.8;this.flashColor='#c93b61';if(!reduced)this.shake=10}
  if(type==='born'){if(!reduced){this.spark(p.x,p.y+25,'#c5adf0',23,1,.8,'spark',g.t*29);this.ring(p.x,p.y+22,'#d1baff',19)}}
 }
 draw(g,dt,menu=false,reduced=false,lang='th'){
  this.resize();if(!this.w||!this.h)return;const c=this.c,d=this.dpr,w=this.w,h=this.h,stage=menu?0:g.stage(),color=STAGES[stage],p=g.p;
  this.menuTime+=dt;this.squash*=Math.pow(.006,dt);this.flash*=Math.pow(.045,dt);this.stageWave*=Math.pow(.026,dt);c.setTransform(d,0,0,d,0,0);
  const sky=c.createLinearGradient(0,0,w*.2,h);sky.addColorStop(0,tint(color.bg,1.22));sky.addColorStop(.65,color.bg);sky.addColorStop(1,'#080912');c.fillStyle=sky;c.fillRect(0,0,w,h);
  const touch=!!touchMedia?.matches,portrait=!!portraitMedia?.matches;
  const f=frameCamera({w,h,world:W,x:p.x,y:p.y,camX:this.camX,camY:this.cam,dt,touch,portrait,menu,reduced});
  const {scale,vw,vh,offsetX}=f;this.cam=f.camY;this.camX=f.camX;
  if(this.canvas.dataset&&Math.floor(this.menuTime*10)!==this.diagTick){this.diagTick=Math.floor(this.menuTime*10);this.canvas.dataset.playerX=f.screenX.toFixed(1);this.canvas.dataset.playerY=f.screenY.toFixed(1);this.canvas.dataset.playerHeight=((p.crouch?CROUCH:STAND)*scale).toFixed(1);this.canvas.dataset.viewWidth=vw.toFixed(1)}
  if(reduced)this.shake=0;else this.shake*=Math.pow(.006,dt);const shake=(hash(g.t*999)-.5)*this.shake;
  const xform=(x,y)=>[x,vh-(y-this.cam)];
  c.setTransform(scale*d,0,0,scale*d,(offsetX+shake)*d,0);
  // The environmental illustrations are cached and never affect collision geometry.
  paintAtmosphere(c,stage,this.cam,vh,vw,menu?this.menuTime:g.t,reduced);
  // Atmosphere particles are scenery only; physics and platform coordinates never change.
  if(!reduced){c.save();for(let j=0;j<32;j++){const x=(hash(j,stage)*W+(this.menuTime*(stage===1?14:stage===4?5:2)*(j%2?1:-1)))%W;let y=(hash(j,stage+17)*vh + this.menuTime*(stage===1?-23:stage===3?19:-5) + this.cam*.12)%vh;if(y<0)y+=vh;const rad=.7+hash(j,7)*1.4;c.globalAlpha=.12+hash(j,9)*.22;c.fillStyle=stage===1?'#ffb166':stage===4?'#dce29b':color.light;c.beginPath();c.arc((x+W)%W,y,rad,0,Math.PI*2);c.fill()}c.restore()}
  c.fillStyle='#04040c55';c.fillRect(-500,0,531,vh);c.fillRect(W-31,0,540,vh);
  line(c,31,0,31,vh,'#a48db525',2);line(c,W-31,0,W-31,vh,'#a48db525',2);
  const visible=y=>{const yy=xform(0,y)[1];return yy>-280&&yy<vh+120};
  // World levels: thin luminous seam, not checkpoints. Player can fall through below.
  for(let i=1;i<5;i++)if(visible(H*i)){const [,y]=xform(0,H*i);line(c,35,y+8,865,y+8,STAGES[i].light+'44',1);c.font='13px Georgia';c.fillStyle=STAGES[i].light+'80';c.textAlign='left';c.fillText(STAGES[i].name.toUpperCase(),49,y-24)}
  // Silent architectural landmarks anchor the route. Shapes echo the source map rather than uniform floating bars.
  for(const m of g.world.landmarks||[])if(visible(m.y)){
   const [x,y]=xform(m.x,m.y),st=STAGES[m.stage];c.save();c.globalAlpha=.27;c.strokeStyle=tint(st.stone,1.65);c.lineWidth=3;
   if(m.kind==='fracture'||m.kind==='mirror'||m.kind==='veil'){
    c.beginPath();c.arc(x,y-76,49,Math.PI,0);c.lineTo(x+49,y-13);c.lineTo(x-49,y-13);c.closePath();c.stroke();line(c,x,y-125,x,y-12,st.light+'39',2);line(c,x-49,y-78,x+49,y-78,st.light+'35',2);
    if(m.kind==='fracture'){poly(c,[[x-39,y-96],[x+6,y-76],[x-12,y-54],[x+34,y-22]],null,st.light+'88')}
   }else if(m.kind==='embers'||m.kind==='kiln'||m.kind==='scar'){
    const gx=x+(m.kind==='kiln'?0:42);poly(c,[[gx-76,y-8],[gx-65,y-115],[gx-19,y-145],[gx+52,y-119],[gx+76,y-8]],tint(st.stone,.95));c.strokeStyle='#f2a56d';c.lineWidth=3;c.beginPath();c.moveTo(gx+17,y-135);c.lineTo(gx-12,y-100);c.lineTo(gx+15,y-73);c.lineTo(gx-30,y-37);c.stroke()
   }else if(m.kind==='rail'||m.kind==='balance'||m.kind==='gate'){
    c.beginPath();c.arc(x,y-91,52,Math.PI,0);c.lineTo(x+52,y-7);c.moveTo(x-52,y-7);c.lineTo(x-52,y-91);c.stroke();for(let j=0;j<5;j++){const lx=x-42+j*21;line(c,lx,y-91,lx,y-10,st.light+'3b',1)}
   }else if(m.kind==='rain'||m.kind==='hollow'||m.kind==='beacon'){
    const rr=45;poly(c,[[x-rr,y-20],[x-rr,y-123],[x+rr,y-123],[x+rr,y-20]],'#141421',st.light+'45');for(let j=0;j<5;j++)line(c,x-rr+8+j*18,y-117,x-rr+8+j*18,y-24,st.light+'35',1)
   }else{
    for(let j=0;j<5;j++){const lx=x-45+j*19;line(c,lx,y-12,lx+Math.sin(j*2)*14,y-36-hash(j,m.y)*35,'#bbd69b',2);c.beginPath();c.ellipse(lx+Math.sin(j*2)*14,y-37-hash(j,m.y)*35,10,4,.45,0,Math.PI*2);c.fillStyle='#b6d48f';c.fill()}
   }c.restore()
  }
  for(const a of g.world.platforms){
   if(!visible(a.y)||a.brokenUntil>g.t)continue;
   const s=STAGES[a.stage],dist=Math.hypot(p.x-a.x,p.y-a.y),lit=g.lamp&&g.cool<=0;
   if(a.kind==='hidden'&&(!lit||(a.requiresRaise&&!g.raised)||dist>(g.raised?410:250)))continue;
   let [x,y]=xform(a.x-a.w/2,a.y),kind=a.kind,disclosed=kind==='fake'&&lit&&dist<(g.raised?385:114),shade=kind==='fake'?(disclosed?'#9c4b80':s.stone):kind==='break'?(a.stage===1?'#8e414e':'#5b4c72'):kind==='moving'?'#4084a3':kind==='hidden'?'#735e9b':s.stone;
   if(kind==='moving'){c.save();c.setLineDash([9,9]);line(c,a.baseX-a.dx-a.w/2,y+1,a.baseX+a.dx+a.w/2,y+1,'#8adef296',2);c.restore()}
   const shape=a.shape||'ledge',depth=24+(a.w%24)*.3,th=shape==='terrace'?33:shape==='stair'?28:shape==='altar'?29:shape==='ruin'?26:shape==='shard'?20:shape==='rail'?18:15;
   const alpha=kind==='fake'?(disclosed?.65:.88):1;c.save();c.globalAlpha=alpha;
   // Underfaces form terraces, broken masonry and suspended rails; top collision plane is clearly lit.
   if(shape==='ruin'||shape==='altar'){const n=shape==='altar'?2:3;for(let j=0;j<n;j++){const ww=Math.max(12,a.w/(n+2)),xx=x+10+j*(a.w-20-ww)/(n-1),hh=20+hash(j,a.y)*42;poly(c,[[xx,y+th-1],[xx+ww,y+th-1],[xx+ww*.84,y+th+hh],[xx+ww*.16,y+th+hh]],tint(shade,.55))}}
   if(shape==='terrace'||shape==='stair'){const n=shape==='stair'?3:2;for(let j=0;j<n;j++){const inset=j*13,yb=y+th+j*15;const ww=a.w-inset*2;if(ww>20){c.fillStyle=tint(shade,.65-j*.08);c.fillRect(x+inset,yb,ww,15);line(c,x+inset,yb+14,x+inset+ww,yb+14,tint(shade,1.06),1)}}}
   if(shape==='shard'){poly(c,[[x,y+th-2],[x+a.w,y+th-2],[x+a.w*.78,y+th+19],[x+a.w*.48,y+th+34],[x+a.w*.19,y+th+15]],tint(shade,.62))}
   if(shape==='rail'){line(c,x+6,y+th+7,x+a.w-6,y+th+7,'#8ad1e18c',3);for(let j=0;j<3;j++){const xx=x+12+j*(a.w-24)/2;line(c,xx,y+th,xx,y+th+8,'#33839a',3)}}
   // Actual projected depth faces (x,y,z): one-way ledge collision remains constrained to the side-view plane.
   poly(c,[[x,y],[x+a.w,y],[x+a.w+depth,y-depth*.45],[x+depth,y-depth*.45]],tint(shade,1.54),tint(shade,1.83));
   poly(c,[[x+a.w,y],[x+a.w+depth,y-depth*.45],[x+a.w+depth,y+th-depth*.45],[x+a.w,y+th+3]],tint(shade,.60));
   const gr=c.createLinearGradient(x,y,x,y+th);gr.addColorStop(0,tint(shade,1.13));gr.addColorStop(1,tint(shade,.65));c.fillStyle=gr;c.fillRect(x,y,a.w,th);
   line(c,x+1,y,x+a.w-1,y,kind==='moving'?'#8adeff':kind==='fake'?(disclosed?'#f68fc3':'#b8a9bf8c'):kind==='break'?(a.stage===1?'#ffc08a':'#c9a8e6'):s.light+'ab',2);
   paintSurface(c,x,y,a.w,th,depth,a.stage,kind,a.y,disclosed,g.t,reduced);
   if(p.ground===a){line(c,x+2,y,x+a.w-2,y,s.light+'ff',2.5)}
   if(kind==='break'){c.strokeStyle=a.stage===1?'#ffc08ab0':'#d5b8ebb0';c.lineWidth=1.5;for(let i=1;i<4;i++){let cx=x+a.w*i/4;c.beginPath();c.moveTo(cx,y-4);c.lineTo(cx+6,y+4);c.lineTo(cx-2,y+8);c.lineTo(cx+8,y+th);c.stroke()}if(a.contact>0){c.fillStyle=(a.stage===1?'rgba(255,150,95,':'rgba(235,170,255,')+Math.min(.5,a.contact*.55)+')';c.fillRect(x,y,a.w,th)}}
   if(kind==='fake'&&disclosed){line(c,x+3,y+th+3,x+a.w-3,y+th+3,'#ff84c6ba',1);c.save();c.setLineDash([5,7]);line(c,x+4,y+4,x+a.w-4,y+4,'#ffc6e7',1);c.restore()}
   c.restore()
  }
  // Tutorial tunnel and box. Characters use foot point as the collision plane.
  for(const b of g.world.beams)if(visible(b.y)){const [x,y]=xform(b.x,b.y+b.h);c.fillStyle='#231a31';c.fillRect(x,y,b.w,b.h);poly(c,[[x,y],[x+b.w,y],[x+b.w+27,y-12],[x+27,y-12]],'#4b385e');poly(c,[[x+b.w,y],[x+b.w+27,y-12],[x+b.w+27,y+b.h-12],[x+b.w,y+b.h]],'#191126');for(let t=15;t<b.h;t+=25)line(c,x,y+t,x+b.w,y+t,'#55445f',1);line(c,x,y+b.h,x+b.w,y+b.h,'#c7a6e1',2);c.font='13px Verdana';c.fillStyle='#c6add7';c.textAlign='center';c.fillText(touch?(lang==='th'?'ก้ม':'CROUCH'):'S / ↓',x+b.w/2,y+b.h-13)}
  if(visible(0)){const b=g.world.crate,[x,y]=xform(b.x-b.w/2,b.h);poly(c,[[x,y],[x+b.w,y],[x+b.w+15,y-8],[x+15,y-8]],'#b08b62');poly(c,[[x+b.w,y],[x+b.w+15,y-8],[x+b.w+15,y+b.h-8],[x+b.w,y+b.h]],'#553a2b');c.fillStyle='#785238';c.fillRect(x,y,b.w,b.h);c.strokeStyle='#d6aa72';c.lineWidth=3;c.strokeRect(x+4,y+4,b.w-8,b.h-8);line(c,x+6,y+6,x+b.w-6,y+b.h-6,'#bc9066',5);line(c,x+b.w-6,y+6,x+6,y+b.h-6,'#bc9066',5)}
  for(const hzd of g.world.hazards)if(visible(hzd.y)){const [x,y]=xform(hzd.x-hzd.w/2,hzd.y+6),red=hzd.kind==='lava';
    c.fillStyle=red?'#ae302b':'#245b9a';c.fillRect(x,y,hzd.w,18);c.strokeStyle=red?'#ff9b42':'#5bddff';c.lineWidth=2;c.beginPath();for(let i=0;i<=hzd.w;i+=5){let yy=y+Math.sin(i*.09+g.t*5)*3;i===0?c.moveTo(x+i,yy):c.lineTo(x+i,yy)}c.stroke();
    c.fillStyle=red?'#ff7737':'#6ed3fb';for(let i=0;i<4;i++){const xx=x+hash(i,hzd.y)*hzd.w,yy=y+6+hash(i,g.t*.4)*7;c.fillRect(xx,yy,4,2)}}
  for(const gate of g.world.gates)if(visible(gate.y)){const [,y]=xform(0,gate.y);c.save();c.globalAlpha=gate.open?.26:.95;c.fillStyle=gate.open?'#223b2c':'#322719';c.fillRect(32,y-8,W-64,15);for(let j=42;j<W-42;j+=46){if(gate.open&&Math.abs(j-gate.x)<65)continue;poly(c,[[j,y-6],[j+29,y-6],[j+36,y+3],[j+7,y+3]],gate.open?'#58765e':'#80592d')} line(c,34,y-8,W-34,y-8,gate.open?'#a4e5b4':'#ffce65',2);line(c,34,y+7,W-34,y+7,'#be8d36',1);if(!gate.open){c.fillStyle='#7d5625';c.fillRect(gate.x-23,y-45,46,52);c.strokeStyle='#eec065';c.lineWidth=2;c.strokeRect(gate.x-23,y-45,46,52);c.fillStyle='#efce7e';c.textAlign='center';c.font='700 12px Verdana';c.fillText(gate.kind==='torches'?'III':lang==='th'?'ล็อก':'LOCK',gate.x,y-18)}else{c.fillStyle='#b4e7b1';c.font='12px Verdana';c.textAlign='center';c.fillText(lang==='th'?'เปิด':'OPEN',gate.x,y-16)}c.restore()}
  for(const s of g.world.switches)if(visible(s.y)){const [x,y]=xform(s.x,s.y);c.fillStyle='#30372b';c.fillRect(x-15,y-4,30,17);c.beginPath();c.arc(x,y-6,9,0,Math.PI*2);c.fillStyle=s.active?'#b7f2a0':'#4ebb83';c.shadowColor='#87ffa3';c.shadowBlur=12;c.fill();c.shadowBlur=0;c.strokeStyle='#dcffda';c.stroke();c.textAlign='center';c.font='11px Verdana';c.fillStyle='#bbdfbb';c.fillText('E',x,y-20)}
  for(const [ti,t] of g.world.torches.entries())if(visible(t.y)){const [x,y]=xform(t.x,t.y);line(c,x,y+22,x,y,'#ad8052',5);const on=t.litUntil>g.t;c.fillStyle=on?'#ffd379':'#584551';if(on){c.shadowColor='#ffb943';c.shadowBlur=18}poly(c,[[x,y-15],[x-7,y-3],[x-4,y+5],[x+7,y+3],[x+8,y-5]],c.fillStyle);c.shadowBlur=0;c.fillStyle=on?'#fbe2a4':'#b8acbf';c.font='11px Verdana';c.textAlign='center';c.fillText((ti+1)+'/3',x,y-26);if(on){line(c,x-16,y-35,x-16+32*clamp((t.litUntil-g.t)/14,0,1),y-35,'#ffd37a',3)}}
  for(const sl of g.world.slimes)if(visible(sl.y)){const [x,y]=xform(sl.x,sl.y),bob=Math.sin(g.t*5+sl.stage)*2;c.fillStyle=sl.stage===1?'#b7455c':'#78617e';c.beginPath();c.ellipse(x,y-10-bob,24,14+bob,0,0,Math.PI*2);c.fill();c.fillStyle='#fff5d6';c.fillRect(x-8,y-13,5,6);c.fillRect(x+5,y-13,5,6);c.fillStyle='#180d1d';c.fillRect(x-6,y-11,3,3);c.fillRect(x+7,y-11,3,3)}
  if(g.raised&&g.lamp&&g.cool<=0){for(const a of g.world.platforms)if(a.kind==='hidden'&&visible(a.y)&&Math.hypot(p.x-a.x,p.y-a.y)<410){const [x,y]=xform(a.x,a.y+36);c.fillStyle='#ffe1a0';c.font='13px Thai, Verdana';c.textAlign='center';c.fillText(a.stage===3?(lang==='th'?'แสงเผยทางที่เราเคยมองไม่เห็น':'Light reveals the unseen path'):(lang==='th'?'บางสิ่งซ่อนอยู่ในความมืด':'Something waits in the darkness'),x,y)}}
  for(const hrt of g.world.hearts)if(!g.hearts.has(hrt.id)&&visible(hrt.y)){const [x,y]=xform(hrt.x,hrt.y+Math.sin(g.t*3+hrt.x)*4);c.shadowColor='#ff6b8e';c.shadowBlur=16;heart(c,x,y,10,'#f48b9e');c.shadowBlur=0;line(c,x-7,y+18,x+7,y+18,'#ffc4d687',1)}
  if(visible(TOP)){const [x,y]=xform(450,TOP);paintPortal(c,x,y,g.t,reduced)}
  // Main character: small dark 3D-styled silhouette, luminous eyes and red heart.
  let [px,py]=xform(p.x,p.y);const crouch=p.crouch,ph=crouch?CROUCH:STAND,walk=!reduced&&p.ground&&Math.abs(p.vx)>1,swing=walk?Math.sin(g.t*15)*7:0;
  if(!reduced&&!p.ground&&Math.abs(p.vx)>20&&this.menuTime-this.trailAt>.065){this.trailAt=this.menuTime;this.trails.push({x:p.x,y:p.y,life:.24});if(this.trails.length>8)this.trails.shift()}
  if(!reduced){this.trails=this.trails.filter(a=>a.life>0);for(const a of this.trails){a.life-=dt;const [tx,ty]=xform(a.x,a.y);c.globalAlpha=Math.max(0,a.life)*.62;c.fillStyle=color.light;c.beginPath();c.ellipse(tx,ty-22,12,22,0,0,Math.PI*2);c.fill()}c.globalAlpha=1}
  c.save();c.globalAlpha=.55;c.fillStyle='#05040b';c.beginPath();c.ellipse(px,py+3,24,6,0,0,Math.PI*2);c.fill();c.restore();
  if(g.lamp&&g.cool<=0){const radius=g.raised?175:90,ly=py-ph*.46,lx=px+p.face*20;const glow=c.createRadialGradient(lx,ly,3,lx,ly,radius);glow.addColorStop(0,g.raised?'#ffd49c55':'#f5d19e3d');glow.addColorStop(1,'#ffcf9500');c.fillStyle=glow;c.fillRect(lx-radius,ly-radius,radius*2,radius*2)}
  c.save();c.translate(px,py);const airborne=!p.ground?clamp(Math.abs(p.vy)/820,0,1)*.085:0;const deform=reduced?0:(this.squash-airborne);const idle=!reduced&&p.ground&&!walk?Math.sin(this.menuTime*2.4)*.013:0;c.scale(1+deform*.85,1-deform+idle);c.translate(-px,-py);
  const yy=py-ph,bodyH=crouch?15:29,headR=crouch?12:15;
  // A torn crimson scarf gives the silhouette a recognisable profile without changing its hitbox.
  if(!crouch){
   const tail=px-p.face*(18+Math.min(15,Math.abs(p.vx)*.035)),wave=reduced?0:Math.sin(this.menuTime*8)*3;
   c.beginPath();c.moveTo(px-p.face*5,yy+27);c.quadraticCurveTo(px-p.face*19,yy+24,tail,yy+30+wave);
   c.lineTo(tail-p.face*9,yy+39+wave);c.quadraticCurveTo(px-p.face*17,yy+36,px-p.face*4,yy+32);c.closePath();
   c.fillStyle='#833b51';c.fill();line(c,tail-p.face*7,yy+39+wave,tail-p.face*2,yy+33+wave,'#e28a83aa',1)
  }
  c.fillStyle='#08060e';c.beginPath();c.roundRect(px-13,py-bodyH-5,26,bodyH+2,11);c.fill();line(c,px-9,py-11,px-10+swing,py-2,'#08060e',9);line(c,px+9,py-11,px+10-swing,py-2,'#08060e',9);
  const headY=yy+headR-2;const faceGrad=c.createRadialGradient(px-7,headY-7,3,px,headY,headR+3);faceGrad.addColorStop(0,'#2b2236');faceGrad.addColorStop(.55,'#100c17');faceGrad.addColorStop(1,'#06050a');c.fillStyle=faceGrad;c.beginPath();c.ellipse(px,headY,headR+1,headR,0,0,Math.PI*2);c.fill();
  c.strokeStyle=touch&&!menu?'#e8dcfac2':'#d8cffb77';c.lineWidth=touch&&!menu?2:1;c.beginPath();c.ellipse(px,headY,headR+1,headR,0,Math.PI*.95,Math.PI*1.75);c.stroke();c.fillStyle='#fffef5';const eyesX=px+p.face*4,blink=reduced?1:(this.menuTime%4.3>4.12?.27:1);c.beginPath();c.ellipse(eyesX-5,headY-1,3.1,3.7*blink,-.2,0,Math.PI*2);c.ellipse(eyesX+5,headY-1,3.1,3.7*blink,.2,0,Math.PI*2);c.fill();
  if(!crouch){c.shadowColor='#f36685';c.shadowBlur=7;heart(c,px,py-21,5,'#dd617b');c.shadowBlur=0;heart(c,px-1,py-22.5,1.6,'#ffd6ca')}
  const armX=px+p.face*17,armY=py-ph*.43-(g.raised?20:0);line(c,px+p.face*8,py-ph*.38,armX,armY,'#090710',7);
  c.strokeStyle='#b8a67b';c.lineWidth=1.8;c.strokeRect(armX-5,armY-7,10,13);c.fillStyle=g.lamp&&g.cool<=0?'#ffdc8a':'#372c39';if(g.lamp&&g.cool<=0){c.shadowColor='#ffc35f';c.shadowBlur=g.raised?16:7}c.fillRect(armX-3,armY-5,6,9);c.shadowBlur=0;c.restore();
  if(g.raised&&g.lamp&&g.cool<=0&&!reduced){const r=104+Math.sin(this.menuTime*6)*5;const gx=px+p.face*17,gy=py-ph*.43-20;const glow=c.createRadialGradient(gx,gy,3,gx,gy,r);glow.addColorStop(0,'#ffe4ab45');glow.addColorStop(1,'#ffe4ab00');c.fillStyle=glow;c.fillRect(gx-r,gy-r,r*2,r*2);c.strokeStyle='#f7d78838';c.lineWidth=1.3;c.beginPath();c.arc(gx,gy,r*.65,0,Math.PI*2);c.stroke()}
  // Darkest biome uses readable light falloff without hiding UI.
  if(!menu&&(stage===0||stage===3)){const rr=g.lamp&&g.cool<=0?(g.raised?430:280):110;const fog=c.createRadialGradient(px,py-ph/2,rr*.15,px,py-ph/2,rr*1.65);fog.addColorStop(0,'#07051000');fog.addColorStop(.7,stage===3?'#08071238':'#08071218');fog.addColorStop(1,stage===3?'#05050ca3':'#05050c77');c.fillStyle=fog;c.fillRect(-300,0,W+600,vh)}
  if(!reduced){
   this.particles=this.particles.filter(a=>a.life>0);for(const a of this.particles){a.life-=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy-=250*dt;const [x,y]=xform(a.x,a.y);c.globalAlpha=clamp(a.life/a.max,0,1);c.fillStyle=a.color;if(a.kind==='heart')heart(c,x,y,a.size*.7,a.color);else if(a.kind==='shard'){poly(c,[[x,y-a.size],[x+a.size,y+2],[x-a.size/2,y+a.size]],a.color)}else{c.beginPath();c.arc(x,y,a.size*.6,0,Math.PI*2);c.fill()}}c.globalAlpha=1;
   this.rings=this.rings.filter(a=>a.life>0);for(const a of this.rings){a.life-=dt;const [x,y]=xform(a.x,a.y);c.globalAlpha=clamp(a.life/a.max,0,1)*.65;c.strokeStyle=a.color;c.lineWidth=1.6;c.beginPath();c.ellipse(x,y,a.r+(1-a.life/a.max)*68,(a.r+(1-a.life/a.max)*68)*.43,0,0,Math.PI*2);c.stroke()}c.globalAlpha=1;
  }else {this.particles=[];this.rings=[];this.trails=[]}
  c.setTransform(d,0,0,d,0,0);const v=c.createRadialGradient(w*.5,h*.42,Math.min(w,h)*.19,w*.5,h*.52,Math.max(w,h)*.7);v.addColorStop(0,'#0000');v.addColorStop(1,'#05030988');c.fillStyle=v;c.fillRect(0,0,w,h);if(!reduced&&this.stageWave>.02){c.save();c.globalAlpha=this.stageWave*.12;c.fillStyle=this.stageColor;c.fillRect(0,0,w,h);c.restore()}if(!reduced&&this.flash>.02){c.save();c.globalAlpha=Math.min(.19,this.flash*.17);c.fillStyle=this.flashColor;c.fillRect(0,0,w,h);c.restore()}
 }
}
