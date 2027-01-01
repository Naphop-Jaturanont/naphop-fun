// Multiple simultaneous key aliases and pointers share an action without canceling one another.
export class InputState{
 constructor(){this.sources=new Map();this.counts=new Map();this.pulses=new Set()}
 press(source,action){
  if(this.sources.has(source))return;
  this.sources.set(source,action);
  const n=this.counts.get(action)||0;
  this.counts.set(action,n+1);
  if(!n)this.pulses.add(action);
 }
 release(source){
  const action=this.sources.get(source);
  if(!action)return;
  this.sources.delete(source);
  const n=(this.counts.get(action)||1)-1;
  if(n)this.counts.set(action,n);else this.counts.delete(action);
 }
 held(action){return this.counts.has(action)}
 clear(){this.sources.clear();this.counts.clear();this.pulses.clear()}
 take(){const state={};for(const k of this.counts.keys())state[k]=true;for(const k of this.pulses)state[k]=true;this.pulses.clear();return state}
}
