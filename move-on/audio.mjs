// Original procedural score for MOVE ON. No samples, remote requests or borrowed melodies.
// All audio is synthesized in-browser, using the same Web Audio workflow as the original game.
const hz=n=>440*Math.pow(2,(n-69)/12);
const lim=(n,a,b)=>Math.max(a,Math.min(b,n));
const palettes=[
 {bpm:66,low:[45,43,41,43],chords:[[57,60,64,71],[55,59,62,69],[53,57,60,67],[55,58,62,65]],mel:[0,2,-1,3,1,-1,2,-1],tone:'glass',air:0.48},
 {bpm:92,low:[45,41,43,40],chords:[[57,60,64,70],[53,57,60,66],[55,58,62,65],[52,55,59,66]],mel:[0,-1,1,2,-1,0,3,-1],tone:'pulse',air:0.26},
 {bpm:78,low:[50,48,45,47],chords:[[62,65,69,76],[60,64,67,74],[57,60,64,71],[59,62,66,73]],mel:[0,2,-1,1,3,-1,2,1],tone:'glass',air:0.45},
 {bpm:54,low:[40,43,41,38],chords:[[52,55,59,66],[55,58,62,69],[53,57,60,64],[50,53,57,65]],mel:[-1,2,-1,-1,0,-1,1,-1],tone:'mist',air:0.68},
 {bpm:72,low:[48,45,41,43],chords:[[60,64,67,74],[57,60,64,71],[53,57,60,67],[55,59,62,69]],mel:[0,1,2,-1,3,2,1,-1],tone:'glass',air:0.57}
];
export const SCORE=palettes;
export class MoveAudio{
 constructor(){this.ctx=null;this.master=null;this.scoreBus=null;this.analyser=null;this.samples=null;this.peak=0;this.rms=0;this.maxPeak=0;this.maxRms=0;this.music=null;this.fx=null;this.reverb=null;this.noise=null;this.musicLevel=.62;this.fxLevel=.82;this.muted=false;this.stage=-1;this.mode='menu';this.next=0;this.beat=0;this.musicEvents=0;this.fxEvents=0;this.unlocked=false;this.paused=false;this.voices=new Set();this.lastFoot=0;this.scoreToken=0;}
 async unlock(){
  try{
   if(!this.ctx){
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;this.ctx=new C();const a=this.ctx;
    this.master=a.createGain();this.master.gain.value=0.74;
    const compressor=a.createDynamicsCompressor();compressor.threshold.value=-16;compressor.knee.value=16;compressor.ratio.value=4;compressor.attack.value=.006;compressor.release.value=.22;
    this.master.connect(compressor);this.analyser=a.createAnalyser();this.analyser.fftSize=1024;this.samples=new Float32Array(this.analyser.fftSize);compressor.connect(this.analyser);this.analyser.connect(a.destination);
    this.music=a.createGain();this.music.gain.value=0;this.music.connect(this.master);this.scoreBus=a.createGain();this.scoreBus.gain.value=1;this.scoreBus.connect(this.music);
    this.fx=a.createGain();this.fx.gain.value=0;this.fx.connect(this.master);
    this.reverb=a.createConvolver();const len=Math.floor(a.sampleRate*1.65),imp=a.createBuffer(2,len,a.sampleRate);
    let seed=784391;
    const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
    for(let ch=0;ch<2;ch++){const data=imp.getChannelData(ch);for(let n=0;n<len;n++){const t=n/len;data[n]=(rnd()*2-1)*Math.pow(1-t,3.3)*.40}}
    this.reverb.buffer=imp;const wet=a.createGain();wet.gain.value=.27;this.reverb.connect(wet);wet.connect(this.music);
    this.noise=a.createBuffer(1,Math.floor(a.sampleRate*.65),a.sampleRate);const nd=this.noise.getChannelData(0);for(let n=0;n<nd.length;n++)nd[n]=rnd()*2-1;
   }
   if(this.ctx.state==='suspended'||this.ctx.state==='interrupted')await this.ctx.resume();
   this.unlocked=this.ctx.state==='running';this.next=this.ctx.currentTime+.06;this.applyVolumes();return this.unlocked
  }catch{return false}
 }
 applyVolumes(){if(!this.ctx)return;const t=this.ctx.currentTime,pm=this.mode==='playing'?1:this.mode==='ending'?.72:this.mode==='menu'?.55:.19;
  this.music.gain.setTargetAtTime(this.muted||this.paused?0:this.musicLevel*.64*pm,t,.08);this.fx.gain.setTargetAtTime(this.muted||this.paused?0:this.fxLevel*.65,t,.055)}
 settings({music,fx,muted}={}){if(Number.isFinite(music))this.musicLevel=lim(music,0,1);if(Number.isFinite(fx))this.fxLevel=lim(fx,0,1);if(typeof muted==='boolean')this.muted=muted;this.applyVolumes()}
 setHidden(hidden){this.paused=hidden;this.applyVolumes();if(!hidden&&this.ctx){this.next=this.ctx.currentTime+.07}}
 setScene(stage,mode){
  const target=mode==='menu'?0:mode==='ending'?4:lim(stage,0,4);
  if(target!==this.stage){this.stage=target;this.beat=0;if(this.ctx){const t=this.ctx.currentTime;this.next=t+.07;const old=this.scoreBus;this.scoreBus=this.ctx.createGain();this.scoreBus.gain.setValueAtTime(0,t);this.scoreBus.gain.linearRampToValueAtTime(1,t+.65);this.scoreBus.connect(this.music);if(old){old.gain.setTargetAtTime(0,t,.18);setTimeout(()=>{try{old.disconnect()}catch{}},2600)}}this.scoreToken++}
  if(this.mode!==mode){this.mode=mode;this.applyVolumes()}
 }
 tone(freq,t,dur,vol,kind='sine',{to=null,pan=0,reverb=false,bus='fx',attack=.007,cutoff=2600}={}){
  if(!this.ctx||!this.unlocked)return;const a=this.ctx,o=a.createOscillator(),g=a.createGain(),f=a.createBiquadFilter();
  o.type=kind;o.frequency.setValueAtTime(freq,t);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(18,to),t+dur*.86);
  f.type='lowpass';f.frequency.value=cutoff;f.Q.value=.22;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(Math.max(.0002,vol),t+Math.min(attack,dur*.35));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(f);f.connect(g);let out=g;try{const p=a.createStereoPanner();p.pan.value=lim(pan,-1,1);g.connect(p);out=p}catch{}
  out.connect(bus==='music'?(this.scoreBus||this.music):this.fx);if(reverb&&bus==='music')out.connect(this.reverb);
  o.start(t);o.stop(t+dur+.025);this.voices.add(o);o.onended=()=>{this.voices.delete(o);try{o.disconnect();f.disconnect();g.disconnect()}catch{}};
 }
 hiss(t,dur,vol,low,high,bus='fx',pan=0){
  if(!this.ctx||!this.noise||!this.unlocked)return;const a=this.ctx,n=a.createBufferSource(),bp=a.createBiquadFilter(),lp=a.createBiquadFilter(),g=a.createGain();
  n.buffer=this.noise;bp.type='highpass';bp.frequency.value=low;lp.type='lowpass';lp.frequency.value=high;n.connect(bp);bp.connect(lp);lp.connect(g);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);g.connect(bus==='music'?(this.scoreBus||this.music):this.fx);n.start(t,0,Math.min(dur+.025,.64));n.onended=()=>{n.disconnect();bp.disconnect();lp.disconnect();g.disconnect()};
 }
 scheduleBeat(t){
  const p=palettes[this.stage<0?0:this.stage],beat=this.beat++,bar=Math.floor(beat/4)%4,k=beat%4,notes=p.chords[bar],b=60/p.bpm;
  if(k===0){
   // A warm, polyphonic pad with softly filtered detuned partials. Staggered attacks avoid clicks.
   notes.forEach((n,j)=>{this.tone(hz(n),t+j*.035,b*4.15,.087*p.air,'sine',{bus:'music',attack:b*.8,pan:(j-1.5)*.25,reverb:true,cutoff:1200});this.tone(hz(n+12),t+j*.04,b*3.9,.024*p.air,'triangle',{bus:'music',attack:b*.9,pan:(1.5-j)*.21,reverb:true,cutoff:850})});
   this.tone(hz(p.low[bar]-12),t,b*3.7,.094,'sine',{bus:'music',attack:b*.35,cutoff:350});
  }
  const mi=p.mel[beat%p.mel.length];
  if(mi>=0){
   const n=notes[mi]+(p.tone==='mist'?0:12),vol=p.tone==='mist'?.043:.078;
   this.tone(hz(n),t+.018,b*(p.tone==='mist'?1.8:.84),vol,'sine',{bus:'music',reverb:true,pan:(mi-1.5)*.22,cutoff:2000,attack:.025});
   this.tone(hz(n)*2.003,t+.02,b*.38,vol*.20,'triangle',{bus:'music',reverb:true,cutoff:2800,attack:.01});
  }
  if(p.tone==='pulse'||this.stage===2){
   if(k===0||k===2)this.tone(this.stage===1?74:92,t,.20,.058,'sine',{to:37,bus:'music',cutoff:420});
   if(k===1||k===3)this.hiss(t+.02,.12,.026,800,3800,'music')
  }
  if(this.stage===4&&k===2)this.tone(hz(notes[1]+12),t+b*.5,b*.78,.045,'sine',{bus:'music',reverb:true,pan:.28,cutoff:1600,attack:.03});
  this.musicEvents++;
 }
 tick(){if(!this.ctx||!this.unlocked||this.ctx.state!=='running'||this.paused)return;const a=this.ctx,beat=60/palettes[this.stage<0?0:this.stage].bpm;if(this.next<a.currentTime-.15)this.next=a.currentTime+.025;if(this.muted||this.musicLevel===0){this.next=a.currentTime+.05;return}
  let n=0;while(this.next<a.currentTime+.19&&n++<4){this.scheduleBeat(this.next);this.next+=beat}
 }
 effect(type,meta={}){
  if(!this.ctx||!this.unlocked||this.ctx.state!=='running'||this.muted||this.fxLevel===0||this.paused)return;const t=this.ctx.currentTime+.013;this.fxEvents++;
  const tone=(f,d,v,k='sine',o={})=>this.tone(f,t+(o.delay||0),d,v,k,{...o,bus:'fx'});
  const noise=(d,v,lo,hi)=>this.hiss(t,d,v,lo,hi);
  switch(type){
   case 'walk':noise(.075,.025,150,850);tone(115,.09,.025,'triangle',{to:60,cutoff:550});break;
   case 'jump':noise(.13,.045,260,1700);tone(170,.20,.10,'triangle',{to:395,cutoff:1800});tone(395,.13,.034,'sine',{to:540,delay:.09});break;
   case 'land':noise(.16,.065,70,1300);tone(92,.17,.092,'sine',{to:38});break;
   case 'heart':for(const [n,d] of [[72,0],[76,.075],[79,.15],[86,.26]])tone(hz(n),.48,.074,'sine',{delay:d,attack:.012});break;
   case 'death':noise(.48,.11,55,750);tone(151,.52,.11,'triangle',{to:33,cutoff:700});tone(98,.32,.06,'sine',{to:35,delay:.10});break;
   case 'born':tone(130,.45,.066,'sine',{to:260,attack:.13});tone(260,.45,.041,'triangle',{to:390,delay:.08,cutoff:1000});break;
   case 'fake':tone(345,.30,.07,'sine',{to:170});noise(.21,.043,600,2500);break;
   case 'crack':noise(.31,.12,200,3500);tone(105,.23,.06,'triangle',{to:47,cutoff:900});break;
   case 'switch':tone(180,.09,.066,'triangle',{to:80});tone(490,.21,.064,'sine',{delay:.08});tone(740,.26,.036,'sine',{delay:.17});break;
   case 'torch':noise(.21,.062,600,5600);tone(260,.24,.05,'triangle',{to:565,cutoff:2600});break;
   case 'lamp':tone(310,.085,.062,'sine',{to:460});tone(540,.12,.025,'triangle',{delay:.08});break;
   case 'overload':noise(.36,.086,900,6600);tone(180,.28,.061,'square',{to:48,cutoff:800});break;
   case 'blocked':tone(83,.11,.045,'triangle',{to:43,cutoff:500});break;
   case 'stage':tone(196,.62,.058,'sine',{attack:.23});tone(392,.75,.042,'triangle',{attack:.25,cutoff:1100});break;
   case 'win':for(const [n,d] of [[60,0],[67,.14],[71,.3],[76,.49],[79,.68]])tone(hz(n),1.05,.065,'sine',{delay:d,attack:.1});break;
  }
 }
 diagnostics(){if(this.analyser&&this.samples){this.analyser.getFloatTimeDomainData(this.samples);let peak=0,sum=0;for(const x of this.samples){peak=Math.max(peak,Math.abs(x));sum+=x*x}this.peak=peak;this.rms=Math.sqrt(sum/this.samples.length);this.maxPeak=Math.max(this.maxPeak,this.peak);this.maxRms=Math.max(this.maxRms,this.rms)}return {peak:this.peak,rms:this.rms,maxPeak:this.maxPeak,maxRms:this.maxRms,state:this.ctx?.state||'locked',musicEvents:this.musicEvents,fxEvents:this.fxEvents,muted:this.muted,musicLevel:this.musicLevel,fxLevel:this.fxLevel,stage:this.stage}}
}
