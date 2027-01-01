// Original stage illustration system. The only geometry here is decoration.
// Stable, bounded caches avoid generating hundreds of paths every animation frame.
const TAU=Math.PI*2,R=(a,b=0)=>{let n=Math.sin(a*127.1+b*311.7)*43758.5453123;return n-Math.floor(n)};
const mod=(x,n)=>((x%n)+n)%n;
const P=[
 {a:'#231b48',b:'#80558a',c:'#b99bbf',fog:'#8e6ca2',d:'#1a1834',e:'#090c19',orb:'#ddc9df',accent:'#a68fc6'},
 {a:'#391e32',b:'#a24e42',c:'#e29a66',fog:'#c96a50',d:'#3c202a',e:'#150c1a',orb:'#f79d61',accent:'#dc694d'},
 {a:'#14364d',b:'#32576d',c:'#8fb9c8',fog:'#5f919d',d:'#172d45',e:'#081825',orb:'#aad3d9',accent:'#63bdcd'},
 {a:'#2a3046',b:'#4d4e63',c:'#9da1ad',fog:'#8d8eaa',d:'#22283c',e:'#101420',orb:'#adb4c2',accent:'#9b9cae'},
 {a:'#314f42',b:'#78936a',c:'#e7ca8b',fog:'#afba87',d:'#284437',e:'#14291f',orb:'#ffe8ae',accent:'#b5d198'}
];
const poly=(c,p,fill,stroke=null,width=1)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}};
const line=(c,x,y,xx,yy,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke()};
const arc=(c,x,y,r,col,w=1)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
const blob=(c,x,y,r,rgba)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba);g.addColorStop(1,rgba.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
const tree=(c,x,y,s,seed,col,kind=0)=>{
 c.save();c.translate(x,y);c.scale(s,s);c.lineCap='round';
 function limb(x,y,L,a,w,depth,i){const xx=x+Math.cos(a)*L,yy=y+Math.sin(a)*L;
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(xx-x)*.25+L*.09,y+(yy-y)*.65,xx,yy);c.strokeStyle=col;c.lineWidth=w;c.stroke();
  if(depth>0){limb(xx,yy,L*(.54+R(i,81)*.14),a-.36-R(i,92)*.52,w*.56,depth-1,i*2+1);limb(xx,yy,L*(.51+R(i,59)*.18),a+.35+R(i,49)*.50,w*.53,depth-1,i*2+2)}
  else if(kind){c.fillStyle=col;c.beginPath();c.ellipse(xx,yy,9+R(i,5)*10,5+R(i,8)*6,a,0,TAU);c.fill()}
 }
 limb(0,0,100,-Math.PI/2+(R(seed,6)-.5)*.33,14,4,seed+1);c.restore()
};
const gear=(c,x,y,r,seed,col,accent)=>{c.save();c.translate(x,y);c.rotate(seed*.41);
 c.beginPath();for(let n=0;n<48;n++){const a=n*TAU/48,rr=r*(n%4<2?1:.85);n?c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):c.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}c.closePath();c.fillStyle=col;c.fill();
 arc(c,0,0,r*.68,accent,2);arc(c,0,0,r*.28,accent,2);
 for(let j=0;j<6;j++){const a=j*TAU/6;line(c,Math.cos(a)*r*.3,Math.sin(a)*r*.3,Math.cos(a)*r*.65,Math.sin(a)*r*.65,accent,3)}c.restore()};
