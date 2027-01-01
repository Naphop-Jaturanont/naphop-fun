import {W,H,TOP,STAGES,makeWorld} from './levels.mjs?v=4';
export const DT=1/120,GRAVITY=1640,JUMP=820,SPEED=415,HALF=15,STAND=48,CROUCH=25;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const near=(a,b,r)=>Math.abs(a-b)<r;
export class Game{
 constructor(){this.world=makeWorld();this.platformById=new Map(this.world.platforms.map(p=>[p.id,p]));this.t=0;this.deaths=0;this.hearts=new Set();this.high=0;this.won=false;this.events=[];this.prev={};this.reset(false)}
 reset(death=true){
  if(death){this.deaths++;this.events.push({type:'death',reason:this.deathReason||'fall',x:this.p?.x,y:this.p?.y});}
  this.p={x:113,y:0,vx:0,vy:0,ground:this.world.platforms[0],crouch:false,face:1,coyote:0.1,buffer:0};
  this.world.crate.x=563;for(const p of this.world.platforms){p.brokenUntil=0;p.contact=0;p.fakeAt=-10}for(const g of this.world.gates)g.open=false;for(const s of this.world.switches)s.active=false;for(const t of this.world.torches)t.litUntil=0;
  for(const s of this.world.slimes)s.x=s.baseX;
  this.lamp=true;this.raised=false;this.heat=0;this.cool=0;this.won=false;this.events.push({type:'born'})
 }
 stage(y=this.p.y){return clamp(Math.floor(Math.max(0,y)/H),0,4)}
 event(type,extra={}){this.events.push({type,...extra})}
 takeEvents(){const e=this.events;this.events=[];return e}
 solid(p){return p===this.world.crate||(p.kind!=='fake'&&p.brokenUntil<=this.t)}
 update(dt,input={}){
  if(this.won)return;dt=Math.min(dt,.025);this.t+=dt;
  const p=this.p,oldY=p.y,oldX=p.x,oldStage=this.stage(),go=(input.right?1:0)-(input.left?1:0);
  const edge=key=>!!input[key]&&!this.prev[key];
  if(edge('lamp')){this.lamp=!this.lamp;this.event('lamp')}
  this.cool=Math.max(0,this.cool-dt);
  this.raised=!!input.raise&&this.lamp&&this.cool<=0;
  if(this.raised){this.heat+=dt*.37;if(this.heat>=1){this.heat=1;this.cool=3.2;this.raised=false;this.event('overload')}}
  else this.heat=Math.max(0,this.heat-dt*(this.cool>0?.34:.30));
  for(const a of this.world.platforms){
   let old=a.x;a.x=a.baseX+(a.kind==='moving'?Math.sin(this.t*2*Math.PI/a.period)*a.dx:0);
   if(p.ground===a&&this.solid(a))p.x+=a.x-old;
   if(a.kind==='break'&&p.ground===a&&this.solid(a)){
    a.contact+=dt;if(a.contact>.73){a.brokenUntil=this.t+5;a.contact=0;p.ground=null;this.event('crack')}
   }else if(a.contact>0)a.contact=Math.max(0,a.contact-dt*.75)
  }
  p.crouch=!!input.down;
  // Releasing crouch beneath the overhead obstacle does not expand the capsule into stone.
  for(const b of this.world.beams)if(p.x+HALF>b.x&&p.x-HALF<b.x+b.w&&p.y<b.y&&p.y+STAND>b.y)p.crouch=true;
  const ph=p.crouch?CROUCH:STAND;
  const target=go*SPEED*(p.crouch?.57:1);p.vx=target; if(go)p.face=go;
  if(edge('jump'))p.buffer=.12;else p.buffer=Math.max(0,p.buffer-dt);
  if(p.ground)p.coyote=.09;else p.coyote=Math.max(0,p.coyote-dt);
  if(p.buffer>0&&p.coyote>0&&!p.crouch){p.vy=JUMP;p.ground=null;p.coyote=0;p.buffer=0;this.event('jump')}
  if(!input.jump&&this.prev.jump&&p.vy>340)p.vy=340;
  const carryX=p.x;let nx=clamp(p.x+p.vx*dt,HALF+32,W-HALF-32);
  for(const b of this.world.beams){
   if(p.y+ph>b.y&&p.y<b.y+b.h&&nx+HALF>b.x&&nx-HALF<b.x+b.w){
    if(carryX<=b.x-HALF+.01)nx=b.x-HALF;else if(carryX>=b.x+b.w+HALF-.01)nx=b.x+b.w+HALF;else nx=carryX
   }
  }
  const box=this.world.crate;
  if(p.y<box.y+box.h-2&&p.y+ph>box.y&&nx+HALF>box.x-box.w/2&&nx-HALF<box.x+box.w/2){
   if(carryX<box.x&&go>0&&p.ground){box.x=clamp(nx+HALF+box.w/2,502,W-36-box.w/2);nx=box.x-box.w/2-HALF}
   else if(carryX>box.x&&go<0&&p.ground){box.x=clamp(nx-HALF-box.w/2,502,W-36-box.w/2);nx=box.x+box.w/2+HALF}
   else nx=carryX<box.x?box.x-box.w/2-HALF:box.x+box.w/2+HALF
  }
  p.x=nx;
  if(p.ground){const g=p.ground,w=g===box?box.w:g.w;if(!this.solid(g)||!near(p.x,g.x,w/2+HALF*.88)){p.ground=null;p.vy=Math.min(p.vy,0)}else p.y=g===box?box.y+box.h:g.y}
  if(!p.ground){
   p.vy-=GRAVITY*dt;let ny=p.y+p.vy*dt;
   if(p.vy>0){
    for(const g of this.world.gates)if(!g.open&&p.y+ph<=g.y+1&&ny+ph>=g.y){ny=g.y-ph;p.vy=0;this.event('blocked',{gate:g.id})}
    for(const b of this.world.beams)if(p.x+HALF>b.x&&p.x-HALF<b.x+b.w&&p.y+ph<=b.y+1&&ny+ph>=b.y){ny=b.y-ph;p.vy=0}
   }else{
    let land=null,ly=-Infinity;
    for(const a of this.world.platforms)if(a.kind==='fake'&&p.y>=a.y-.5&&ny<=a.y&&near(p.x,a.x,a.w/2+HALF*.92)&&this.t-a.fakeAt>1){a.fakeAt=this.t;this.event('fake',{x:p.x,y:a.y,platform:a.id})}
    for(const a of this.world.platforms)if(this.solid(a)&&p.y>=a.y-.5&&ny<=a.y&&near(p.x,a.x,a.w/2+HALF*.92)&&a.y>ly){land=a;ly=a.y}
    if(p.y>=box.y+box.h-.5&&ny<=box.y+box.h&&near(p.x,box.x,box.w/2+HALF*.92)&&box.y+box.h>ly){land=box;ly=box.y+box.h}
    if(land){if(p.vy<-130)this.event('land');p.ground=land;p.vy=0;ny=ly}
   }p.y=ny;
  }
  if(edge('interact')){
   for(const s of this.world.switches)if(near(p.x,s.x,82)&&near(p.y+20,s.y,78)){s.active=true;const gate=this.world.gates.find(g=>g.id===s.gate);gate.open=true;this.event('switch')}
  }
  for(const t of this.world.torches)if(this.raised&&near(p.x,t.x,100)&&near(p.y+20,t.y,90)){if(t.litUntil<=this.t)this.event('torch');t.litUntil=this.t+14}
  const tg=this.world.gates.find(g=>g.kind==='torches');if(tg&&!tg.open&&this.world.torches.every(t=>t.litUntil>this.t)){tg.open=true;this.event('switch')}
  for(const a of this.world.hazards)if(near(p.x,a.x,a.w/2+HALF*.5)&&p.y>=a.y-5&&p.y<=a.y+22){this.deathReason=a.kind;this.prev={...input};this.reset(true);return}
  for(const s of this.world.slimes){
   if(s.chase&&(!this.lamp||this.cool>0)&&near(p.y,s.y,74)&&near(p.x,s.x,220))s.x=clamp(s.x+Math.sign(p.x-s.x)*120*dt,s.baseX-98,s.baseX+98);
   else s.x=s.baseX+Math.sin(this.t*1.75+s.stage)*s.range;
   if(near(p.x,s.x,26)&&p.y<s.y+26&&p.y+ph>s.y+2){this.deathReason='slime';this.prev={...input};this.reset(true);return}
  }
  if(p.y<-70){this.deathReason='fall';this.prev={...input};this.reset(true);return}
  for(const h of this.world.hearts){const a=this.platformById.get(h.platformId);if(a&&a.kind==='moving')h.x=a.x;}
  for(const h of this.world.hearts)if(!this.hearts.has(h.id)&&near(p.x,h.x,38)&&near(p.y+20,h.y,46)){this.hearts.add(h.id);this.event('heart',{heart:h})}
  if(this.stage()!==oldStage)this.event('stage',{stage:this.stage()});
  this.high=Math.max(this.high,p.y);
  if(p.y>=TOP-3&&near(p.x,450,80)&&p.ground){this.won=true;this.event('win')}
  this.prev={...input};
 }
}
