import * as L from './vendor/littlejs.mjs';
import {W,H,N,CENTER,DIR,xy,neighbor,neighbors,path,rng,newGame,travel,scan,target} from './world.mjs';
const $=id=>document.getElementById(id), root=$('map'), S=600, M=20, CELL=(S-2*M)/W;let lang='th',g,flash=0,anim=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const tr=(th,en)=>lang==='th'?th:en;
const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const labels={
 start:['ค้นหาสถานีด้วยวิทยุ แล้วตามรอยเส้นทาง','Follow the radio signal and explore the trails.'],
 blocked:['ไม่มีทางเชื่อมในทิศนี้','No trail connects in that direction.'],
 trail:['เดินตามทาง วิทยุจะชี้หาสัญญาณที่ใกล้ที่สุด','Follow the trails; radio points toward the nearest beacon.'],
 found:['พบสัญญาณแล้ว! ตามหาสถานีต่อไป','Beacon restored! Find the next signal.'],
 return:['ครบสามสถานีแล้ว กลับฐานเพื่อจบภารกิจ','All three restored. Return to base.'],
 scan:['เผยเส้นทาง 6 ก้าวแรกไปยังจุดหมาย','First six steps toward your target revealed.'],
 win:['ภารกิจสำเร็จ','Mission complete.'],lost:['พลังงานหมด','Battery depleted.']
};
function point(i){let [x,y]=xy(i);return [M+(x+.5)*CELL,M+(y+.5)*CELL];}
function localize(){document.documentElement.lang=lang;$('lang').textContent=lang==='th'?'EN':'ไทย';for(const e of document.querySelectorAll('[data-th]'))e.textContent=lang==='th'?e.dataset.th:e.dataset.en;root.setAttribute('aria-label',tr('แผนที่ ใช้ปุ่มลูกศรหรือ WASD เพื่อเดิน','Field map. Use arrow keys or WASD to move'));sync();}
function start(s=seed()){g=newGame(s);flash=0;$('overlay').hidden=true;sync();}
function move(d){if(!g)return;const found=g.found.size;const ok=travel(g,d);if(ok&&g.found.size>found)flash=reduced.matches?0:18;sync();}
function scanRoute(){if(scan(g))sync();}
function sync(){
 if(!g)return;$('seed').textContent='SEED '+g.seed.toString(16).toUpperCase().padStart(8,'0');
 $('found').textContent=g.found.size;$('energy').textContent=g.energy;$('energy').classList.toggle('low',g.energy<=12);$('budget').textContent='/ '+g.budget;
 $('bar').style.width=(g.energy/g.budget*100)+'%';$('bar').style.background=g.energy<=12?'#f6ad83':'';let meter=$('bar').parentElement;meter.setAttribute('aria-valuemax',g.budget);meter.setAttribute('aria-valuenow',g.energy);$('moves').textContent=g.moves+tr(' ก้าว',' MOVES');
 for(let i=0;i<3;i++)$('lights').children[i].classList.toggle('on',i<g.found.size);
 const t=target(g),[x,y]=xy(g.pos),[tx,ty]=xy(t),dx=tx-x,dy=ty-y,mag=Math.abs(dx)+Math.abs(dy);
 let angle=(Math.atan2(dx,-dy)*180/Math.PI+360)%360; if(!mag)angle=0;
 const direction=[['เหนือ','N'],['ตะวันออกเฉียงเหนือ','NE'],['ตะวันออก','E'],['ตะวันออกเฉียงใต้','SE'],['ใต้','S'],['ตะวันตกเฉียงใต้','SW'],['ตะวันตก','W'],['ตะวันตกเฉียงเหนือ','NW']][Math.round(angle/45)%8];
 $('needle').style.transform='rotate('+angle+'deg)';$('bearing').textContent=mag?tr(...direction):tr('ถึงฐาน','At base');
 $('distance').textContent=(g.found.size===3?tr('ฐาน · ','BASE · '):tr('สถานี · ','BEACON · '))+(mag===0?tr('ถึงแล้ว','HERE'):mag<=3?tr('ใกล้','NEAR'):mag<=7?tr('ระยะกลาง','MID RANGE'):tr('ไกล','FAR'));
 $('scan').disabled=$('mScan').disabled=g.state!=='play'||g.energy<=3; $('mFound').textContent=g.found.size+'/3';$('mEnergy').textContent=g.energy;$('mBearing').textContent=(mag?['↑','↗','→','↘','↓','↙','←','↖'][Math.round(angle/45)%8]+' '+tr(...direction):tr('ถึงฐาน','At base'));
 for(const b of document.querySelectorAll('[data-d]'))b.disabled=g.state!=='play'||!(g.map[g.pos]&DIR[+b.dataset.d].bit);
 $('message').textContent=tr(...labels[g.hint]);
 if(g.state!=='play'){
  $('overlay').hidden=false;$('endtag').textContent=g.state==='win'?'MISSION COMPLETE':'SIGNAL LOST';
  $('endtitle').textContent=g.state==='win'?tr('กลับฐานสำเร็จ','Back to base.'):tr('หมดพลังงาน','Out of power.');
  $('endbody').textContent=g.state==='win'?tr('ทั้งสามสถานีส่งสัญญาณแล้ว คุณนำทีมกลับมาได้อย่างปลอดภัย','All three beacons are online and your team has returned safely.'):tr('พลังงานหมดก่อนกลับถึงฐาน ลองใช้วิทยุและจำทางกลับ หรือสำรวจโลกใหม่','You ran out of power before reaching base. Try using the radio and retracing your steps, or explore another seed.');
  $('endmoves').textContent=g.moves+tr(' ก้าว',' moves');$('endenergy').textContent=g.energy+tr(' พลังงานเหลือ',' energy left');
 }
}
const palette=['#2f4a37','#35513c','#3b563d','#304f40','#3d5640'];
function shape(ctx,x,y,rad,fill){ctx.beginPath();ctx.arc(x,y,rad,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();}
function line(ctx,a,b,width,color){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();}
function draw(){
 if(!g)return;let c=L.mainContext;c.save();
 c.fillStyle='#142e24';c.fillRect(0,0,S,S);const r=rng(g.seed^0x771ec221);
 for(let i=0;i<N;i++){let [cx,cy]=point(i),known=g.known.has(i),v=g.visited.has(i);let j=r();c.fillStyle=known?palette[Math.floor(j*palette.length)]:'#1a382c';c.fillRect(cx-CELL/2+.6,cy-CELL/2+.6,CELL-1.2,CELL-1.2);
  // A muted engraved texture, seeded by the map, not by frames.
  for(let k=0;k<5;k++){let xx=cx+(r()-.5)*CELL*.79,yy=cy+(r()-.5)*CELL*.79,k2=r();if(!known)continue;
   if(!g.map[i]||Math.abs(xx-cx)>CELL*.23&&Math.abs(yy-cy)>CELL*.23){
    if(k2<.75){c.fillStyle='#263f31';c.beginPath();c.moveTo(xx,yy-5);c.lineTo(xx+3.5,yy+2.5);c.lineTo(xx-3.5,yy+2.5);c.closePath();c.fill();c.fillStyle='#76967865';c.fillRect(xx-.5,yy+2,1,3);}
    else shape(c,xx,yy,1.1,'#96ad8555');
   }
  }
  if(!known){c.strokeStyle='#274639';c.lineWidth=.7;c.strokeRect(cx-CELL/2+3,cy-CELL/2+3,CELL-6,CELL-6);}
  else if(v){c.fillStyle='#759d7950';c.fillRect(cx-CELL/2+1,cy-CELL/2+1,CELL-2,CELL-2);}
 }
 // Connected tile edges. Fog never reveals an unknown tile's far-side topology.
 for(let i=0;i<N;i++){if(!g.known.has(i)||!g.map[i])continue;const p=point(i);for(let d=0;d<4;d++){if(!(g.map[i]&DIR[d].bit))continue;const end=[p[0]+DIR[d].dx*CELL/2,p[1]+DIR[d].dy*CELL/2];line(c,p,end,10,'#233e31');line(c,p,end,5.7,g.visited.has(i)?'#c8b78a':'#94a078');}shape(c,...p,3.2,g.visited.has(i)?'#c8b78a':'#94a078');}
 // Radio scan highlights only the permitted prefix.
 if(g.traced.length){let prev=g.pos;for(const i of g.traced){line(c,point(prev),point(i),2.8,'#a2eee2');shape(c,...point(i),3.5,'#a2eee2');prev=i;}}
 if(g.known.has(CENTER)){let [x,y]=point(CENTER);c.fillStyle='#f0e4bc';c.fillRect(x-8,y-6,16,13);c.fillStyle='#193429';c.fillRect(x-3,y-1,6,8);c.strokeStyle='#f0e4bc';c.lineWidth=2;c.beginPath();c.moveTo(x-13,y-5);c.lineTo(x,y-15);c.lineTo(x+13,y-5);c.stroke();}
 for(let k=0;k<g.beacons.length;k++){let i=g.beacons[k];if(!g.known.has(i))continue;let [x,y]=point(i),active=g.found.has(i),color=active?'#b2f7d6':'#79d6d7';c.save();c.strokeStyle=color;c.lineWidth=1.5;c.globalAlpha=active?.9:.65;c.beginPath();c.arc(x,y,14+(reduced.matches?0:Math.sin(anim*.08)*2),0,Math.PI*2);c.stroke();c.restore();c.fillStyle=color;c.beginPath();c.moveTo(x,y-11);c.lineTo(x+9,y);c.lineTo(x,y+10);c.lineTo(x-9,y);c.fill();c.font='bold 10px monospace';c.textAlign='center';c.fillStyle='#193a2d';c.fillText(active?'✓':String(k+1),x,y+3.5);}
 let [px,py]=point(g.pos);const p=point(g.pos);
 for(let d=0;d<4;d++){if(!(g.map[g.pos]&DIR[d].bit))continue;let j=neighbor(g.pos,d),[x,y]=point(j);c.strokeStyle='#f9df9870';c.lineWidth=1.8;c.strokeRect(x-CELL*.4,y-CELL*.4,CELL*.8,CELL*.8);}
 if(flash>0){c.strokeStyle='#b8fce9';c.lineWidth=2;c.globalAlpha=flash/18;c.beginPath();c.arc(px,py,23+(18-flash)*1.5,0,2*Math.PI);c.stroke();c.globalAlpha=1;}
 shape(c,px+1,py+3,13,'#112319aa');shape(c,px,py,12,'#edd196');shape(c,px,py,8,'#163329');c.fillStyle='#edd196';c.beginPath();c.moveTo(px,py-6);c.lineTo(px+5,py+5);c.lineTo(px,py+2);c.lineTo(px-5,py+5);c.closePath();c.fill();
 c.fillStyle='#91a695';c.font='10px monospace';c.textAlign='center';for(let x=0;x<W;x++)c.fillText(String.fromCharCode(65+x),M+(x+.5)*CELL,13);for(let y=0;y<H;y++)c.fillText(String(y+1),9,M+(y+.5)*CELL+4);
 c.restore();
}
function init(){const q=new URLSearchParams(location.search).get("seed");start(q&&/^[0-9a-f]{1,8}$/i.test(q)?parseInt(q,16):seed());$('loading').hidden=true;const cv=L.mainCanvas;cv.setAttribute('aria-hidden','true');cv.addEventListener('pointerup',e=>{if(!g||g.state!=='play')return;let b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*S/b.width,y=(e.clientY-b.top)*S/b.height;let col=Math.floor((x-M)/CELL),row=Math.floor((y-M)/CELL);if(col<0||col>=W||row<0||row>=H)return;const i=row*W+col;for(let d=0;d<4;d++)if(neighbor(g.pos,d)===i){move(d);break;}});}
function update(){anim++;if(flash>0)flash--;if(document.activeElement?.tagName==='INPUT')return;for(const [d,k,w] of [[0,'ArrowUp','KeyW'],[1,'ArrowRight','KeyD'],[2,'ArrowDown','KeyS'],[3,'ArrowLeft','KeyA']]){if(L.keyWasPressed(k)||L.keyWasPressed(w)){move(d);break;}}}
for(const b of document.querySelectorAll('[data-d]'))b.onclick=()=>move(+b.dataset.d);
$('scan').onclick=$('mScan').onclick=scanRoute;$('new').onclick=()=>start();$('again').onclick=()=>{start();root.focus();};$('retry').onclick=()=>{start(g.seed);root.focus();};$('lang').onclick=()=>{lang=lang==='th'?'en':'th';localize();};
document.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&!['INPUT','TEXTAREA'].includes(document.activeElement?.tagName))e.preventDefault();},{passive:false});
L.setGLEnable(false);L.setCanvasFixedSize(L.vec2(S));L.setCanvasPixelRatio(1);L.setTouchGamepadEnable(false);L.setSoundEnable(false);L.setInputPreventDefault(false);L.setDebugWatermark(false);
L.engineInit(init,update,()=>{},draw,()=>{},[],root).catch(e=>{$('loading').hidden=false;$('loading').textContent='Unable to start game / โหลดเกมไม่สำเร็จ';console.error(e);});
