// Map interpretation: five vertical biomes follow GDD page 11's left-to-right order.
// Coordinates are a playable tracing, not pixel-exact source level geometry.
export const W=900,H=1640,TOP=H*5;
export const STAGES=[
 {id:'denial',name:'Denial',th:'การปฏิเสธ',desc:'ยังมีทางออกอยู่...ใช่ไหม?',color:'#5c3b8a',light:'#c9a2fe',bg:'#170e25',stone:'#30243e',story:'ผมยังไม่พร้อมจะเชื่อว่ามันจบแล้ว'},
 {id:'anger',name:'Anger',th:'ความโกรธ',desc:'ความทรงจำกลายเป็นเชื้อเพลิง',color:'#a9483b',light:'#ffbb7c',bg:'#2a1015',stone:'#4a2426',story:'ยิ่งคิดถึงวันเก่า ความโกรธยิ่งลุกโชน'},
 {id:'bargaining',name:'Bargaining',th:'การต่อรอง',desc:'ถ้าย้อนเวลาได้ เราจะยังอยู่ด้วยกันไหม?',color:'#396aaf',light:'#85d9f2',bg:'#08192d',stone:'#263957',story:'ผมพร้อมจะแลกทุกอย่างเพื่อให้ได้สิ่งเดิมคืนมา'},
 {id:'depression',name:'Depression',th:'ความเศร้า',desc:'อยู่กับความเงียบที่ไม่เคยจาง',color:'#79717f',light:'#c1b5d1',bg:'#171721',stone:'#313441',story:'ผมรู้สึกเหมือนทุกอย่างหนักเกินกว่าจะเดินต่อ'},
 {id:'acceptance',name:'Acceptance',th:'การยอมรับ',desc:'ไม่ต้องลืมอดีตเพื่อเริ่มต้นใหม่',color:'#64864b',light:'#e3dc8b',bg:'#101e17',stone:'#374c32',story:'ความทรงจำยังอยู่ แต่ผมไม่จำเป็นต้องติดอยู่กับมัน'}
];
// Five hand-authored route grammars, read from the five source silhouettes.
// A row is center x, top elevation, width, surface, architectural shape.
const rows=[
 // DENIAL · first safe traverse, mirrored alcove, then a concealed crossing.
 // The left-hand memory alcove is an optional detour; a full jump can bypass it.
 [[700,230,145,'solid','ruin'],[520,325,146,'solid','ledge'],[300,410,165,'solid','stair'],[140,500,128,'solid','ledge'],[325,590,162,'solid','ruin'],[574,710,104,'solid','ledge'],[755,835,152,'solid','stair'],[526,955,130,'hidden','ledge'],[303,1070,208,'solid','terrace'],[125,1180,116,'solid','ledge'],[234,1285,110,'solid','ledge'],[480,1390,170,'solid','stair'],[704,1510,128,'solid','ruin']],
 // ANGER · first crumble lesson, outward furnace sweep, tight left tower, then return over a second hot gap.
 [[300,95,180,'solid','terrace'],[120,195,104,'break','shard'],[260,330,146,'solid','ruin'],[510,410,110,'break','shard'],[755,505,192,'solid','terrace'],[600,645,196,'solid','terrace'],[420,785,110,'break','shard'],[185,850,154,'solid','ruin'],[110,1010,105,'break','shard'],[350,1090,178,'solid','terrace'],[615,1170,104,'break','shard'],[770,1320,145,'solid','ruin'],[550,1410,178,'solid','terrace'],[315,1530,124,'solid','ledge']],
 // BARGAINING · linked rail rooms, three gates read as the boundaries of separate puzzles.
 [[275,100,178,'solid','terrace'],[145,218,128,'moving','rail'],[330,333,164,'solid','altar'],[555,423,184,'solid','stair'],[711,550,128,'moving','rail'],[548,685,172,'solid','ruin'],[310,780,189,'solid','altar'],[163,893,120,'moving','rail'],[325,995,174,'solid','stair'],[554,1105,122,'moving','rail'],[743,1230,192,'solid','altar'],[529,1340,181,'solid','terrace'],[338,1432,132,'moving','rail'],[550,1550,172,'solid','ruin']],
 // DEPRESSION · early door, then three static beacon rests around a longer memory/torch circuit.
 // Hidden crossings sit between beacons, with catch ledges rather than unmarked instant resets.
 [[268,100,168,'solid','ruin'],[130,215,105,'break','shard'],[326,322,170,'solid','altar'],[547,432,124,'moving','rail'],[739,543,173,'solid','altar'],[509,659,144,'hidden','ledge'],[275,771,172,'solid','terrace'],[125,873,110,'break','shard'],[315,980,182,'solid','altar'],[549,1094,124,'moving','rail'],[742,1190,158,'solid','terrace'],[526,1310,144,'hidden','ledge'],[282,1427,184,'solid','altar'],[440,1534,172,'solid','ruin']],
 // ACCEPTANCE · wider meadows and deliberate vistas; no damage, no brittle surfaces.
 [[615,80,218,'solid','stair'],[750,173,190,'solid','terrace'],[575,267,214,'solid','stair'],[347,353,196,'solid','ledge'],[150,444,232,'solid','terrace'],[294,530,213,'solid','stair'],[493,621,250,'solid','terrace'],[729,714,200,'solid','stair'],[738,810,182,'solid','ledge'],[545,896,210,'solid','stair'],[308,986,224,'solid','terrace'],[125,1070,185,'solid','stair'],[322,1163,218,'solid','terrace'],[550,1255,214,'solid','stair'],[735,1345,190,'solid','ledge'],[564,1430,180,'solid','stair'],[450,1535,261,'solid','terrace']]
];
// Each side shelf is deliberately placed: a visible recovery path, an alternate climb,
// or a recessed overlook. No mechanically arbitrary every-other-row filler.
const pockets=[
 [[406,483,76,'solid','ledge'],[450,621,86,'solid','ledge'],[691,650,124,'solid','ruin'],[623,876,95,'solid','ledge'],[410,1160,86,'solid','ruin'],[582,1300,96,'solid','ledge']],
 [[192,280,90,'solid','ledge'],[380,387,83,'solid','ledge'],[659,444,76,'solid','ledge'],[484,715,98,'solid','ruin'],[275,917,84,'solid','ledge'],[684,1120,92,'solid','ledge'],[706,1250,90,'solid','ruin'],[415,1460,116,'solid','ledge']],
 [[65,160,90,'solid','ledge'],[448,365,96,'solid','ruin'],[643,485,84,'solid','ledge'],[430,729,92,'solid','ledge'],[231,841,84,'solid','ledge'],[445,1038,99,'solid','ledge'],[650,1063,92,'solid','ruin'],[421,1380,90,'solid','ledge']],
 [[212,254,92,'solid','ledge'],[447,377,94,'solid','ledge'],[630,382,86,'solid','ledge'],[604,608,116,'solid','ledge'],[395,713,100,'solid','ledge'],[219,920,98,'solid','ledge'],[437,1040,98,'solid','ledge'],[625,1248,116,'solid','ledge'],[400,1382,98,'solid','ledge']],
 [[467,160,125,'solid','ledge'],[464,305,150,'solid','stair'],[456,535,128,'solid','ledge'],[620,685,145,'solid','stair'],[449,955,140,'solid','ledge'],[231,1135,140,'solid','stair'],[441,1240,134,'solid','ledge'],[678,1400,130,'solid','stair']]
];
const illusions=[
 [[170,352,100],[755,957,118],[110,1290,98],[710,1378,100]],[],
 [],
 [[740,658,114],[120,990,116],[742,1309,125]],[]
];
export function makeWorld(){
 const platforms=[],routes=[],hazards=[],slimes=[],hearts=[],switches=[],gates=[],torches=[],landmarks=[],beams=[{x:300,y:39,w:150,h:220}],crate={x:563,y:0,w:72,h:62},add=(x,y,w,kind='solid',stage=0,extra={})=>{const p={id:'p'+platforms.length,x,baseX:x,y,w,kind,stage,dx:0,period:3.4,brokenUntil:0,contact:0,shape:'ledge',fakeAt:-10,...extra};platforms.push(p);return p};
 const base=add(450,0,840,'solid',0,{shape:'terrace'});
 let lower=base;
 for(let i=0;i<5;i++){
  const start=lower,route=[start],by=H*i;
  rows[i].forEach(([x,y,w,kind,shape],idx)=>{const p=add(x,by+y,w,kind||'solid',i,{shape,...(kind==='hidden'?{requiresRaise:i===3}:kind==='moving'?{dx:84+(idx%2)*18,period:3.9+idx%3*.45}:{})});route.push(p)});
  const end=add(450,by+H,i===4?280:215,'solid',i===4?4:i+1,{shape:'terrace'});route.push(end);routes.push(route);lower=end;
  // Recovery shelves, deliberate false ledges and room-defining set pieces.
  for(const [x,y,w,kind,shape] of pockets[i])add(x,by+y,w,kind,i,{shape});
  for(const [x,y,w] of illusions[i])add(x,by+y,w,'fake',i,{shape:'ledge'});
  const marks=[['fracture','mirror','veil'],['embers','kiln','scar'],['rail','balance','gate'],['rain','hollow','beacon'],['grove','garden','dawn']][i];
  const markAt=[[3,7,11],[3,6,12],[3,7,11],[5,9,13],[3,9,17]][i];
  markAt.forEach((j,k)=>{const p=route[Math.min(j,route.length-2)];landmarks.push({x:p.x,y:p.y,stage:i,kind:marks[k]})});
  if(i===1||i===3){
   // Hot pools / flooded recesses are visibly off the main landing surfaces.
   const pools=i===1?[[125,455],[770,792],[805,1115]]:[[120,490],[782,820],[805,1125]];
   for(const [x,y] of pools){
    const lowerP=add(x,by+y,160,'solid',i,{shape:'terrace'});
    hazards.push({x,y:lowerP.y,w:138,kind:i===1?'lava':'water',stage:i});
   }
   const p=route[6];slimes.push({id:'s'+i+'a',x:p.x-74,baseX:p.x-74,y:p.y,range:24,stage:i,chase:i===3});
   // A hot river or flood at the edge of a main route terrace requires accurate landings;
   // enemies remain avoidable on the other half rather than random instant deaths.
   const risk=route[5];hazards.push({x:risk.x+(risk.x>450?61:-61),y:risk.y,w:54,kind:i===1?'lava':'water',stage:i});
   const side=add(i===1?780:120,by+390,140,'solid',i,{shape:'ruin'});slimes.push({id:'s'+i+'b',x:side.x,baseX:side.x,y:side.y,range:45,stage:i,chase:i===3});
  }
  if(i===2){
   for(const j of [3,7,11]){
    const p=route[j],g={id:'gate-'+i+'-'+j,y:p.y+140,x:p.x,kind:'switch',stage:i,open:false};gates.push(g);switches.push({x:p.x,y:p.y+13,gate:g.id,stage:i,active:false});
   }
   for(const j of [4,9,12]){
    const p=route[j],side=add(p.x>450?69:831,p.y-41,100,'solid',i,{shape:'terrace'});hazards.push({x:side.x,y:side.y,w:70,kind:'water',stage:i});
   }
  }
  if(i===3){
   const p=route[3];const g={id:'gate-3-switch',x:p.x,y:p.y+140,kind:'switch',stage:i,open:false};gates.push(g);switches.push({x:p.x,y:p.y+13,gate:g.id,stage:i,active:false});
   const tg={id:'gate-3-torch',x:route[13].x,y:route[13].y+140,kind:'torches',stage:i,open:false};gates.push(tg);
   for(const j of [5,9,13]){const p=route[j];torches.push({x:p.x,y:p.y+35,litUntil:0,stage:i,gate:tg.id})}
  }
  let storyTexts=[
    ['บางครั้งสิ่งที่ดูมั่นคงที่สุด อาจไม่มีอยู่จริง','ผมยังพยายามหาทางให้เรื่องของเรากลับมา'],
    ['ความโกรธไม่ได้ลบสิ่งที่เกิดขึ้น','ผมเริ่มมองเห็นว่าการโทษตัวเองไม่ได้พาผมไปข้างหน้า'],
    ['ถ้าผมเปลี่ยนบางอย่างได้ เรื่องคงต่างออกไป','แต่เราไม่อาจแลกอดีตกับอนาคตที่ยังไม่เกิดขึ้น'],
    ['บางวันแค่ก้าวหนึ่งก้าวก็ยากแล้ว','ผมไม่ต้องเร่งตัวเองให้หายเศร้าในทันที'],
    ['ผมยังจำวันดี ๆ ได้','ความเศร้าเป็นส่วนหนึ่ง ไม่ใช่ทั้งหมดของผม','ผมยังมีเรื่องใหม่ให้ค้นพบ','การยอมรับไม่ใช่การลืม','ผมเลือกเดินต่อด้วยตัวเอง']
  ][i];
  const picks=i===4?[3,6,9,12,15]:[4,11];
  picks.forEach((j,k)=>{const p=route[j];hearts.push({id:'h'+i+'-'+k,stage:i,x:p.x,y:p.y+36,platformId:p.id,text:storyTexts[k]})});
 }
 return {platforms,routes,hazards,slimes,hearts,switches,gates,torches,landmarks,beams,crate};
}
