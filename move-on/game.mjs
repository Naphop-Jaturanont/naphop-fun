import {Game,DT} from './engine.mjs';
import {H,TOP,STAGES} from './levels.mjs';
import {Renderer} from './render.mjs';
const $=id=>document.getElementById(id),canvas=$('scene'),renderer=new Renderer(canvas);
let game=new Game(),mode='menu',returnMode='menu',last=performance.now(),acc=0,flashTime=0,storyTime=0,lastStage=-1,footAt=0,loaded=false,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let audioCtx=null,sound=true;const qa=new URLSearchParams(location.search).get('replay')==='1';let recorded=null,ri=0,rr=0;
if(qa){$('startBtn').textContent='QA REPLAY';document.querySelector('.subtitle').textContent='Recorded input run · all five stages · 4× speed';sound=false;$('soundToggle').checked=false;}
const keys=new Set(),pulse=new Set(),keymap={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',ArrowUp:'jump',KeyS:'down',ArrowDown:'down',KeyF:'lamp',ShiftLeft:'raise',ShiftRight:'raise',KeyQ:'raise',KeyE:'interact'};
function soundEffect(type){
 if(!sound)return;try{
  audioCtx??=new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();
  const a=audioCtx,t=a.currentTime,o=a.createOscillator(),gain=a.createGain();o.connect(gain);gain.connect(a.destination);let f=180,end=90,dur=.11,vol=.025,wave='sine';
  if(type==='jump'){f=230;end=420;dur=.14;vol=.038;wave='triangle'}else if(type==='land'||type==='walk'){f=85;end=44;dur=.055;vol=.016;wave='triangle'}else if(type==='heart'){f=440;end=690;dur=.22;vol=.028}else if(type==='death'){f=160;end=38;dur=.40;vol=.055;wave='triangle'}else if(type==='born'){f=120;end=280;dur=.28;vol=.025}else if(type==='switch'||type==='torch'){f=330;end=510;dur=.13}else if(type==='overload'){f=195;end=85;dur=.23;wave='square';vol=.012}else if(type==='crack'){f=85;end=50;dur=.17;wave='sawtooth';vol=.014}else if(type==='win'){f=262;end=392;dur=.65;vol=.04}
  o.type=wave;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(vol,t+.012);gain.gain.exponentialRampToValueAtTime(.001,t+dur);o.start(t);o.stop(t+dur+.02)
 }catch{}
}
function show(m){mode=m;for(const id of ['menu','pause','options','journal','maps','ending','quitScreen'])$(id).hidden=m!==id;$('hud').hidden=m==='menu'||m==='quitScreen'||(m==='options'&&returnMode==='menu');keys.clear();pulse.clear();document.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('active'));acc=0;if(m==='playing'){canvas.focus({preventScroll:true})}}
async function start(){
 if(qa&&!recorded){try{const r=await fetch('replay.json');if(!r.ok)throw Error('missing');recorded=await r.json()}catch{document.querySelector('.subtitle').textContent='Replay unavailable';return}}
 ri=0;rr=0;game=new Game();renderer.particles=[];renderer.cam=-250;lastStage=-1;storyTime=0;flashTime=0;$('storyToast').hidden=true;$('stageFlash').hidden=true;
 show('playing');stageFlash(0);soundEffect('born');updateHUD()
}
function stageFlash(i){if(lastStage===i)return;lastStage=i;const s=STAGES[i];document.documentElement.style.setProperty('--accent',s.light);$('flashNum').textContent=['I','II','III','IV','V'][i]+' / V';$('flashTitle').textContent=s.name;$('flashDesc').textContent=s.desc;$('stageFlash').hidden=false;flashTime=2.15}
function pause(){if(mode==='playing')show('pause')}
function options(from){returnMode=from;show('options')}
function backToMenu(){if(mode==='playing'||mode==='pause'){show('menu');game=new Game();lastStage=-1}else show('menu')}
$('startBtn').onclick=start;$('pauseBtn').onclick=pause;$('resumeBtn').onclick=()=>show('playing');$('optionsBtn').onclick=()=>options('menu');$('pauseOptions').onclick=()=>options('pause');$('closeOptions').onclick=()=>show(returnMode);$('quitBtn').onclick=()=>show('quitScreen');$('quitBack').onclick=()=>show('menu');$('backMenu').onclick=backToMenu;
$('restartBtn').onclick=()=>{if(confirm('เริ่มจากชั้นแรกและล้างความทรงจำในรอบนี้?'))start()};
$('playAgain').onclick=start;$('endingMenu').onclick=backToMenu;
$('soundToggle').onchange=e=>{sound=e.target.checked};$('motionToggle').checked=reduce;$('motionToggle').onchange=e=>{reduce=e.target.checked};
$('journalBtn').onclick=()=>{if(mode!=='playing')return;const list=$('journalList');list.replaceChildren();for(const h of game.world.hearts){const card=document.createElement('article');card.className='memory';const small=document.createElement('small');small.textContent=STAGES[h.stage].name+' · '+(game.hearts.has(h.id)?'♥':'◇ ยังไม่พบ');const p=document.createElement('p');p.textContent=game.hearts.has(h.id)?h.text:'ความทรงจำที่ยังไม่ได้ค้นพบ';card.append(small,p);list.append(card)}show('journal')};
$('closeJournal').onclick=()=>show('playing');
function chooseMap(i){$('mapImage').src='maps/'+STAGES[i].id+'.png';$('mapImage').alt='Level map '+STAGES[i].name;document.querySelectorAll('#mapTabs button').forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-pressed',j===i)})}
STAGES.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s.name;b.onclick=()=>chooseMap(i);$('mapTabs').append(b)});
$('mapBtn').onclick=()=>{chooseMap(game.stage());show('maps')};$('closeMaps').onclick=()=>show('pause');
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'){
  e.preventDefault();if(e.repeat)return;
  if(mode==='playing')pause();else if(mode==='pause'||mode==='journal')show('playing');else if(mode==='options')show(returnMode);else if(mode==='maps')show('pause');return
 }
 const k=keymap[e.code];if(!k||mode!=='playing')return;e.preventDefault();if(!keys.has(k))pulse.add(k);keys.add(k)
});
window.addEventListener('keyup',e=>{const k=keymap[e.code];if(k){keys.delete(k);if(mode==='playing')e.preventDefault()}});
window.addEventListener('blur',()=>{keys.clear();pulse.clear();if(mode==='playing')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='playing')pause()});
for(const b of document.querySelectorAll('[data-key]')){
 const k=b.dataset.key;
 const on=e=>{if(mode!=='playing')return;e.preventDefault();b.setPointerCapture(e.pointerId);pulse.add(k);keys.add(k);b.classList.add('active')};
 const off=e=>{e.preventDefault();keys.delete(k);b.classList.remove('active')};
 b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('lostpointercapture',off);b.addEventListener('contextmenu',e=>e.preventDefault())
}
const fmt=t=>Math.floor(t/60).toString().padStart(2,'0')+':'+Math.floor(t%60).toString().padStart(2,'0');
function hint(){
 const {p,world}=game,i=game.stage();
 if(p.y<225&&i===0){if(p.x<275)return 'เดิน A / D หรือลูกศร ผ่านช่องด้านหน้า';if(p.x<473)return 'กด S / ↓ ค้างไว้ขณะเดิน เพื่อลอดช่องแคบ';if(world.crate.x<652)return 'เดินดันกล่องไปทางขวาใต้ชานสูง';return 'SPACE กระโดดขึ้นกล่อง แล้วกระโดดขึ้นชานสูง'}
 const sw=world.switches.find(s=>!s.active&&Math.abs(p.x-s.x)<90&&Math.abs(p.y-s.y)<92);if(sw)return 'สวิตช์สีเขียว · กด E เพื่อเปิดประตู';
 const t=world.torches.find(s=>s.litUntil<game.t&&Math.abs(p.x-s.x)<115&&Math.abs(p.y-s.y)<90);if(t)return 'ชูตะเกียง SHIFT เพื่อจุดไฟให้ครบ 3 ดวง ก่อนดับ';
 if(game.cool>0)return 'ตะเกียงร้อนเกินไป · รอคูลดาวน์ '+game.cool.toFixed(1)+' วินาที';
 if(i===0)return 'ระวังแพลตฟอร์มหลอก · F เปิดไฟ | SHIFT ชูตะเกียง';
 if(i===1)return 'พื้นสีม่วงแตกเมื่อยืนนาน · หลบสไลม์และลาวา';
 if(i===2)return 'กะจังหวะพื้นเลื่อน · เปิดประตูด้วยสวิตช์ และหลบน้ำ';
 if(i===3)return 'ใช้ SHIFT ชูไฟเพื่อเผยชาน / ข้อความที่ซ่อนอยู่ · ระวัง Overload';
 return 'เดินต่อไป · เก็บความทรงจำ และค้นหาทางออกด้านบน';
}
function updateHUD(){
 const p=game.p,i=game.stage(),st=STAGES[i],pc=Math.round(Math.max(0,p.y)/TOP*100);
 $('stageNumber').textContent=['I','II','III','IV','V'][i]+' / V';$('stageName').textContent=st.name;$('stageThai').textContent=st.th;$('heightText').textContent=pc+'%';$('heightFill').style.width=pc+'%';$('relicCount').textContent=game.hearts.size+'/'+game.world.hearts.length;$('deathText').textContent=game.deaths+' ครั้งที่เริ่มใหม่';$('timeText').textContent=fmt(game.t);$('heatFill').style.width=(game.heat*100)+'%';$('lampState').textContent=game.cool>0?'COOL':game.raised?'HIGH':game.lamp?'ON':'OFF';$('hint').textContent=qa?'QA REPLAY · กำลังเล่นซ้ำด้วยลำดับอินพุตที่ทดสอบแล้ว':hint();
 $('game').dataset.stage=String(i+1);$('game').dataset.x=p.x.toFixed(1);$('game').dataset.y=p.y.toFixed(1);$('game').dataset.grounded=p.ground?'yes':'no';$('game').dataset.deaths=String(game.deaths);$('game').dataset.mode=mode;
}
function end(){show('ending');$('endStats').textContent='เวลา '+fmt(game.t)+' · ความทรงจำ '+game.hearts.size+'/'+game.world.hearts.length+' · เริ่มใหม่ '+game.deaths+' ครั้ง';soundEffect('win')}
function loop(now){
 let elapsed=Math.min(.10,Math.max(0,(now-last)/1000));last=now;
 if(mode==='playing'){
  acc+=elapsed*(qa?4:1);
  while(acc>=DT){
   const input={};if(qa&&recorded){const run=recorded.frames[ri];if(!run){show('pause');break}for(let b=0;b<recorded.flags.length;b++)input[recorded.flags[b]]=!!(run[0]&(1<<b));if(++rr>=run[1]){ri++;rr=0}}else{for(const k of keys)input[k]=true;for(const k of pulse)input[k]=true}pulse.clear();
   game.update(DT,input);acc-=DT;
   for(const ev of game.takeEvents()){
    if(ev.type==='stage'){if(ev.stage!==lastStage)stageFlash(ev.stage)}
    if(ev.type==='heart'){renderer.burst(game,'heart');$('storyText').textContent=ev.heart.text;$('storyToast').hidden=false;storyTime=4.8;$('liveStatus').textContent=ev.heart.text}
    if(ev.type==='death'){renderer.burst(game,'death');renderer.cam=-210;$('storyText').textContent='พลาดได้ ยังเริ่มใหม่ได้เสมอ';$('storyToast').hidden=false;storyTime=3.2;stageFlash(0);$('liveStatus').textContent='กลับจุดเริ่มต้น'}
    if(ev.type==='born')renderer.burst(game,'born');
    if(ev.type==='win'){end();break}
    soundEffect(ev.type)
   }
   if(mode!=='playing')break
  }
  if(game.p.ground&&Math.abs(game.p.vx)>1&&game.t-footAt>.24){soundEffect('walk');footAt=game.t}
  if(flashTime>0){flashTime-=elapsed;if(flashTime<=0)$('stageFlash').hidden=true}
  if(storyTime>0){storyTime-=elapsed;if(storyTime<=0)$('storyToast').hidden=true}
  updateHUD();
 }
 renderer.draw(game,elapsed,mode==='menu'||mode==='quitScreen'||(mode==='options'&&returnMode==='menu'),reduce);
 requestAnimationFrame(loop)
}
updateHUD();show('menu');requestAnimationFrame(loop);
