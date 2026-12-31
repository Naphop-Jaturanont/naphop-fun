import assert from 'node:assert/strict';
import {makeWorld,validate,newGame,path,travel,neighbor,DIR,target,scan} from './world.mjs';
const signatures=new Set();
for(let i=0;i<500;i++){
 const w=makeWorld(i);assert.ok(validate(w));signatures.add(w.map.join(','));assert.deepEqual(w,makeWorld(i));
 const g=newGame(i);
 for(let j=0;j<4;j++){
  const p=path(g.map,g.pos,target(g));
  for(let k=1;k<p.length;k++){const d=DIR.findIndex((_,n)=>neighbor(g.pos,n)===p[k]);assert.ok(travel(g,d));}
 }
 assert.equal(g.state,'win');assert.equal(g.found.size,3);assert.ok(g.energy>=0);
}
assert.equal(signatures.size,500);
const g=newGame(3),energy=g.energy;assert.ok(scan(g));assert.equal(g.energy,energy-3);const first=g.traced[0],d=DIR.findIndex((_,n)=>neighbor(g.pos,n)===first),len=g.traced.length;assert.ok(travel(g,d));assert.equal(g.traced.length,len-1);
const b=newGame(3);b.energy=1;assert.ok(travel(b,DIR.findIndex((p)=>b.map[b.pos]&p.bit)));assert.equal(b.state,'lost');
const c=newGame(3);c.energy=3;assert.equal(scan(c),false);assert.equal(c.energy,3);
console.log('PASS: 500 unique deterministic worlds, reciprocal and bounded paths, 500 successful routes, scan/prefix/low energy/loss.');
