// Journey keepsake: generated on the player's device. No tracking or uploads.
export const PUBLIC_GAME_URL='https://naphop-jaturanont.github.io/naphop-fun/move-on/';
const clampInt=(v,min,max)=>Math.max(min,Math.min(max,Math.floor(Number(v)||0)));
export function runSummary({seconds,hearts,total,deaths}){
 const max=clampInt(total,1,99);
 return Object.freeze({seconds:clampInt(seconds,0,604799),hearts:clampInt(hearts,0,max),total:max,deaths:clampInt(deaths,0,999999)});
}
export function formatTime(seconds){const s=Math.max(0,Math.floor(seconds));return (s>=3600?Math.floor(s/3600)+':':'')+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
export function parseChallenge(search){
 const raw=new URLSearchParams(search).get('j');
 if(!raw||!/^\d{1,6}\.\d{1,2}\.\d{1,2}\.\d{1,6}$/.test(raw))return null;
 const [seconds,hearts,total,deaths]=raw.split('.').map(Number);
 if(seconds>604799||total<1||total>99||hearts>total||deaths>999999)return null;
 return runSummary({seconds,hearts,total,deaths});
}
export function challengeLink(run,enabled=false){
 const u=new URL(PUBLIC_GAME_URL);
 if(enabled){const r=runSummary(run);u.searchParams.set('j',[r.seconds,r.hearts,r.total,r.deaths].join('.'))}
 return u.href;
}
export const MOTTOS=[
 {th:'ไม่ต้องลืม เพื่อเริ่มใหม่',en:'You can begin again without forgetting.'},
 {th:'ก้าวเล็ก ๆ ก็ยังเป็นการก้าวไปข้างหน้า',en:'Small steps are still steps forward.'},
 {th:'เราไม่จำเป็นต้องรีบไปถึงจุดหมาย',en:'There is no need to rush the journey.'}
];
const L=(lang,th,en)=>lang==='th'?th:en;
export function invitation(run,lang='th',motto=0,challenge=false){
 const r=runSummary(run),q=MOTTOS[motto]||MOTTOS[0],url=challengeLink(r,challenge);
 const hook=L(lang,'MOVE ON · เกมปีนผ่านห้วงอารมณ์ทั้งห้า','MOVE ON · A quiet climb through five emotions.');
 const line=q[lang==='th'?'th':'en'];
 const score=challenge?L(lang,`เส้นทางของฉัน: ${formatTime(r.seconds)} · หัวใจ ${r.hearts}/${r.total} · เริ่มใหม่ ${r.deaths} ครั้ง\nลองสร้างเส้นทางของคุณดูนะ`,`My journey: ${formatTime(r.seconds)} · ${r.hearts}/${r.total} memories · ${r.deaths} restarts\nTake the climb at your own pace.`):L(lang,'ลองเดินทางไปในจังหวะของตัวเองนะ','Take the climb at your own pace.');
 return {text:[hook,'“'+line+'”',score].join('\n'),url};
}
function gradient(ctx,x,y,x2,y2,stops){const g=ctx.createLinearGradient(x,y,x2,y2);stops.forEach(s=>g.addColorStop(...s));return g}
function rand(seed){let n=seed;return()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296}}
function line(ctx,x,y,tx,ty,stroke,w=1){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.stroke()}
function circle(ctx,x,y,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function heart(ctx,x,y,s,fill){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle=fill;ctx.beginPath();
 ctx.moveTo(0,6);ctx.bezierCurveTo(-26,-13,-22,-35,-7,-31);ctx.bezierCurveTo(-2,-30,0,-25,0,-23);
 ctx.bezierCurveTo(0,-25,2,-30,7,-31);ctx.bezierCurveTo(22,-35,26,-13,0,6);ctx.fill();ctx.restore();
}
function txt(ctx,s,x,y,{font='24px Verdana, Thai, sans-serif',color='#f4efe0',align='left'}={}){
 ctx.font=font;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillStyle=color;ctx.fillText(s,x,y)
}
function wrap(ctx,s,maxWidth,limit,lang){
 const seg=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(lang,{granularity:'word'}).segment(s)].map(x=>x.segment):s.split(/(?<=\s)|(?=\s)/);
 const lines=[];let current='';
 for(const w of seg){const test=current+w;if(ctx.measureText(test).width>maxWidth&&current.trim()){lines.push(current.trim());current=w.trimStart()}else current=test}
 if(current.trim())lines.push(current.trim());
 if(lines.length<=limit)return lines;
 return lines.slice(0,limit-1).concat(lines.slice(limit-1).join(' '));
}
export function paintJourneyCard(canvas,run,lang='th',motto=0,{qa=false}={}){
 const r=runSummary(run),q=MOTTOS[motto]||MOTTOS[0],w=1080,h=1350;
 canvas.width=w;canvas.height=h;
 const c=canvas.getContext('2d');if(!c)throw Error('Canvas unavailable');
 const rng=rand(92),th=lang==='th',textFace=th?'Thai, Tahoma, sans-serif':'Verdana, Arial, sans-serif',quoteFace=th?'Thai, Tahoma, sans-serif':'Georgia, Times New Roman, serif';
 c.fillStyle=gradient(c,0,0,1080,1350,[[0,'#101923'],[.42,'#172f31'],[.82,'#473d37'],[1,'#151e23']]);c.fillRect(0,0,w,h);
 // Tiny ink-grain texture; generated, not an image asset.
 for(let i=0;i<16500;i++){const x=rng()*w,y=rng()*h;c.fillStyle=i%2?'#f8e3b90b':'#00000013';c.fillRect(x,y,1+rng()*2,1+rng()*2)}
 // Oversized rings mark the five distinct moods; path climbs toward the opening.
 const palettes=['#b899dc','#c5736d','#83bdd5','#bcb7bd','#d5e8a4'];
 const centerX=547,centerY=510;
 const glow=c.createRadialGradient(centerX,centerY,8,centerX,centerY,530);
 glow.addColorStop(0,'#f4efba5e');glow.addColorStop(.43,'#99bc9e29');glow.addColorStop(1,'#16292f00');
 c.fillStyle=glow;c.fillRect(45,188,990,680);
 for(let i=0;i<5;i++){
  c.strokeStyle=palettes[i]+'80';c.lineWidth=i===4?3:1.5;c.beginPath();
  c.ellipse(centerX,centerY,140+i*53,213+i*53,-.42,0,Math.PI*2);c.stroke();
 }
 for(let i=0;i<58;i++){const x=112+rng()*858,y=246+rng()*494;if(Math.hypot(x-centerX,(y-centerY)*.91)>420)continue;circle(c,x,y,.8+rng()*2.1,i%5===0?'#fff3c7c2':'#e8e9d850')}
 const moon=c.createRadialGradient(600,378,10,600,378,190);
 moon.addColorStop(0,'#ffedafdd');moon.addColorStop(.30,'#e5d79e5c');moon.addColorStop(1,'#e1df9c00');
 c.fillStyle=moon;c.fillRect(370,155,460,460);
 circle(c,600,378,91,'#e9e6b9');
 // Distant carved stone silhouettes, layering a unique shape rather than using flat rectangles.
 for(let i=0;i<8;i++){
  const x=126+i*113,y=645+(rng()-.5)*90,ww=75+rng()*40;
  c.fillStyle=i%2?'#22363e':'#2b3c42';c.beginPath();c.moveTo(x-ww*.5,760);c.lineTo(x-ww*.8,y+55);c.lineTo(x-ww*.24,y-35-rng()*40);c.lineTo(x+ww*.35,y);c.lineTo(x+ww*.6,760);c.fill();
 }
 const pts=[[115,733],[273,671],[417,620],[565,565],[705,501],[846,451]];
 c.lineWidth=2;c.setLineDash([6,14]);c.strokeStyle='#f0dfa68c';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.lineTo(950,352);c.stroke();c.setLineDash([]);
 for(let i=0;i<pts.length;i++){
  const [x,y]=pts[i],ww=115+(i%2)*25;
  c.fillStyle='#151d25';c.beginPath();c.moveTo(x-ww/2,y);c.lineTo(x+ww/2,y);c.lineTo(x+ww*.38,y+20);c.lineTo(x-ww*.08,y+49);c.lineTo(x-ww*.43,y+24);c.closePath();c.fill();
  line(c,x-ww/2,y,x+ww/2,y,palettes[Math.min(i,4)],3);
 }
 // Tiny traveler (the game's familiar heart + white eyes) and warm lantern.
 c.save();c.translate(705,501);c.fillStyle='#080e16';
 c.beginPath();c.ellipse(0,-57,21,26,0,0,Math.PI*2);c.fill();
 c.beginPath();c.moveTo(-18,-47);c.quadraticCurveTo(-26,-24,-24,-8);c.lineTo(20,-8);c.quadraticCurveTo(24,-30,17,-46);c.closePath();c.fill();
 line(c,-8,-13,-12,0,'#080e16',11);line(c,10,-13,16,0,'#080e16',11);line(c,13,-40,41,-28,'#080e16',9);
 circle(c,42,-27,24,'#e6c58c26');circle(c,42,-27,11,'#ffcc78bf');circle(c,42,-27,6,'#fff1bc');circle(c,-7,-59,3.4,'#fff8ef');circle(c,7,-59,3.4,'#fff8ef');heart(c,0,-30,.35,'#dd777f');c.restore();
 // Mask artwork below the collector's text area.
 c.fillStyle=gradient(c,0,730,0,930,[[0,'#181f2400'],[1,'#182128']]);c.fillRect(0,730,w,220);
 c.fillStyle='#182128';c.fillRect(0,920,w,430);
 // Frame & editorial typography.
 c.strokeStyle='#d9caa0a0';c.lineWidth=2;c.strokeRect(45,45,w-90,h-90);
 for(const [x,y,sx,sy] of [[45,45,1,1],[1035,45,-1,1],[45,1305,1,-1],[1035,1305,-1,-1]]){
  line(c,x,y,x+sx*25,y,'#fff1cb',4);line(c,x,y,x,y+sy*25,'#fff1cb',4);
 }
 txt(c,'AZIENDA   ·   THE ASCENT',82,95,{font:'700 20px Verdana, sans-serif',color:'#d8c99c'});
 txt(c,'01—05',998,95,{font:'20px Verdana, sans-serif',color:'#d8c99c',align:'right'});
 txt(c,'MOVE ON',540,215,{font:'112px Georgia, serif',align:'center'});
 txt(c,L(lang,'การเดินทางหนึ่งครั้งเสร็จสิ้น','JOURNEY COMPLETE'),540,268,{font:'700 24px '+textFace,color:'#dbe7b5',align:'center'});
 const quoteFont='700 46px '+quoteFace;
 c.font=quoteFont;
 const lines=wrap(c,q[th?'th':'en'],860,3,lang);
 const size=lines.length>2?38:46;
 let y=846;for(const s of lines){let fs=size;c.font='700 '+fs+'px '+quoteFace;while(c.measureText(s).width>860&&fs>25){fs--;c.font='700 '+fs+'px '+quoteFace}txt(c,s,540,y,{font:c.font,align:'center'});y+=59}
 line(c,105,1003,975,1003,'#c6c8a66e',1.5);
 const details=[
  [formatTime(r.seconds),L(lang,'เวลา','TIME')],
  [r.hearts+'/'+r.total,L(lang,'ความทรงจำ','MEMORIES')],
  [String(r.deaths),L(lang,'เริ่มใหม่','RESTARTS')]
 ];
 for(let i=0;i<3;i++){
  const x=230+i*310;if(i)line(c,x-155,1034,x-155,1152,'#c6c8a64e',1);
  txt(c,details[i][0],x,1093,{font:'700 48px Georgia, serif',color:'#e9e8ae',align:'center'});
  txt(c,details[i][1],x,1135,{font:'700 22px '+textFace,color:'#c1cdbd',align:'center'});
 }
 // Beads represent the total collected, not which chapters were completed.
 const span=Math.min(58,820/Math.max(1,r.total-1)),start=(w-(r.total-1)*span)/2;
 for(let i=0;i<r.total;i++){const x=start+span*i;if(i<r.hearts)heart(c,x,1198,Math.min(.42,span/45),'#d8dba1');else {c.strokeStyle='#b2b7a16e';c.lineWidth=2;c.beginPath();c.arc(x,1191,Math.min(6,span/3.5),0,Math.PI*2);c.stroke()}}
 txt(c,'naphop-jaturanont.github.io/naphop-fun/move-on',540,1260,{font:'19px Verdana, sans-serif',color:'#b6c5b9',align:'center'});
 if(qa){c.fillStyle='#372c24';c.fillRect(348,300,384,43);txt(c,'QA REPLAY · SAMPLE CARD',540,330,{font:'700 18px Verdana,sans-serif',color:'#ffe2a0',align:'center'})}
}
export function cardBlob(canvas){return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('Card export failed')),'image/png'))}
