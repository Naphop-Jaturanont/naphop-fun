import {W,H,TOP,STAGES} from './levels.mjs';
import {clamp,HALF,STAND,CROUCH} from './engine.mjs';
const hash=(a,b=0)=>{const n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)};
const tint=(hex,f)=>{let v=hex.slice(1);const a=[0,2,4].map(i=>clamp(Math.round(parseInt(v.slice(i,i+2),16)*f),0,255));return 'rgb('+a.join(',')+')'};
const poly=(c,pts,fill,stroke)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.stroke()}};
const line=(c,x,y,x2,y2,color,w=1)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()};
function heart(c,x,y,r,fill){c.beginPath();c.moveTo(x,y+r*.9);c.bezierCurveTo(x-r*1.45,y-r*.05,x-r*.82,y-r*1.05,x,y-r*.4);c.bezierCurveTo(x+r*.82,y-r*1.05,x+r*1.45,y-r*.05,x,y+r*.9);c.fillStyle=fill;c.fill()}
function branch(c,x,y,len,angle,width,seed,depth){const x2=x+Math.cos(angle)*len,y2=y+Math.sin(angle)*len;line(c,x,y,x2,y2,'#080610',width);if(depth>0){branch(c,x2,y2,len*.62,angle-.48-hash(seed,1)*.18,width*.55,seed+4,depth-1);branch(c,x2,y2,len*.54,angle+.56,width*.55,seed+9,depth-1)}}
export class Renderer{
 constructor(canvas){this.canvas=canvas;this.c=canvas.getContext('2d');this.w=0;this.h=0;this.dpr=1;this.cam=-240;this.shake=0;this.particles=[];this.menuTime=0}
 resize(){const r=this.canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);if(this.w!==r.width||this.h!==r.height||this.dpr!==dpr){this.w=r.width;this.h=r.height;this.dpr=dpr;this.canvas.width=Math.round(this.w*dpr);this.canvas.height=Math.round(this.h*dpr)}}
 burst(g,type){const p=g.p;let color=type==='death'?'#d95777':type==='heart'?'#f9aca9':'#b5a2d4';for(let n=0;n<22;n++)this.particles.push({x:p.x,y:p.y+24,vx:(hash(n,g.t)-.5)*260,vy:hash(n,g.t+2)*210-30,life:.45+hash(n,2)*.34,color});if(type==='death')this.shake=12}
 draw(g,dt,menu=false,reduced=false){
  this.resize();if(!this.w||!this.h)return;const c=this.c,d=this.dpr,w=this.w,h=this.h,stage=menu?0:g.stage(),color=STAGES[stage],p=g.p;
  this.menuTime+=dt;c.setTransform(d,0,0,d,0,0);
  const sky=c.createLinearGradient(0,0,w*.2,h);sky.addColorStop(0,tint(color.bg,1.22));sky.addColorStop(.65,color.bg);sky.addColorStop(1,'#080912');c.fillStyle=sky;c.fillRect(0,0,w,h);
  const scale=Math.min(w/W,h/475,1.55),vw=w/scale,vh=h/scale,offsetX=(w-W*scale)/2;
  const target=p.y-vh*.28;
  if(menu)this.cam=-vh*.36;
  else if(Math.abs(target-this.cam)>vh*2.4||reduced)this.cam=target;
  else this.cam+=(target-this.cam)*Math.min(1,dt*7);
  if(reduced)this.shake=0;else this.shake*=Math.pow(.006,dt);const shake=(hash(g.t*999)-.5)*this.shake;
  const xform=(x,y)=>[x,vh-(y-this.cam)];
  c.setTransform(scale*d,0,0,scale*d,(offsetX+shake)*d,0);
  // Layered silhouette landscape, reference-inspired with different ruins/trees per emotion.
  for(let layer=0;layer<3;layer++){
    const k=.12+layer*.23;const step=250-layer*38;const syOffset=-(this.cam*k)%step;const alpha=.12+layer*.09;
    c.save();c.globalAlpha=alpha;c.fillStyle=layer===2?'#06070e':tint(color.stone,.62);
    for(let n=-2;n<vh/step+3;n++){
     const y=vh+n*step+syOffset,seed=Math.floor(this.cam*k/step)+n;
     const bx=hash(seed,layer)*W*.28;
     // crumbling building outlines and arch windows in Bargaining/Depression
     if(stage===2||stage===3){
      const y1=y-step*.75,width=115+hash(seed,7)*140;c.fillRect(bx-120,y1,width,step*.78);c.fillRect(W-bx-10,y1-30,width,step*.95);
      c.fillStyle='#b7c4d2';for(let i=0;i<4;i++){let wx=bx-105+i*25;c.fillRect(wx,y1+32,8,15);c.fillRect(W-bx+10+i*26,y1+8,8,14)}c.fillStyle=layer===2?'#06070e':tint(color.stone,.62)
     }else{
      poly(c,[[bx-200,y],[bx-150,y-step],[bx-70,y-step*.7],[bx-4,y],[bx+12,y+60]],c.fillStyle);
      poly(c,[[W-bx+190,y],[W-bx+130,y-step],[W-bx+50,y-step*.85],[W-bx-15,y],[W-bx-45,y+60]],c.fillStyle);
      if(layer===2&&n%2===0){branch(c,bx-55,y,100,-1.25,16,seed,3);branch(c,W-bx+44,y+10,95,-1.95,14,seed+7,3)}
     }
    }c.restore();
  }
  c.fillStyle='#04040c55';c.fillRect(-500,0,531,vh);c.fillRect(W-31,0,540,vh);
  line(c,31,0,31,vh,'#a48db525',2);line(c,W-31,0,W-31,vh,'#a48db525',2);
  const visible=y=>{const yy=xform(0,y)[1];return yy>-280&&yy<vh+120};
  // World levels: thin luminous seam, not checkpoints. Player can fall through below.
  for(let i=1;i<5;i++)if(visible(H*i)){const [,y]=xform(0,H*i);line(c,35,y+8,865,y+8,STAGES[i].light+'44',1);c.font='13px Georgia';c.fillStyle=STAGES[i].light+'80';c.textAlign='left';c.fillText(STAGES[i].name.toUpperCase(),49,y-24)}
  for(const a of g.world.platforms){
   if(!visible(a.y)||a.brokenUntil>g.t)continue;
   const s=STAGES[a.stage],dist=Math.hypot(p.x-a.x,p.y-a.y),lit=g.lamp&&g.cool<=0;
   if(a.kind==='hidden'&&(!lit||(a.requiresRaise&&!g.raised)||dist>(g.raised?410:250)))continue;
   let [x,y]=xform(a.x-a.w/2,a.y),kind=a.kind,shade=kind==='fake'?'#ac397f':kind==='break'?'#653085':kind==='moving'?'#4084a3':kind==='hidden'?'#735e9b':s.stone;
   if(kind==='moving'){c.save();c.setLineDash([9,9]);line(c,a.baseX-a.dx-a.w/2,y+1,a.baseX+a.dx+a.w/2,y+1,'#8adef296',2);c.restore()}
   const depth=25+(a.w%24)*.3,th=17+(a.w>210?9:0);
   const alpha=kind==='fake'?.48:1;c.save();c.globalAlpha=alpha;
   // Actual projected depth faces (x,y,z): one-way ledge collision remains constrained to the side-view plane.
   poly(c,[[x,y],[x+a.w,y],[x+a.w+depth,y-depth*.45],[x+depth,y-depth*.45]],tint(shade,1.54),tint(shade,1.83));
   poly(c,[[x+a.w,y],[x+a.w+depth,y-depth*.45],[x+a.w+depth,y+th-depth*.45],[x+a.w,y+th+3]],tint(shade,.60));
   const gr=c.createLinearGradient(x,y,x,y+th);gr.addColorStop(0,tint(shade,1.13));gr.addColorStop(1,tint(shade,.65));c.fillStyle=gr;c.fillRect(x,y,a.w,th);
   line(c,x+1,y,x+a.w-1,y,kind==='moving'?'#8adeff':kind==='fake'?'#ef75be77':kind==='break'?'#c77aff':s.light+'ab',2);
   for(let i=0;i<Math.floor(a.w/25);i++){const seed=hash(i,a.y),lx=x+7+i*25;c.fillStyle=tint(shade,.58);c.fillRect(lx,y+4+seed*4,7+seed*8,4+seed*9)}
   if(kind==='break'){c.strokeStyle='#e1a2ffb0';c.lineWidth=1.5;for(let i=1;i<4;i++){let cx=x+a.w*i/4;c.beginPath();c.moveTo(cx,y-4);c.lineTo(cx+6,y+4);c.lineTo(cx-2,y+8);c.lineTo(cx+8,y+th);c.stroke()}if(a.contact>0){c.fillStyle='rgba(235,170,255,'+Math.min(.5,a.contact*.55)+')';c.fillRect(x,y,a.w,th)}}
   if(kind==='fake')line(c,x+3,y+th+3,x+a.w-3,y+th+3,'#ff84c683',1);
   c.restore()
  }
  // Tutorial tunnel and box. Characters use foot point as the collision plane.
  for(const b of g.world.beams)if(visible(b.y)){const [x,y]=xform(b.x,b.y+b.h);c.fillStyle='#231a31';c.fillRect(x,y,b.w,b.h);poly(c,[[x,y],[x+b.w,y],[x+b.w+27,y-12],[x+27,y-12]],'#4b385e');poly(c,[[x+b.w,y],[x+b.w+27,y-12],[x+b.w+27,y+b.h-12],[x+b.w,y+b.h]],'#191126');for(let t=15;t<b.h;t+=25)line(c,x,y+t,x+b.w,y+t,'#55445f',1);line(c,x,y+b.h,x+b.w,y+b.h,'#c7a6e1',2);c.font='13px Verdana';c.fillStyle='#c6add7';c.textAlign='center';c.fillText('S / ↓',x+b.w/2,y+b.h-13)}
  if(visible(0)){const b=g.world.crate,[x,y]=xform(b.x-b.w/2,b.h);poly(c,[[x,y],[x+b.w,y],[x+b.w+15,y-8],[x+15,y-8]],'#b08b62');poly(c,[[x+b.w,y],[x+b.w+15,y-8],[x+b.w+15,y+b.h-8],[x+b.w,y+b.h]],'#553a2b');c.fillStyle='#785238';c.fillRect(x,y,b.w,b.h);c.strokeStyle='#d6aa72';c.lineWidth=3;c.strokeRect(x+4,y+4,b.w-8,b.h-8);line(c,x+6,y+6,x+b.w-6,y+b.h-6,'#bc9066',5);line(c,x+b.w-6,y+6,x+6,y+b.h-6,'#bc9066',5)}
  for(const hzd of g.world.hazards)if(visible(hzd.y)){const [x,y]=xform(hzd.x-hzd.w/2,hzd.y+6),red=hzd.kind==='lava';
    c.fillStyle=red?'#ae302b':'#245b9a';c.fillRect(x,y,hzd.w,18);c.strokeStyle=red?'#ff9b42':'#5bddff';c.lineWidth=2;c.beginPath();for(let i=0;i<=hzd.w;i+=5){let yy=y+Math.sin(i*.09+g.t*5)*3;i===0?c.moveTo(x+i,yy):c.lineTo(x+i,yy)}c.stroke();
    c.fillStyle=red?'#ff7737':'#6ed3fb';for(let i=0;i<4;i++){const xx=x+hash(i,hzd.y)*hzd.w,yy=y+6+hash(i,g.t*.4)*7;c.fillRect(xx,yy,4,2)}}
  for(const gate of g.world.gates)if(visible(gate.y)){const [,y]=xform(0,gate.y);c.save();c.globalAlpha=gate.open?.26:.95;c.fillStyle='#322719';c.fillRect(32,y-8,W-64,15);line(c,34,y-8,W-34,y-8,gate.open?'#a4e5b4':'#ffce65',2);line(c,34,y+7,W-34,y+7,'#be8d36',1);if(!gate.open){c.fillStyle='#7d5625';c.fillRect(gate.x-23,y-45,46,52);c.strokeStyle='#eec065';c.lineWidth=2;c.strokeRect(gate.x-23,y-45,46,52);c.fillStyle='#efce7e';c.textAlign='center';c.font='700 12px Verdana';c.fillText(gate.kind==='torches'?'III':'LOCK',gate.x,y-18)}else{c.fillStyle='#b4e7b1';c.font='12px Verdana';c.textAlign='center';c.fillText('OPEN',gate.x,y-16)}c.restore()}
  for(const s of g.world.switches)if(visible(s.y)){const [x,y]=xform(s.x,s.y);c.fillStyle='#30372b';c.fillRect(x-15,y-4,30,17);c.beginPath();c.arc(x,y-6,9,0,Math.PI*2);c.fillStyle=s.active?'#b7f2a0':'#4ebb83';c.shadowColor='#87ffa3';c.shadowBlur=12;c.fill();c.shadowBlur=0;c.strokeStyle='#dcffda';c.stroke();c.textAlign='center';c.font='11px Verdana';c.fillStyle='#bbdfbb';c.fillText('E',x,y-20)}
  for(const t of g.world.torches)if(visible(t.y)){const [x,y]=xform(t.x,t.y);line(c,x,y+22,x,y,'#ad8052',5);const on=t.litUntil>g.t;c.fillStyle=on?'#ffd379':'#584551';if(on){c.shadowColor='#ffb943';c.shadowBlur=18}poly(c,[[x,y-15],[x-7,y-3],[x-4,y+5],[x+7,y+3],[x+8,y-5]],c.fillStyle);c.shadowBlur=0;if(on){line(c,x-16,y-24,x-16+32*clamp((t.litUntil-g.t)/14,0,1),y-24,'#ffd37a',3)}}
  for(const sl of g.world.slimes)if(visible(sl.y)){const [x,y]=xform(sl.x,sl.y),bob=Math.sin(g.t*5+sl.stage)*2;c.fillStyle=sl.stage===1?'#b7455c':'#78617e';c.beginPath();c.ellipse(x,y-10-bob,24,14+bob,0,0,Math.PI*2);c.fill();c.fillStyle='#fff5d6';c.fillRect(x-8,y-13,5,6);c.fillRect(x+5,y-13,5,6);c.fillStyle='#180d1d';c.fillRect(x-6,y-11,3,3);c.fillRect(x+7,y-11,3,3)}
  if(g.raised&&g.lamp&&g.cool<=0){for(const a of g.world.platforms)if(a.kind==='hidden'&&visible(a.y)&&Math.hypot(p.x-a.x,p.y-a.y)<410){const [x,y]=xform(a.x,a.y+36);c.fillStyle='#ffe1a0';c.font='13px Thai, Verdana';c.textAlign='center';c.fillText(a.stage===3?'แสงเผยทางที่เราเคยมองไม่เห็น':'บางสิ่งซ่อนอยู่ในความมืด',x,y)}}
  for(const hrt of g.world.hearts)if(!g.hearts.has(hrt.id)&&visible(hrt.y)){const [x,y]=xform(hrt.x,hrt.y+Math.sin(g.t*3+hrt.x)*4);c.shadowColor='#ff6b8e';c.shadowBlur=16;heart(c,x,y,10,'#f48b9e');c.shadowBlur=0;line(c,x-7,y+18,x+7,y+18,'#ffc4d687',1)}
  if(visible(TOP)){const [x,y]=xform(450,TOP);const glow=c.createRadialGradient(x,y-47,10,x,y-45,110);glow.addColorStop(0,'#ffffdcaa');glow.addColorStop(1,'#ffffdc00');c.fillStyle=glow;c.fillRect(x-120,y-150,240,220);c.beginPath();c.arc(x,y-60,31,Math.PI,0);c.lineTo(x+31,y);c.lineTo(x-31,y);c.closePath();c.fillStyle='#fffdea';c.fill();c.strokeStyle='#aabb7b';c.lineWidth=3;c.stroke()}
  // Main character: small dark 3D-styled silhouette, luminous eyes and red heart.
  let [px,py]=xform(p.x,p.y);const crouch=p.crouch,ph=crouch?CROUCH:STAND,walk=!reduced&&p.ground&&Math.abs(p.vx)>1,swing=walk?Math.sin(g.t*15)*7:0;
  c.save();c.globalAlpha=.55;c.fillStyle='#05040b';c.beginPath();c.ellipse(px,py+3,24,6,0,0,Math.PI*2);c.fill();c.restore();
  if(g.lamp&&g.cool<=0){const radius=g.raised?175:90,ly=py-ph*.46,lx=px+p.face*20;const glow=c.createRadialGradient(lx,ly,3,lx,ly,radius);glow.addColorStop(0,g.raised?'#ffd49c55':'#f5d19e3d');glow.addColorStop(1,'#ffcf9500');c.fillStyle=glow;c.fillRect(lx-radius,ly-radius,radius*2,radius*2)}
  const yy=py-ph,bodyH=crouch?15:29,headR=crouch?12:15;
  c.fillStyle='#08060e';c.beginPath();c.roundRect(px-13,py-bodyH-5,26,bodyH+2,11);c.fill();line(c,px-9,py-11,px-10+swing,py-2,'#08060e',9);line(c,px+9,py-11,px+10-swing,py-2,'#08060e',9);
  const headY=yy+headR-2;const faceGrad=c.createRadialGradient(px-7,headY-7,3,px,headY,headR+3);faceGrad.addColorStop(0,'#2b2236');faceGrad.addColorStop(.55,'#100c17');faceGrad.addColorStop(1,'#06050a');c.fillStyle=faceGrad;c.beginPath();c.ellipse(px,headY,headR+1,headR,0,0,Math.PI*2);c.fill();
  c.strokeStyle='#d8cffb77';c.lineWidth=1;c.beginPath();c.ellipse(px,headY,headR+1,headR,0,Math.PI*.95,Math.PI*1.75);c.stroke();c.fillStyle='#fffef5';const eyesX=px+p.face*4;c.beginPath();c.ellipse(eyesX-5,headY-1,3.1,3.7,-.2,0,Math.PI*2);c.ellipse(eyesX+5,headY-1,3.1,3.7,.2,0,Math.PI*2);c.fill();
  if(!crouch)heart(c,px,py-21,5,'#a82950');
  const armX=px+p.face*17,armY=py-ph*.43-(g.raised?20:0);line(c,px+p.face*8,py-ph*.38,armX,armY,'#090710',7);
  c.strokeStyle='#b8a67b';c.lineWidth=1.8;c.strokeRect(armX-5,armY-7,10,13);c.fillStyle=g.lamp&&g.cool<=0?'#ffdc8a':'#372c39';if(g.lamp&&g.cool<=0){c.shadowColor='#ffc35f';c.shadowBlur=g.raised?16:7}c.fillRect(armX-3,armY-5,6,9);c.shadowBlur=0;
  // Darkest biome uses readable light falloff without hiding UI.
  if(!menu&&(stage===0||stage===3)){const rr=g.lamp&&g.cool<=0?(g.raised?430:280):110;const fog=c.createRadialGradient(px,py-ph/2,rr*.15,px,py-ph/2,rr*1.65);fog.addColorStop(0,'#07051000');fog.addColorStop(.7,stage===3?'#08071238':'#08071218');fog.addColorStop(1,stage===3?'#05050ccc':'#05050c77');c.fillStyle=fog;c.fillRect(-300,0,W+600,vh)}
  if(!reduced){
   this.particles=this.particles.filter(a=>a.life>0);for(const a of this.particles){a.life-=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy-=250*dt;const [x,y]=xform(a.x,a.y);c.globalAlpha=clamp(a.life*1.6,0,1);c.fillStyle=a.color;c.fillRect(x,y,3,3)}c.globalAlpha=1
  }
  c.setTransform(d,0,0,d,0,0);const v=c.createRadialGradient(w*.5,h*.42,Math.min(w,h)*.19,w*.5,h*.52,Math.max(w,h)*.7);v.addColorStop(0,'#0000');v.addColorStop(1,'#050309a8');c.fillStyle=v;c.fillRect(0,0,w,h)
 }
}
