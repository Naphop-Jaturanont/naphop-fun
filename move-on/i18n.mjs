// Full interface and original story localization. Title and stage names remain brand names.
export const LANGS=['th','en'];
let lang='th';try{lang=localStorage.getItem('move-on.lang')==='en'?'en':'th'}catch{}
export const language=()=>lang;
export const tr=(th,en)=>lang==='th'?th:en;
export function chooseLanguage(v){lang=v==='en'?'en':'th';try{localStorage.setItem('move-on.lang',lang)}catch{}document.documentElement.lang=lang}
const staticText=[
 ['.menu-eyebrow','AZIENDA · ฉบับเว็บ','AZIENDA · WEB EDITION'],
 ['.menu-inner .subtitle','เดินทางผ่านห้วงอารมณ์ทั้งห้า','A journey through the way we feel.'],
 ['#startBtn','เริ่มเกม','START'],['#optionsBtn','ตัวเลือก','OPTION'],['#quitBtn','ออกจากเกม','QUIT'],
 ['.menu-quote','ทุกสิ่งที่ผมรู้ ทุกสิ่งที่ผมเป็น และทุกสิ่งที่หวังจะเป็น ผมเป็นหนี้บุญคุณเธอ','All that I know, all that I am, all that I hope to be, I owe to her.'],
 ['.menu-foot','ผจญภัย / ปริศนา · 5 ด่าน · ไม่มี CHECKPOINT','ADVENTURE / PUZZLE · 5 STAGES · NO CHECKPOINTS'],
 ['.height>span','ความสูง','ASCENT'],
 ['#lampText','ตะเกียง','Lantern'],
 ['#storyToast>span','♥ ความทรงจำ','♥ MEMORY'],
 ['#pause .kicker','พักสักครู่','TAKE A MOMENT'],['#pause h2','พักก่อนก็ได้','Take a moment'],
 ['#pause p','เกมไม่บันทึกจุดเกิดระหว่างทาง เมื่อกลับมาเล่นจะอยู่ที่เดิมในเซสชันนี้','There are no checkpoints. Resume where you paused in this session.'],
 ['#resumeBtn','เล่นต่อ','Resume'],['#pauseOptions','ตัวเลือก / วิธีเล่น','Options / controls'],['#mapBtn','แผนที่ด่าน','Stage map'],['#restartBtn','เริ่มใหม่','Restart'],['#backMenu','กลับเมนู','Main menu'],
 ['#options .kicker','การควบคุมและตัวเลือก','CONTROLS & OPTIONS'],['#options h2','วิธีเล่น','How to play'],
 ['.control-grid>div:nth-child(1) span','เดินซ้าย–ขวา / ลูกศร','Move left–right / arrow keys'],
 ['.control-grid>div:nth-child(2) span','กระโดด (กดค้างเพื่อสูงขึ้น)','Jump (hold for full height)'],
 ['.control-grid>div:nth-child(3) span','ก้มย่อลอดช่อง','Crouch through low gaps'],
 ['.control-grid>div:nth-child(4) span','เปิด–ปิดตะเกียง','Toggle the lantern'],
 ['.control-grid>div:nth-child(5) span','ชูตะเกียง เปิดทาง/จุดไฟ','Raise light / reveal path / ignite'],
 ['.control-grid>div:nth-child(6) span','กดสวิตช์','Activate switch'],
 ['label[for=soundToggle]','เปิดเสียง','Enable audio'],['label[for=musicVolume]','ระดับเพลง','Music volume'],['label[for=fxVolume]','ระดับเอฟเฟกต์','Effects volume'],
 ['label[for=motionToggle]','ลดการขยับและเอฟเฟกต์','Reduce motion and effects'],['label[for=langSelect]','ภาษา','Language'],
 ['#options .small-note','ปีนให้ถึงยอด ห้ามโดนสไลม์ น้ำ หรือลาวา พลาดแล้วกลับไปเริ่มใหม่ ไม่มี Game Over','Reach the top. Slimes, water and lava return you to the beginning. There is no Game Over.'],
 ['#closeOptions','กลับ','Back'],
 ['#journal .kicker','ความทรงจำ','MEMORIES'],['#journal h2','ความทรงจำระหว่างทาง','Memories along the way'],
 ['#journal>div.modal>p','หัวใจที่พบจะเก็บไว้ในเซสชันนี้ รวมถึงเมื่อพลาดและต้องเริ่มปีนใหม่','Collected hearts stay in this session, even when you have to climb again.'],
 ['#closeJournal','กลับไปเล่น','Return to game'],
 ['#mapActualBtn','แผนที่เกม','Playable map'],['#mapSourceBtn','GDD ต้นฉบับ','GDD reference'],
 ['#maps h2','แผนที่ทั้งห้าด่าน','Five stage maps'],['#closeMaps','กลับ','Back'],
 ['.map-legend .pink','━━ หลอก','━━ False'],['.map-legend .purple','━━ แตก','━━ Crumble'],['.map-legend .cyan','┅ เลื่อน','┅ Moving'],
 ['.map-legend .gold','▮ ประตู / ♦ ความทรงจำ','▮ Gate / ♦ Memory'],['.map-legend .green','● สวิตช์','● Switch'],
 ['#ending .kicker','V · การยอมรับ','V · ACCEPTANCE'],['#ending .ending-message','อดีตยังเป็นส่วนหนึ่งของเรา แต่ไม่จำเป็นต้องเป็นที่ที่เราอยู่ตลอดไป','The past is still part of us, but it does not have to be where we stay forever.'],
 ['#playAgain','เดินทางอีกครั้ง','Take the journey again'],['#cardKicker','THE JOURNEY CARD · ของที่ระลึก','THE JOURNEY CARD · KEEPSAKE'],['#cardTitle','ส่งต่อแสงเล็ก ๆ','Pass on a little light'],['#cardDesc','เก็บเรื่องราวของคุณ หรือส่งแสงนี้ให้ใครที่อาจต้องการมัน','Keep your journey, or pass this light to someone who might need it.'],['label[for=cardMotto]','ข้อความบนการ์ด','Card message'],['#challengeLabel','แนบสถิติเป็นโจทย์ชวนเพื่อนเล่นด้วย','Include my results as a friendly challenge'],['#shareBtn','แชร์การ์ด ↗','Share card ↗'],['#saveCard','บันทึก PNG ↓','Save PNG ↓'],['#copyInvite','คัดลอกคำชวน','Copy invite'],['.invite-label','✦ เส้นทางที่เพื่อนส่งมา','✦ A SHARED JOURNEY'],['#inviteNote','เป้าหมายจากลิงก์ ไม่ใช่สถิติที่ตรวจสอบแล้ว เล่นในจังหวะของตัวเองได้เสมอ','A target from a shared link, not a verified score. Go at your own pace.'],['#endingMenu','กลับเมนู','Main menu'],
 ['#quitScreen .kicker','จนกว่าจะพบกันอีก','UNTIL NEXT TIME'],['#quitScreen h2','พักได้เสมอ','It is okay to rest'],
 ['#quitScreen p','การเดินต่อไม่ได้แปลว่าต้องรีบไปถึงจุดหมาย','Moving on does not mean rushing toward the destination.'],['#quitBack','กลับเมนู','Main menu']
];
const enDesc=['There must still be a way... right?','Memory becomes fuel for anger.','If I could turn back time, would we still be together?','Living with a silence that never seems to fade.','You do not have to forget the past to begin again.'];
const enStage=['The refusal','The fire','The bargain','The weight','The release'];
const memories=[
 ['Sometimes what seemed most solid was never really there.','I keep searching for a way back to what we had.'],
 ['Anger cannot erase what happened.','I am learning that blaming myself will not take me forward.'],
 ['If I could change one thing, perhaps everything would be different.','But we cannot trade the past for a future that has not happened.'],
 ['Some days, even one step feels difficult.','I do not have to hurry myself out of sadness.'],
 ['I can still remember the good days.','Sadness is part of me, not all of me.','There is still more for me to discover.','Acceptance is not forgetting.','I choose to keep walking, for myself.']
];
export const stageDesc=(s,i)=>tr(s.desc,enDesc[i]);
export const stageSub=(s,i)=>tr(s.th,enStage[i]);
export function memoryText(h){const k=Number(h.id.split('-')[1]);return tr(h.text,memories[h.stage]?.[k]||h.text)}
export function renderLanguage({qa=false,publicMap=false}={}){
 document.documentElement.lang=lang;
 for(const [sel,th,en] of staticText){const e=document.querySelector(sel);if(e)e.textContent=tr(th,en)}
 const mapHead=document.querySelector('#maps .kicker'),mapDesc=document.querySelector('#maps .modal>p');
 if(mapHead)mapHead.textContent=publicMap?tr('แผนที่เกม · ฉบับเว็บ','PLAYABLE MAP · WEB EDITION'):tr('ภาพอ้างอิง · GDD หน้า 11','SOURCE REFERENCE · GDD PAGE 11');
 if(mapDesc)mapDesc.textContent=publicMap?tr('แผนที่จากพิกัดจริงในเกมเว็บ ปรับจาก GDD เพื่อให้เล่นได้จริง','Maps generated from the actual web level geometry, adapted from the GDD for playability.'):tr('ภาพจาก GDD หน้า 11 พิกัดในเว็บปรับเพื่อให้เล่นได้จริง ไม่ใช่แผนที่พิกัด 1:1','Reference image from GDD page 11. The web layout is adapted for playability, not a 1:1 coordinate map.');
 document.querySelector('.desktop-controls').innerHTML=tr('A / D <span>เดิน</span> · SPACE <span>กระโดด</span> · S <span>ก้ม</span> · F <span>เปิด/ปิดไฟ</span> · SHIFT <span>ชูไฟ</span> · E <span>สวิตช์</span>','A / D <span>move</span> · SPACE <span>jump</span> · S <span>crouch</span> · F <span>lantern</span> · SHIFT <span>raise</span> · E <span>switch</span>');
 for(const id of ['langBtnMenu','langBtnHud','langBtnEnd']){const e=document.getElementById(id);if(e){e.textContent=lang==='th'?'TH / EN':'EN / TH';e.setAttribute('aria-label',tr('เปลี่ยนเป็นอังกฤษ','Switch to Thai'))}}
 const l=document.getElementById('langSelect');if(l)l.value=lang;
 const attrs=[['#journalBtn','title','ความทรงจำ','Memories'],['#pauseBtn','aria-label','หยุดชั่วคราว','Pause'],['[data-key=left]','aria-label','ซ้าย','Left'],['[data-key=right]','aria-label','ขวา','Right'],['[data-key=down]','aria-label','ก้ม','Crouch'],['[data-key=lamp]','aria-label','เปิดปิดตะเกียง','Toggle lantern'],['[data-key=raise]','aria-label','ชูตะเกียง','Raise lantern'],['[data-key=interact]','aria-label','สวิตช์','Switch'],['[data-key=jump]','aria-label','กระโดด','Jump']];
 for(const [sel,key,th,en] of attrs)document.querySelector(sel)?.setAttribute(key,tr(th,en));
 const mobileNote=document.querySelector('#mobileControlNote');if(mobileNote)mobileNote.textContent=tr('มือถือ: แตะ ก้ม หรือ ชูไฟ เพื่อสลับเปิด/ปิด กดเดินและกระโดดค้างได้','Phone: Tap Crouch or Raise to toggle. Hold movement and jump buttons.');
 const touchLabels={left:['ซ้าย','Left'],right:['ขวา','Right'],down:['ก้ม','Crouch'],lamp:['ตะเกียง','Light'],raise:['ชูไฟ','Raise'],interact:['สวิตช์','Switch'],jump:['กระโดด','Jump']};
 for(const [key,[th,en]] of Object.entries(touchLabels)){const label=document.querySelector('[data-key="'+key+'"] .touch-label');if(label)label.textContent=tr(th,en)}
 if(qa){document.getElementById('startBtn').textContent='QA REPLAY';document.querySelector('.subtitle').textContent=tr('เล่นซ้ำด้วยอินพุตที่บันทึกไว้ · 5 ด่าน · ความเร็ว 4×','Recorded input run · all five stages · 4× speed')}
}
