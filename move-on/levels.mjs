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
 // DENIAL: narrow deceptive islands alternate with broad recovery terraces.
 [[700,230,145,'solid','ruin'],[535,325,128,'solid','ledge'],[350,425,174,'solid','stair'],[145,535,112,'solid','ledge'],[342,620,150,'solid','ruin'],[578,737,96,'solid','ledge'],[745,850,146,'solid','stair'],[505,965,112,'hidden','ledge'],[286,1053,210,'solid','terrace'],[128,1171,105,'solid','ledge'],[331,1266,88,'solid','ledge'],[574,1386,178,'solid','stair'],[705,1518,108,'solid','ruin']],
 // ANGER: jagged hot islands, breaking stones, lava crossings and refuge shelves.
 [[276,95,178,'solid','terrace'],[125,210,100,'break','shard'],[325,320,134,'solid','ruin'],[552,437,101,'break','shard'],[739,527,190,'solid','terrace'],[558,648,200,'solid','terrace'],[315,770,98,'break','shard'],[132,866,142,'solid','ruin'],[332,974,105,'break','shard'],[576,1091,164,'solid','terrace'],[744,1204,87,'break','shard'],[532,1309,146,'solid','ruin'],[276,1428,173,'solid','terrace'],[410,1532,115,'solid','ledge']],
 // BARGAINING: offset rails take the player across shafts, interrupted by paired switch gates.
 [[255,100,177,'solid','terrace'],[143,215,108,'moving','rail'],[337,325,150,'solid','altar'],[573,429,188,'solid','stair'],[730,543,114,'moving','rail'],[541,653,161,'solid','ruin'],[322,757,186,'solid','altar'],[152,866,106,'moving','rail'],[354,978,174,'solid','stair'],[591,1092,104,'moving','rail'],[744,1198,180,'solid','altar'],[534,1311,174,'solid','terrace'],[290,1426,104,'moving','rail'],[455,1536,158,'solid','ruin']],
 // DEPRESSION: the palette and corridors collapse into a composite, with a torch trial.
 [[268,100,158,'solid','ruin'],[135,217,95,'break','shard'],[330,320,156,'solid','altar'],[555,435,104,'moving','rail'],[731,539,136,'solid','ruin'],[519,651,125,'hidden','ledge'],[288,758,174,'solid','altar'],[132,875,95,'break','shard'],[345,985,176,'solid','altar'],[590,1096,106,'moving','rail'],[742,1202,156,'solid','altar'],[531,1315,140,'hidden','ledge'],[275,1422,106,'break','shard'],[427,1534,168,'solid','ruin']],
 // ACCEPTANCE: slower climbing over generous terraced green steps and quiet rests.
 [[645,78,182,'solid','stair'],[749,178,185,'solid','terrace'],[535,270,206,'solid','stair'],[307,354,179,'solid','ledge'],[145,445,225,'solid','terrace'],[310,535,195,'solid','stair'],[555,626,244,'solid','terrace'],[739,713,210,'solid','stair'],[575,807,175,'solid','ledge'],[337,895,205,'solid','stair'],[150,985,235,'solid','terrace'],[309,1075,190,'solid','stair'],[558,1165,216,'solid','terrace'],[735,1255,190,'solid','stair'],[550,1348,180,'solid','ledge'],[333,1435,160,'solid','stair'],[450,1537,242,'solid','terrace']]
];
export function makeWorld(){
 const platforms=[],routes=[],hazards=[],slimes=[],hearts=[],switches=[],gates=[],torches=[],landmarks=[],beams=[{x:300,y:39,w:150,h:220}],crate={x:563,y:0,w:72,h:62},add=(x,y,w,kind='solid',stage=0,extra={})=>{const p={id:'p'+platforms.length,x,baseX:x,y,w,kind,stage,dx:0,period:3.4,brokenUntil:0,contact:0,shape:'ledge',fakeAt:-10,...extra};platforms.push(p);return p};
 const base=add(450,0,840,'solid',0,{shape:'terrace'});
 let lower=base;
 for(let i=0;i<5;i++){
  const start=lower,route=[start],by=H*i;
  rows[i].forEach(([x,y,w,kind,shape],idx)=>{const p=add(x,by+y,w,kind||'solid',i,{shape,...(kind==='hidden'?{requiresRaise:i===3}:kind==='moving'?{dx:84+(idx%2)*18,period:3.9+idx%3*.45}:{})});route.push(p)});
  const end=add(450,by+H,i===4?280:215,'solid',i===4?4:i+1,{shape:'terrace'});route.push(end);routes.push(route);lower=end;
  // Secondary platforms act as readable options and recovery ledges, not random filler.
  // Short bridges, stair fragments, and route clusters mirror the maps' silhouettes.
  for(let j=2;j<route.length-1;j+=2){
   const p=route[j],pr=route[j-1],side=p.x>450?104:796,dy=i===4?43:49;
   if(Math.abs(p.x-side)>180)add(side,p.y-dy,i===4?152:96,i===1?'break':'solid',i,{shape:i===4?'stair':i===1?'shard':'ruin'});
   // Offset safe footholds below long or narrow jumps, except where the map calls for a hazard.
   if(Math.abs(p.x-pr.x)>205&&i!==1){const mid=(p.x+pr.x)/2,yy=pr.y+32;add(mid,yy,i===4?126:68,'solid',i,{shape:'ledge'})}
  }
  // Motifs mark distinct rooms and transitions.
  const marks=[['fracture','mirror','veil'],['embers','kiln','scar'],['rail','balance','gate'],['rain','hollow','beacon'],['grove','garden','dawn']][i];
  [2,7,12].forEach((j,k)=>{const p=route[Math.min(j,route.length-2)];landmarks.push({x:p.x,y:p.y,stage:i,kind:marks[k]})});
  if(i===0||i===3){
   for(let j=2;j<route.length-2;j+=3){
    const p=route[j],pr=route[j-1],x=Math.max(75,Math.min(825,p.x+(p.x>450?-170:170)));
    if(Math.abs(x-p.x)>120)add(x,p.y+9,105,'fake',i,{shape:'ledge'});
   }
  }
  if(i===1||i===3){
   for(const j of [5,8,11]){
    const p=route[j];const x=p.x<450?760:140;
    const lowerP=add(x,p.y-55,183,'solid',i,{shape:'terrace'});
    hazards.push({x,y:lowerP.y,w:145,kind:i===1?'lava':'water',stage:i});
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
   const tg={id:'gate-3-torch',x:route[11].x,y:route[11].y+140,kind:'torches',stage:i,open:false};gates.push(tg);
   for(const j of [7,9,11]){const p=route[j];torches.push({x:p.x,y:p.y+35,litUntil:0,stage:i,gate:tg.id})}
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
