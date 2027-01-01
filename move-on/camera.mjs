// Screen-space framing only; world geometry and collision never change.
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function frameCamera({w,h,world=900,x,y,camX=0,camY=-240,dt=1/60,touch=false,portrait=false,menu=false,reduced=false}){
 const zoom=touch&&portrait&&!menu;
 const scale=zoom?Math.min(w/620,h/435,1.55):Math.min(w/world,h/475,1.55);
 const vw=w/scale,vh=h/scale;
 let offsetX=(w-world*scale)/2;
 if(vw<world){
   const maxX=world-vw,target=clamp(x-vw/2,0,maxX);
   camX=reduced?target:camX+(target-camX)*Math.min(1,dt*8);
   // Keep actual character body well inside visible area even in a fast move.
   const edge=Math.min(58,vw*.13);
   const lo=clamp(x-(vw-edge),0,maxX),hi=clamp(x-edge,0,maxX);
   camX=clamp(camX,lo,hi);offsetX=-camX*scale;
 }else camX=0;
 const target=y-vh*(touch?.35:.28);
 if(menu)camY=-vh*.36;
 else if(Math.abs(target-camY)>vh*2.4||reduced)camY=target;
 else camY+=(target-camY)*Math.min(1,dt*7);
 // Clamp the camera when falling/jumping fast; keep feet and head in the dedicated playfield.
 if(touch&&!menu)camY=clamp(camY,y-vh*.76,y-vh*.18);
 return {scale,vw,vh,offsetX,camX,camY,screenX:x*scale+offsetX,screenY:(vh-y+camY)*scale};
}
