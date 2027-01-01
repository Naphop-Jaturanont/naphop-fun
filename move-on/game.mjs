import {Game,DT} from './engine.mjs?v=3';
import {H,TOP,STAGES} from './levels.mjs?v=3';
import {Renderer} from './render.mjs?v=3';
import {MoveAudio} from './audio.mjs?v=3';
import {language,chooseLanguage,tr,stageDesc,stageSub,memoryText,renderLanguage} from './i18n.mjs?v=3';
const $=id=>document.getElementById(id),canvas=$('scene'),renderer=new Renderer(canvas),audio=new MoveAudio();
const qa=new URLSearchParams(location.search).get('replay')==='1',qaSpeed=new URLSearchParams(location.search).get('speed')==='1'?1:4,publicMap=document.body.dataset.mapSource==='playable';
let mapSource=false,mapIndex=0;
let game=new Game(),mode='menu',returnMode='menu',last=performance.now(),acc=0,flashTime=0,storyTime=0,cueTime=0,lastStage=-1,footAt=0,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,lastStory=null,lastCue=null,recorded=null,ri=0,rr=0,lastBlocked=-10;
let saved={};try{saved=JSON.parse(localStorage.getItem('move-on.audio')||'{}')||{}}catch{}
audio.settings({music:Number.isFinite(saved.music)?saved.music:.62,fx:Number.isFinite(saved.fx)?saved.fx:.82,muted:qa?true:!!saved.muted});
const keys=new Set(),pulse=new Set(),keymap={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',ArrowUp:'jump',KeyS:'down',ArrowDown:'down',KeyF:'lamp',ShiftLeft:'raise',ShiftRight:'raise',KeyQ:'raise',KeyE:'interact'};
const set=(el,v)=>{if(el.textContent!==String(v))el.textContent=String(v)};
function persistAudio(){if(qa)return;try{localStorage.setItem('move-on.audio',JSON.stringify({music:audio.musicLevel,fx:audio.fxLevel,muted:audio.muted}))}catch{}}
function syncAudio(){
 const on=audio.unlocked&&!audio.muted;
 $('soundMenu').textContent=audio.muted?tr('♪ ปิดเสียง','♪ MUTED'):audio.unlocked?tr('♪ เปิดเสียงแล้ว','♪ SOUND ON'):tr('♪ เปิดเสียง','♪ ENABLE SOUND');
 $('soundMenu').dataset.on=String(on);$('soundHud').dataset.on=String(on);$('soundHud').textContent=on?'♪':'×♪';
 $('soundHud').setAttribute('aria-label',on?tr('ปิดเสียง','Mute audio'):tr('เปิดเสียง','Enable audio'));
 $('soundMenu').setAttribute('aria-label',$('soundMenu').textContent);
 $('soundToggle').checked=!audio.muted;$('musicVolume').value=Math.round(audio.musicLevel*100);$('fxVolume').value=Math.round(audio.fxLevel*100);
 $('musicVal').textContent=Math.round(audio.musicLevel*100)+'%';$('fxVal').textContent=Math.round(audio.fxLevel*100)+'%';
}
async function enableAudio(){if(audio.muted)audio.settings({muted:false});await audio.unlock();syncAudio();persistAudio()}
async function toggleAudio(){if(!audio.unlocked||audio.muted)await enableAudio();else{audio.settings({muted:true});syncAudio();persistAudio()}}
$('soundMenu').onclick=toggleAudio;$('soundHud').onclick=toggleAudio;
$('soundToggle').onchange=async e=>{audio.settings({muted:!e.target.checked});if(e.target.checked)await audio.unlock();syncAudio();persistAudio()};
$('musicVolume').oninput=e=>{audio.settings({music:Number(e.target.value)/100});$('musicVal').textContent=e.target.value+'%';persistAudio()};
$('fxVolume').oninput=e=>{audio.settings({fx:Number(e.target.value)/100});$('fxVal').textContent=e.target.value+'%';persistAudio()};
$('motionToggle').checked=reduce;$('motionToggle').onchange=e=>{reduce=e.target.checked};
function syncScene(){audio.setScene(game.stage(),mode==='menu'||mode==='quitScreen'||(mode==='options'&&returnMode==='menu')?'menu':mode)}
function show(m){mode=m;for(const id of ['menu','pause','options','journal','maps','ending','quitScreen'])$(id).hidden=m!==id;$('hud').hidden=m==='menu'||m==='quitScreen'||m==='ending'||(m==='options'&&returnMode==='menu');keys.clear();pulse.clear();document.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('active'));acc=0;$('game').dataset.mode=mode;syncScene();if(m==='playing')canvas.focus({preventScroll:true})}
async function start(){
 if(!audio.muted){await audio.unlock();syncAudio()}
 if(qa&&!recorded){try{const r=await fetch('replay.json?v=3');if(!r.ok)throw Error('missing');recorded=await r.json()}catch{document.querySelector('.subtitle').textContent=tr('ไม่พบข้อมูล Replay','Replay unavailable');return}}
 ri=0;rr=0;game=new Game();renderer.resetEffects();renderer.cam=-250;lastStage=-1;lastStory=null;lastCue=null;storyTime=0;flashTime=0;cueTime=0;footAt=0;lastBlocked=-10;$('storyToast').hidden=true;$('stageFlash').hidden=true;$('flavorCue').hidden=true;
 show('playing');stageFlash(0);updateHUD()
}
function stageFlash(i){if(lastStage===i)return;if(lastStage>=0){$('flavorCue').hidden=true;cueTime=0;lastCue=null;$('storyToast').hidden=true;storyTime=0;lastStory=null}lastStage=i;const s=STAGES[i];document.documentElement.style.setProperty('--accent',s.light);$('flashNum').textContent=['I','II','III','IV','V'][i]+' / V';$('flashTitle').textContent=s.name;$('flashDesc').textContent=stageDesc(s,i);$('stageFlash').hidden=false;flashTime=1.75;renderer.stagePulse(i);audio.setScene(i,'playing')}
function pause(){if(mode==='playing')show('pause')}
function options(from){returnMode=from;if(!audio.muted&&!audio.unlocked)audio.unlock().then(syncAudio);show('options')}
function backToMenu(){game=new Game();renderer.resetEffects();lastStage=-1;show('menu')}
$('startBtn').onclick=start;$('pauseBtn').onclick=pause;$('resumeBtn').onclick=()=>{if(!audio.muted)audio.unlock().then(syncAudio);show('playing')};$('optionsBtn').onclick=()=>options('menu');$('pauseOptions').onclick=()=>options('pause');$('closeOptions').onclick=()=>show(returnMode);$('quitBtn').onclick=()=>show('quitScreen');$('quitBack').onclick=()=>show('menu');$('backMenu').onclick=backToMenu;
$('restartBtn').onclick=()=>{if(confirm(tr('เริ่มจากชั้นแรกและล้างความทรงจำในรอบนี้?','Restart from the first floor and clear these memories?')))start()};
$('playAgain').onclick=start;$('endingMenu').onclick=backToMenu;
function fillJournal(){const list=$('journalList');list.replaceChildren();for(const h of game.world.hearts){const card=document.createElement('article');card.className='memory';const small=document.createElement('small');small.textContent=STAGES[h.stage].name+' · '+(game.hearts.has(h.id)?'♥':tr('◇ ยังไม่พบ','◇ Undiscovered'));const p=document.createElement('p');p.textContent=game.hearts.has(h.id)?memoryText(h):tr('ความทรงจำที่ยังไม่ได้ค้นพบ','A memory waiting to be discovered');card.append(small,p);list.append(card)}}
$('journalBtn').onclick=()=>{if(mode!=='playing')return;fillJournal();show('journal')};$('closeJournal').onclick=()=>show('playing');
function chooseMap(i){mapIndex=i;const source=!publicMap&&mapSource;const folder=publicMap||source?'maps/':'playable/';$('mapImage').src=folder+STAGES[i].id+'.png?v=3';$('mapImage').alt=tr('แผนที่ด่าน ','Stage map ')+STAGES[i].name;$('mapMode').hidden=publicMap;$('mapActualBtn').classList.toggle('active',!source);$('mapSourceBtn').classList.toggle('active',source);renderLanguage({qa,publicMap:!source});document.querySelectorAll('#mapTabs button').forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-pressed',j===i)})}
$('mapActualBtn').onclick=()=>{mapSource=false;chooseMap(mapIndex)};$('mapSourceBtn').onclick=()=>{mapSource=true;chooseMap(mapIndex)};
STAGES.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s.name;b.onclick=()=>chooseMap(i);$('mapTabs').append(b)});
$('mapBtn').onclick=()=>{chooseMap(game.stage());show('maps')};$('closeMaps').onclick=()=>show('pause');
function setLang(value){chooseLanguage(value);renderLanguage({qa,publicMap:publicMap||!mapSource});syncAudio();if(lastStage>=0)$('flashDesc').textContent=stageDesc(STAGES[lastStage],lastStage);if(lastStory)renderStory();if(lastCue)renderCue();if(mode==='journal')fillJournal();if(mode==='ending')renderEnding();updateHUD()}
for(const id of ['langBtnHud','langBtnMenu'])$(id).onclick=()=>setLang(language()==='th'?'en':'th');
$('langSelect').onchange=e=>setLang(e.target.value);
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'){e.preventDefault();if(e.repeat)return;if(mode==='playing')pause();else if(mode==='pause'||mode==='journal')show('playing');else if(mode==='options')show(returnMode);else if(mode==='maps')show('pause');return}
 const k=keymap[e.code];if(!k||mode!=='playing'||qa)return;e.preventDefault();if(!keys.has(k))pulse.add(k);keys.add(k)
});
window.addEventListener('keyup',e=>{const k=keymap[e.code];if(k){keys.delete(k);if(mode==='playing')e.preventDefault()}});
window.addEventListener('blur',()=>{keys.clear();pulse.clear();if(mode==='playing')pause()});
document.addEventListener('visibilitychange',()=>{audio.setHidden(document.hidden);if(document.hidden&&mode==='playing')pause()});
for(const b of document.querySelectorAll('[data-key]')){
 const k=b.dataset.key;
 const on=e=>{if(mode!=='playing'||qa)return;e.preventDefault();b.setPointerCapture(e.pointerId);pulse.add(k);keys.add(k);b.classList.add('active')};
 const off=e=>{e.preventDefault();keys.delete(k);b.classList.remove('active')};
 b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('lostpointercapture',off);b.addEventListener('contextmenu',e=>e.preventDefault())
}
const fmt=t=>Math.floor(t/60).toString().padStart(2,'0')+':'+Math.floor(t%60).toString().padStart(2,'0');
function hint(){
 const {p,world}=game,i=game.stage();
 if(p.y<225&&i===0){if(p.x<275)return tr('เดิน A / D หรือลูกศร ผ่านช่องด้านหน้า','A / D or arrows · Move toward the passage');if(p.x<473)return tr('กด S / ↓ ค้างไว้ขณะเดิน เพื่อลอดช่องแคบ','Hold S / ↓ while moving to crouch through');if(world.crate.x<652)return tr('เดินดันกล่องไปทางขวาใต้ชานสูง','Push the crate under the high ledge');return tr('SPACE กระโดดขึ้นกล่อง แล้วกระโดดขึ้นชานสูง','SPACE · Jump onto the crate, then onto the high ledge')}
 if(game.cool>0)return tr('ตะเกียงร้อนเกินไป · รอคูลดาวน์ '+game.cool.toFixed(1)+' วินาที','Lantern overloaded · Cooldown '+game.cool.toFixed(1)+' s');
 const sw=world.switches.find(s=>!s.active&&Math.abs(p.x-s.x)<90&&Math.abs(p.y-s.y)<92);if(sw)return tr('สวิตช์สีเขียว · กด E เพื่อเปิดประตู','Green switch · Press E to open the gate');
 const t=world.torches.find(s=>s.litUntil<game.t&&Math.abs(p.x-s.x)<115&&Math.abs(p.y-s.y)<90);if(t){const n=world.torches.filter(t=>t.litUntil>game.t).length;return tr('SHIFT จุดไฟ '+n+'/3 ดวง · ให้ครบก่อนดับ','SHIFT · Ignite '+n+'/3 torches before they fade')}
 if(i===0)return tr('ระวังแพลตฟอร์มหลอก · F เปิดไฟ | SHIFT ชูตะเกียง','Beware false ledges · F toggles light | SHIFT raises it');
 if(i===1)return tr('พื้นสีม่วงแตกเมื่อยืนนาน · หลบสไลม์และลาวา','Purple ledges crumble · Avoid slimes and lava');
 if(i===2)return tr('กะจังหวะพื้นเลื่อน · เปิดประตูด้วยสวิตช์ และหลบน้ำ','Time moving platforms · Open gates and avoid water');
 if(i===3){const lit=world.torches.filter(t=>t.litUntil>game.t),gate=world.gates.find(g=>g.kind==='torches');if(lit.length&&!gate.open){const sec=Math.max(0,Math.min(...lit.map(t=>t.litUntil-game.t))).toFixed(1);return tr('ไฟ '+lit.length+'/3 · เหลือ '+sec+' วินาที ก่อนดวงแรกดับ','Torches '+lit.length+'/3 · '+sec+' s until the first fades')}return tr('ใช้ SHIFT ชูไฟเพื่อเผยทางที่ซ่อน · ระวัง Overload','Raise the lantern with SHIFT to reveal hidden paths · Avoid overload')}
 return tr('เดินต่อไป · เก็บความทรงจำ และค้นหาทางออกด้านบน','Keep going · Collect memories and find the exit above');
}
function renderStory(){const msg=lastStory?.heart?memoryText(lastStory.heart):tr('พลาดได้ ยังเริ่มใหม่ได้เสมอ','It is okay to fall. You can always begin again.');set($('storyText'),msg);set($('storyToast').querySelector('span'),lastStory?.heart?tr('♥ ความทรงจำ +1 · ','♥ MEMORY +1 · ')+game.hearts.size+'/'+game.world.hearts.length:tr('↺ เริ่มต้นใหม่','↺ BEGIN AGAIN'))}
const cueText={
 heart:()=>[tr('ความทรงจำ +1','MEMORY +1'),tr('เก็บได้แล้ว','Collected')+' · '+game.hearts.size+'/'+game.world.hearts.length],
 switch:()=>[tr('เปิดประตูแล้ว','GATE OPEN'),tr('เส้นทางต่อไปเปิดแล้ว','The path ahead is open')],
 torch:()=>[tr('จุดไฟสำเร็จ','TORCH LIT'),tr('ติดไฟแล้ว ','Lit ')+game.world.torches.filter(t=>t.litUntil>game.t).length+'/3'],
 overload:()=>[tr('ตะเกียงร้อนเกินไป','LANTERN OVERLOAD'),tr('รอให้เย็นลงก่อนชูอีกครั้ง','Let it cool before raising it again')],
 fake:()=>[tr('ภาพลวงตา','ILLUSION'),tr('มองหาเส้นทางที่มั่นคงกว่า','Find a more solid path')],
 crack:()=>[tr('พื้นแตก!','LEDGE CRUMBLED'),tr('ระวังการยืนนานเกินไป','Watch your timing')],
 death:()=>[tr('เริ่มต้นใหม่','BEGIN AGAIN'),tr('ยังเดินต่อได้','You can still move on')],
 blocked:()=>[tr('ประตูยังล็อก','GATE LOCKED'),tr('มองหาสวิตช์หรือจุดไฟให้ครบ','Find a switch or ignite every torch')]
};
function renderCue(){const pair=cueText[lastCue]?.();if(pair){set($('cueTitle'),pair[0]);set($('cueDesc'),pair[1]);$('flavorCue').dataset.kind=lastCue}}
function cue(type){if(!cueText[type])return;lastCue=type;renderCue();$('flavorCue').hidden=false;cueTime=type==='death'?2.7:type==='overload'?2.4:1.7}
function updateHUD(){
 const p=game.p,i=game.stage(),st=STAGES[i],pc=Math.round(Math.max(0,p.y)/TOP*100);
 set($('stageNumber'),['I','II','III','IV','V'][i]+' / V');set($('stageName'),st.name);set($('stageThai'),stageSub(st,i));set($('heightText'),pc+'%');$('heightFill').style.width=pc+'%';set($('relicCount'),game.hearts.size+'/'+game.world.hearts.length);set($('deathText'),game.deaths+tr(' ครั้งที่เริ่มใหม่',' restarts'));set($('timeText'),fmt(game.t));$('heatFill').style.width=game.heat*100+'%';set($('lampState'),game.cool>0?tr('คูลดาวน์','COOL'):game.raised?tr('ชูไฟ','HIGH'):game.lamp?tr('เปิด','ON'):tr('ปิด','OFF'));$('lampIcon').parentElement.dataset.hot=String(game.cool>0||game.heat>.8);
 set($('hint'),qa?tr('QA REPLAY · ลำดับอินพุตทดสอบ','QA REPLAY · Recorded input sequence'):hint());
 const attrs=$('game').dataset;attrs.stage=String(i+1);attrs.x=p.x.toFixed(1);attrs.y=p.y.toFixed(1);attrs.grounded=p.ground?'yes':'no';attrs.deaths=String(game.deaths);attrs.mode=mode;attrs.lang=language();
}
function renderEnding(){set($('endStats'),tr('เวลา ','Time ')+fmt(game.t)+tr(' · ความทรงจำ ',' · Memories ')+game.hearts.size+'/'+game.world.hearts.length+tr(' · เริ่มใหม่ ',' · Restarts ')+game.deaths+tr(' ครั้ง',''))}
function end(){show('ending');$('flavorCue').hidden=true;$('storyToast').hidden=true;$('stageFlash').hidden=true;renderEnding();audio.effect('win');renderer.winPulse()}
function react(ev){
 if(ev.type==='stage'){if(ev.stage!==lastStage)stageFlash(ev.stage)}
 if(ev.type==='heart'){lastStory=ev;renderStory();$('storyToast').hidden=false;storyTime=4.8;set($('liveStatus'),memoryText(ev.heart));$('journalBtn').classList.remove('pop');void $('journalBtn').offsetWidth;$('journalBtn').classList.add('pop')}
 if(ev.type==='death'){renderer.cam=-210;stageFlash(0);lastStory={death:true};renderStory();$('storyToast').hidden=false;storyTime=3.2;set($('liveStatus'),tr('กลับจุดเริ่มต้น','Returned to the beginning'))}
 if(ev.type==='blocked'){if(game.t-lastBlocked<.6)return;lastBlocked=game.t}
 if(ev.type==='win'){end();return}
 renderer.react(game,ev,reduce);if(ev.type!=='heart')cue(ev.type);audio.effect(ev.type,ev)
}
let frameCount=0;
function loop(now){
 let elapsed=Math.min(.10,Math.max(0,(now-last)/1000));last=now;
 if(mode==='playing'){
  acc+=elapsed*(qa?qaSpeed:1);
  while(acc>=DT){
   const input={};if(qa&&recorded){const run=recorded.frames[ri];if(!run){show('pause');break}for(let b=0;b<recorded.flags.length;b++)input[recorded.flags[b]]=!!(run[0]&(1<<b));if(++rr>=run[1]){ri++;rr=0}}else{for(const k of keys)input[k]=true;for(const k of pulse)input[k]=true}pulse.clear();
   game.update(DT,input);acc-=DT;for(const ev of game.takeEvents())react(ev);if(mode!=='playing')break
  }
  if(game.p.ground&&Math.abs(game.p.vx)>1&&game.t-footAt>.24){audio.effect('walk');renderer.footstep(game,reduce);footAt=game.t}
  if(flashTime>0){flashTime-=elapsed;if(flashTime<=0)$('stageFlash').hidden=true}
  if(storyTime>0){storyTime-=elapsed;if(storyTime<=0)$('storyToast').hidden=true}
  if(cueTime>0){cueTime-=elapsed;if(cueTime<=0)$('flavorCue').hidden=true}
  updateHUD()
 }
 syncScene();audio.tick();
 renderer.draw(game,elapsed,mode==='menu'||mode==='quitScreen'||(mode==='options'&&returnMode==='menu'),reduce,language());
 if((frameCount++%9)===0){const d=audio.diagnostics(),a=$('game').dataset;a.audioState=d.state;a.musicEvents=d.musicEvents;a.fxEvents=d.fxEvents;a.audioMuted=String(d.muted);a.audioStage=String(d.stage+1);a.audioPeak=d.peak.toFixed(5);a.audioRms=d.rms.toFixed(5);a.audioMaxPeak=d.maxPeak.toFixed(5);a.audioMaxRms=d.maxRms.toFixed(5);a.particles=String(renderer.particles.length)}
 requestAnimationFrame(loop)
}
setLang(language());show('menu');$('startBtn').disabled=false;requestAnimationFrame(loop);
