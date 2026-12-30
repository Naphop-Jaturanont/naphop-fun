import * as THREE from 'three';
import {sd,op,piece,eye,squash,hop} from 'claymation/kit';
import {toGLB} from 'claymation/export';
import fs from 'node:fs/promises';
const scene=new THREE.Scene();
const character=new THREE.Group(); character.name='Pip'; scene.add(character);
const core=new THREE.Group();core.name='Pip body rig';character.add(core);
function part(name,f,b,color,seed=1,size=34,parent=core){
 const m=piece(f,b,color,{seed,detail:size,lumps:1.05,dents:2,material:{hand:1,shine:.25}});
 m.name=name;parent.add(m);return m;
}
// A small terracotta seed character; all volumes are sculpted by Claymation.
const body=op.blend(.13,sd.ellipsoid(0,.63,0,.55,.62,.45),sd.ellipsoid(0,.35,.03,.48,.32,.43));
part('seed body',body,[-.68,-.12,-.58,.68,1.38,.58],0xe17a53,2,46);
part('cream belly',sd.ellipsoid(0,.46,.405,.315,.27,.085),[-.37,.12,.26,.37,.80,.55],0xffd2a7,3,32);
for(const side of [-1,1]){
 const e=eye(.112,{white:0xfff5db,pupil:0x222624,pupilSize:.56});e.name=side===1?'right eye':'left eye';e.position.set(side*.20,.82,.393);e.rotation.x=-.14;core.add(e);
 part(side===1?'right foot':'left foot',sd.ellipsoid(side*.24,.105,.125,.215,.13,.29),[side*.24-.26,-.065,-.22,side*.24+.26,.28,.48],0xd66443,6+side,28);
 const arm=op.blend(.08,sd.capsule([side*.45,.56,.04],[side*.65,.47,.08],.13,.10),sd.sphere(side*.67,.46,.09,.135));
 part(side===1?'right arm':'left arm',arm,[side*.56-.27,.22,-.12,side*.56+.27,.77,.3],0xe17a53,9+side,28);
 part('cheek '+side,sd.ellipsoid(side*.31,.65,.389,.10,.06,.045),[side*.31-.12,.57,.32,side*.31+.12,.74,.47],0xfbb393,12+side,22);
}
part('smile',sd.coil([[-.09,.66,.457],[-.05,.625,.471],[0,.616,.479],[.05,.625,.471],[.09,.66,.457]],.023),[-.14,.57,.40,.14,.70,.53],0x662b2c,21,20);
const sprout=new THREE.Group();sprout.name='sprout rig';sprout.position.set(0,1.15,0);core.add(sprout);
part('green stem',sd.capsule([0,0,0],[.01,.32,0],.072,.052),[-.11,-.10,-.11,.12,.42,.11],0x497e49,27,24,sprout);
const leafA=op.rotateZ(sd.ellipsoid(-.14,.28,0,.23,.105,.07),-.32);
const leafB=op.rotateZ(sd.ellipsoid(.14,.29,0,.26,.11,.075),.40);
part('leaf left',leafA,[-.48,.01,-.14,.13,.53,.14],0x72a963,33,30,sprout);
part('leaf right',leafB,[-.10,.04,-.15,.51,.62,.15],0x88bd73,37,30,sprout);
function pose(t){
 const h=hop(t,2,.92);
 character.position.set(-.72+1.44*(.5-.5*Math.cos(Math.PI*t)),h.y+.04,0);
 squash(core,h.s); core.rotation.z=.085*Math.sin(Math.PI*t);sprout.rotation.z=.16*Math.sin(Math.PI*t+.5);
}
const stage={meta:{seconds:2,fps:12,loop:true,still:0},pose};
pose(0);
const result=await toGLB(scene,{stage,name:'Pip Clay Motion'});
await fs.writeFile('pip.glb',Buffer.from(result));
console.log('Pip GLB bytes',result.byteLength);