const ruinedArch=(c,x,y,w,h,col,accent,seed)=>{
 c.save();c.translate(x,y);
 c.beginPath();c.moveTo(-w/2,0);c.lineTo(-w/2,-h+w/2);c.arc(0,-h+w/2,w/2,Math.PI,0);c.lineTo(w/2,0);c.lineTo(w/2-13,0);c.lineTo(w/2-13,-h+w/2);c.arc(0,-h+w/2,w/2-13,0,Math.PI,true);c.lineTo(-w/2+13,0);c.closePath();c.fillStyle=col;c.fill();
 for(let j=10;j<h-w/2;j+=21){line(c,-w/2,-j,-w/2+13,-j,accent,1);line(c,w/2-13,-j,w/2,-j,accent,1)}
 for(let j=0;j<8;j++){const a=Math.PI+j*Math.PI/7;line(c,Math.cos(a)*(w/2-13),-h+w/2+Math.sin(a)*(w/2-13),Math.cos(a)*w/2,-h+w/2+Math.sin(a)*w/2,accent,1)}c.restore()
};
const cache=new Map(),TW=1080,TH=820;
function newCanvas(w,h){const cv=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');cv.width=w;cv.height=h;return cv}
function layer(stage,k){
 const id=stage+':'+k;if(cache.has(id))return cache.get(id);
 const cv=newCanvas(TW,TH),c=cv.getContext('2d'),p=P[stage];
 c.translate(90,0);const col=k===0?p.d+'cc':k===1?p.d+'ee':p.e,edge=k===0?p.accent+'28':p.accent+'38';
 // Repeating vertically faded panels preserve smooth parallax when climbing the tower.
 for(let side=0;side<2;side++){
   c.save();if(side){c.translate(900,0);c.scale(-1,1)}
   const seed=stage*39+k*22+side*8;
   if(stage===0||stage===4){
    // Deep woodland / open garden, with fern silhouettes along outer ridges.
    for(let i=0;i<5;i++){const y=120+i*157+R(i,seed)*90,x=-115+R(i,seed+2)*(240-k*45),peak=80+R(i,seed+4)*72;
     poly(c,[[-115,y+100],[x-20,y-peak],[x+40,y-peak*.9],[x+100,y-peak*.3],[x+145,y+100]],col);
     tree(c,x+30,y+38,.75+R(i,seed+7)*.65,k*40+i+seed,col,stage===4);
     if(k===0&&stage===4)for(let j=0;j<5;j++){let px=x+j*19,py=y+41;line(c,px,py,px-10+R(j,seed)*18,py-28,edge,2)}
    }
   }else if(stage===1){
    // Tooth-like basalt and glowing faults; never painted as traversable ledges.
    for(let i=0;i<5;i++){const y=136+i*153+R(i,seed)*55,x=8+R(i,seed+2)*(150-k*20),h=125+R(i,seed+5)*128;
      poly(c,[[-150,y+105],[-40,y-h*.9],[x-35,y-h*.95],[x+25,y-h],[x+52,y-h*.36],[x+73,y+100]],col);
      line(c,x+21,y-h+11,x-1,y-h*.6,edge,2);line(c,x-1,y-h*.6,x+26,y-h*.35,edge,2);line(c,x+26,y-h*.35,x+6,y+8,edge,1.5);
    }
   }else if(stage===2){
    // Immense, broken astronomical machinery and suspended wire rails.
    for(let i=0;i<3;i++){const y=170+i*245+R(i,seed)*52,x=28+R(i,seed+2)*120;
      c.fillStyle=col;c.fillRect(x-85,y-166,55,205);ruinedArch(c,x+9,y+45,110,215,col,edge,i);
      gear(c,x+18+k*(-12),y-45,42+R(i,seed+3)*30,i+seed,col,edge);gear(c,x-54,y+7,30,i+seed+12,col,edge);
      for(let j=0;j<4;j++)line(c,x-22+j*28,y-160,x-22+j*28,y+65,edge,1)
    }
   }else{
    // Empty cathedral windows, collapsed columns and distant silhouettes.
    for(let i=0;i<4;i++){const y=160+i*193+R(i,seed)*40,x=15+R(i,seed+2)*(165-k*26);
      ruinedArch(c,x,y+24,100+R(i,seed+4)*30,180,col,edge,seed+i);
      poly(c,[[-95,y+63],[-28,y-180],[x-52,y-180],[x-48,y+63]],col);
      for(let j=0;j<7;j++){const yy=y-148+j*26;line(c,x-50,yy,x-24,yy+2,edge,1)}
      if(k===2)poly(c,[[x-120,y+45],[x-28,y-20],[x+53,y+45]],col)
    }
   }c.restore()
 }
 c.setTransform(1,0,0,1,0,0);
 c.globalCompositeOperation='destination-in';const mask=c.createLinearGradient(0,0,0,TH);mask.addColorStop(0,'#0000');mask.addColorStop(.14,'#000');mask.addColorStop(.86,'#000');mask.addColorStop(1,'#0000');c.fillStyle=mask;c.fillRect(0,0,TW,TH);c.globalCompositeOperation='source-over';
 cache.set(id,cv);return cv
}
export function paintAtmosphere(c,stage,cam,vh,vw,time,reduced){
 const p=P[stage],t=reduced?0:time;const margin=Math.max(100,(vw-900)/2+15),center=stage===4?540:stage===2?510:396;
 c.save();
 // A softly lit vanishing point provides real focal hierarchy rather than generic gradients.
 const g=c.createLinearGradient(0,0,0,vh);g.addColorStop(0,p.a);g.addColorStop(.43,p.b);g.addColorStop(.76,p.a);g.addColorStop(1,p.e);c.globalAlpha=.82;c.fillStyle=g;c.fillRect(-margin,0,900+margin*2,vh);
 c.globalAlpha=1;blob(c,center,vh*.28,Math.max(340,vh*.62),p.fog+'82');
 const ox=center+74,oy=vh*.26,r=Math.min(87,vh*.15);
 blob(c,ox,oy,r*2.45,p.orb+'45');
 if(stage!==3){c.save();c.globalAlpha=stage===0?.47:stage===1?.23:stage===2?.20:.67;c.fillStyle=p.orb;c.beginPath();c.arc(ox,oy,r,0,TAU);c.fill();
 if(stage===0){c.clip();c.fillStyle=p.a;c.globalAlpha=.78;c.beginPath();c.arc(ox+13,oy-8,r*.78,0,TAU);c.fill()}c.restore()}
 else{for(let j=0;j<3;j++){c.globalAlpha=.12;line(c,ox-55+j*22,oy-75,ox-120+j*24,oy+200,p.orb,9)}c.globalAlpha=1}
 // Hand-drawn ridge lines provide an immense scale behind the playable shaft.
 for(let j=0;j<4;j++){let yy=vh*(.43+j*.16),pts=[[-margin,yy+100]];for(let i=0;i<=20;i++){let x=-margin+i*(900+margin*2)/20;let h=46+R(i,stage*17+j)*110+j*14;pts.push([x,yy-h*(.3+.7*Math.abs((x-450)/580))])}pts.push([900+margin,yy+200],[900+margin,vh+200],[-margin,vh+200]);c.globalAlpha=.12+j*.12;poly(c,pts,j<2?p.d:p.e);c.globalAlpha=1}
 for(let k=0;k<3;k++){
   const tile=layer(stage,k),step=TH*.75,off=mod(cam*(.11+k*.19),step);c.globalAlpha=.47+k*.14;
   for(let y=-step+off-TH*.28;y<vh+step;y+=step)c.drawImage(tile,-90,y);
 }
 c.globalAlpha=1;
 // Distinct atmospheric signatures: ash, rain, star dust, clock motes and golden pollen.
 if(!reduced){
  for(let i=0;i<35;i++){const x=mod(R(i,stage+9)*1050+t*(stage===1?14:stage===3?-9:3)*(i%2?1:-1),1050)-75,y=mod(R(i,stage+11)*vh+t*(stage===3?138:stage===1?-31:-9)+cam*.15,vh);
   c.globalAlpha=.08+R(i,8)*.24;
   if(stage===3){line(c,x,y,x-5,y+16,p.orb,.8)}else if(stage===1){line(c,x,y,x+1,y+5,p.orb,1.3)}else{c.fillStyle=p.orb;c.beginPath();c.arc(x,y,.6+R(i,13)*1.15,0,TAU);c.fill()}
  }c.globalAlpha=1
 }
 // Very subtle film grain, cached rather than generated per frame.
 if(!cache.has('grain')){
    const grain=newCanvas(128,128),gc=grain.getContext('2d'),d=gc.createImageData(128,128);
    for(let i=0;i<128*128;i++){let v=R(i,77)>.5?255:0;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=Math.floor(R(i,80)*15)}
    gc.putImageData(d,0,0);cache.set('grain',grain)
 }
 c.fillStyle=c.createPattern(cache.get('grain'),'repeat');c.globalAlpha=.5;c.fillRect(-margin,0,900+margin*2,vh);c.restore()
}
export function paintSurface(c,x,y,w,h,depth,stage,kind,seed,disclosed,time,reduced){
 const p=P[stage];c.save();
 // Shadow and inner bevel define the actual safe top collision plane.
 c.beginPath();c.rect(x,y+1,w,h-1);c.clip();line(c,x,y+4,x+w,y+4,'#ffffff26',1);
 for(let j=0;j<Math.floor(w/21);j++){const px=x+3+j*21,py=y+8+R(j,seed)*7;
  if(kind==='moving'){c.fillStyle='#0f253aaa';c.fillRect(px,y+5,15,Math.max(5,h-9));line(c,px+3,y+8,px+12,y+8,'#89dbe266',1)}
  else{
   const ww=6+R(j,seed+2)*10;c.fillStyle='#090d1940';c.fillRect(px,py,ww,5+R(j,seed+3)*7);line(c,px,py,px+ww,py,p.accent+'38',1);
   if(j%3===0){line(c,px+12,y+7,px+9,y+13,'#00000066',1);line(c,px+9,y+13,px+14,y+h-1,'#00000066',1)}
  }
 }
 c.restore();c.save();
 if(stage===4&&kind==='solid'){
  // Grass never extends beyond ledge ends; small moss tufts identify the safe resting mood.
  for(let i=0;i<Math.floor(w/19);i++){const px=x+9+i*19;if(px>x+w-8)break;const hh=3+R(i,seed)*6;line(c,px,y-1,px-2,y-hh,'#afc88b',1.3);line(c,px,y-1,px+3,y-hh*.72,'#769f71',1.5);
   if(i%5===1){c.fillStyle='#eed8a4';c.beginPath();c.arc(px+3,y-hh*.72,1.6,0,TAU);c.fill()}}
 }else if(stage===1&&kind==='break'){
  for(let j=1;j<4;j++){const px=x+w*j/4,breath=reduced?.5:.35+.18*Math.sin(time*3+j);c.globalAlpha=breath;line(c,px,y+3,px-6,y+11,'#ffa477',2);line(c,px-6,y+11,px+1,y+h-1,'#ff6e51',1.8)}
 }else if(kind==='moving'){for(let j=0;j<3;j++){const px=x+12+(w-24)*j/2;c.fillStyle='#99e1e4';c.beginPath();c.arc(px,y+h-4,1.8,0,TAU);c.fill()}}
 c.restore()
}
export function paintPortal(c,x,y,time,reduced){
 const t=reduced?0:time;
 c.save();blob(c,x,y-58,160,'#fff5c88b');blob(c,x,y-52,74,'#fffdebbd');
 // Twin columns and an engraved golden arch. The inner white opening remains unmistakable.
 const Path=(r,base)=>{c.beginPath();c.arc(x,y-64,r,Math.PI,0);c.lineTo(x+r,y+base);c.lineTo(x-r,y+base);c.closePath()};
 Path(48,4);c.fillStyle='#b5be8f';c.fill();Path(40,0);c.fillStyle='#425b45';c.fill();
 Path(33,0);const g=c.createLinearGradient(x,y-100,x,y);g.addColorStop(0,'#fffdee');g.addColorStop(1,'#d7f0bd');c.fillStyle=g;c.fill();
 c.strokeStyle='#f7ecc6';c.lineWidth=2;c.stroke();
 for(let j=0;j<11;j++){const a=Math.PI+j*Math.PI/10;line(c,x+Math.cos(a)*40,y-64+Math.sin(a)*40,x+Math.cos(a)*48,y-64+Math.sin(a)*48,'#dbe5aa',1.3)}
 for(let side of [-1,1]){line(c,x+side*44,y-61,x+side*44,y+2,'#e6dbac',1.5);for(let j=1;j<4;j++)line(c,x+side*48,y-j*16,x+side*40,y-j*16,'#f9eac1aa',1)}
 for(let j=0;j<20;j++){const a=R(j,2)*TAU,rr=43+R(j,3)*45,px=x+Math.cos(a+t*.12)*rr,py=y-55+Math.sin(a+t*.12)*rr;c.globalAlpha=.3+R(j,4)*.65;c.fillStyle='#fff4c5';c.beginPath();c.arc(px,py,1+R(j,1),0,TAU);c.fill()}c.restore()
}
