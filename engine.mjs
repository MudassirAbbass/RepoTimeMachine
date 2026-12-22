import {check,value,csv,rng,localModel} from './util.mjs'
export const meta={"name":"RepoTimeMachine","port":4316,"persist":true,"assets":["snapshot.mjs"]}
export function run(d){
 check(Array.isArray(d.frames)&&d.frames.length>0&&d.frames.length<=200,'Provide 1 to 200 snapshots')
 const seen=new Set(),maxima=new Map()
 const frames=d.frames.map(f=>{
  check(typeof f.hash==='string'&&f.hash&&!seen.has(f.hash),'Missing or duplicate commit')
  seen.add(f.hash)
  check(f.folders&&typeof f.folders==='object','Expected folder counts')
  const entries=Object.entries(f.folders)
  check(entries.length<=3000,'Too many folders')
  let total=0
  for(const [k,x] of entries){
   check(Number.isInteger(x)&&x>=0&&x<10000000,'Counts must be non-negative integers')
   total+=x;maxima.set(k,Math.max(maxima.get(k)||0,x))
  }
  return {hash:f.hash.slice(0,40),subject:String(f.subject||'').slice(0,200),date:String(f.date||'').slice(0,25),total,folders:f.folders}
 })
 const names=[...maxima].sort((a,b)=>b[1]-a[1]).slice(0,7).map(([k])=>k)
 return {title:String(d.title||'Git history'),frames,names}
}
