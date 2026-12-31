// Independent implementation of a simple tiled Wave Function Collapse.
// Original game rules, seed generator and map art/logic.
export const W=11,H=11,N=W*H, CENTER=5+5*W;
export const DIR=[{dx:0,dy:-1,bit:1,op:4,code:'N'},{dx:1,dy:0,bit:2,op:8,code:'E'},{dx:0,dy:1,bit:4,op:1,code:'S'},{dx:-1,dy:0,bit:8,op:2,code:'W'}];
const count=n=>((n&1)>0)+((n&2)>0)+((n&4)>0)+((n&8)>0);
export function rng(seed){let n=seed>>>0;return ()=>{n=(n+0x6D2B79F5)>>>0;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;}}
export const xy=i=>[i%W,Math.floor(i/W)];
export function neighbor(i,d){let [x,y]=xy(i);x+=DIR[d].dx;y+=DIR[d].dy;return x<0||x>=W||y<0||y>=H?-1:y*W+x;}
export function neighbors(map,i){return DIR.map((d,k)=>map[i]&d.bit?neighbor(i,k):-1).filter(j=>j>=0);}
export function path(map,a,b){if(a===b)return [a];const prev=new Int16Array(N).fill(-1),q=[a];prev[a]=a;for(let k=0;k<q.length;k++){let i=q[k];for(const j of neighbors(map,i)){if(prev[j]!==-1)continue;prev[j]=i;q.push(j);if(j===b){let p=[j];while(p[p.length-1]!==a)p.push(prev[p[p.length-1]]);return p.reverse();}}}return null;}
const weights=[5.5,.35,1.1,.23,.06];
function weighted(domain,r){let total=0;for(const m of domain)total+=weights[count(m)];let v=r()*total;for(const m of domain){v-=weights[count(m)];if(v<=0)return m;}return domain.at(-1)}
function collapse(seed){
 const r=rng(seed),required=new Uint8Array(N),corners=[[1,1],[9,1],[9,9],[1,9]];
 const offset=Math.floor(r()*4),beacons=[0,1,2].map(k=>{
   let [x,y]=corners[(k+offset)%4];x+=Math.floor(r()*3)-1;y+=Math.floor(r()*3)-1;return y*W+x;
 });
 // Anchor a traversable network before collapse. Each promised path's edges are reciprocal.
 for(const b of beacons){let curr=CENTER;while(curr!==b){let [x,y]=xy(curr),[tx,ty]=xy(b);let choices=[];if(tx>x)choices.push(1);if(tx<x)choices.push(3);if(ty>y)choices.push(2);if(ty<y)choices.push(0);let d=choices[Math.floor(r()*choices.length)],j=neighbor(curr,d);required[curr]|=DIR[d].bit;required[j]|=DIR[d].op;curr=j;}}
 const domains=Array.from({length:N},(_,i)=>Array.from({length:16},(_,m)=>m).filter(m=>((m&required[i])===required[i])&&DIR.every((d,k)=>neighbor(i,k)>=0||!(m&d.bit))));
 function propagate(queue){while(queue.length){const i=queue.pop();for(let k=0;k<4;k++){const j=neighbor(i,k);if(j<0)continue;const {bit,op}=DIR[k];const a=domains[i];const has=a.some(m=>!!(m&bit)),none=a.some(m=>!(m&bit));let filtered=domains[j].filter(m=>(m&op)?has:none);if(!filtered.length)throw new Error('Contradiction');if(filtered.length!==domains[j].length){domains[j]=filtered;queue.push(j);}}}}
 propagate(Array.from({length:N},(_,i)=>i));
 let collapsed=0;
 while(true){let min=Infinity,ties=[];for(let i=0;i<N;i++){let s=domains[i].length;if(s<=1)continue;if(s<min){min=s;ties=[i]}else if(s===min)ties.push(i);}
  if(!ties.length)break;const i=ties[Math.floor(r()*ties.length)];domains[i]=[weighted(domains[i],r)];propagate([i]);collapsed++;
 }
 const map=domains.map(a=>a[0]),perm=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
 let best=Infinity;for(const q of perm){let list=[CENTER,...q.map(k=>beacons[k]),CENTER];let len=0;for(let k=1;k<list.length;k++)len+=path(map,list[k-1],list[k]).length-1;best=Math.min(best,len)}
 return {seed:seed>>>0,map,beacons,optimal:best,budget:best+Math.max(20,Math.ceil(best*.8)),collapsed};
}
export function makeWorld(seed){return collapse(seed>>>0);}
export function newGame(seed){let world=makeWorld(seed);let g={...world,pos:CENTER,visited:new Set([CENTER]),known:new Set(),found:new Set(),moves:0,energy:world.budget,state:'play',scans:0,traced:[],hint:'start'};reveal(g,CENTER);return g;}
export function reveal(g,i,radius=2){let [x,y]=xy(i);for(let j=0;j<N;j++){let [a,b]=xy(j);if(Math.abs(a-x)+Math.abs(b-y)<=radius)g.known.add(j);}}
export function target(g){if(g.found.size===3)return CENTER;return g.beacons.filter(i=>!g.found.has(i)).sort((a,b)=>path(g.map,g.pos,a).length-path(g.map,g.pos,b).length)[0];}
export function travel(g,d){if(g.state!=='play')return false;let j=neighbor(g.pos,d);if(j<0||!(g.map[g.pos]&DIR[d].bit)){g.hint='blocked';return false;}g.pos=j;g.moves++;g.energy--;g.traced=g.traced[0]===j?g.traced.slice(1):[];g.visited.add(j);reveal(g,j);g.hint='trail';if(g.beacons.includes(j)&&!g.found.has(j)){g.found.add(j);g.hint=g.found.size===3?'return':'found';}
 if(g.pos===CENTER&&g.found.size===3){g.state='win';g.hint='win';}else if(g.energy<=0){g.state='lost';g.hint='lost';}return true;}
export function scan(g){if(g.state!=='play'||g.energy<=3)return false;g.energy-=3;g.scans++;g.traced=path(g.map,g.pos,target(g)).slice(1,7);for(const i of g.traced)g.known.add(i);g.hint='scan';return true;}
export function validate(world){const {map,beacons}=world;if(map.length!==N||new Set(beacons).size!==3||beacons.includes(CENTER))return false;for(let i=0;i<N;i++)for(let d=0;d<4;d++){const j=neighbor(i,d);if(j<0){if(map[i]&DIR[d].bit)return false;}else if(Boolean(map[i]&DIR[d].bit)!==Boolean(map[j]&DIR[d].op))return false;}return beacons.every(b=>path(map,CENTER,b)!==null)&&world.optimal<world.budget;}
