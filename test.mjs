import {test} from 'node:test'
import assert from 'node:assert/strict'
import {serve} from './server.mjs'
import {meta,run} from './engine.mjs'
import {csv} from './util.mjs'

test('CSV quoting and malformed input',()=>{
 assert.deepEqual(csv('a,b\r\n1,"a,b"'),[{a:'1',b:'a,b'}])
 assert.throws(()=>csv('a,b\n"no'))
})
test('HTTP, origin protection, sample, history and erasure',async t=>{
 const s=await serve(0,true)
 t.after(()=>s.close())
 const url='http://127.0.0.1:'+s.address().port
 const page=await (await fetch(url)).text()
 const token=page.match(/name="session" content="(\w+)"/)[1]
 const request=(path,method='GET',data,headers={})=>fetch(url+'/api/'+path,{method,headers:{'x-session':token,'Content-Type':'application/json',...headers},body:JSON.stringify(data)})
 assert.equal((await fetch(url+'/api/history')).status,403)
 assert.equal((await request('run','POST',{}, {origin:'http://elsewhere.test'})).status,403)
 assert.equal((await request('run','POST',null)).status,400)
 const r=await request('run','POST',sample),out=await r.json()
 assert.equal(r.status,200,out.error)
 assert.ok(out.title)
 if(meta.persist!==false){
   const rows=await(await request('history')).json()
   assert.equal(rows[0].id,out.id)
   assert.equal((await(await request('history/'+out.id)).json()).title,out.title)
   assert.equal((await request('history/'+out.id,'DELETE')).status,200)
   assert.equal((await request('history/'+out.id)).status,404)
 }else assert.deepEqual(await(await request('history')).json(),[])
})
const sample={"title":"Example / Notes","frames":[{"subject":"Initial CLI","hash":"sample0","date":"2026-08-01","folders":{"root":4,"src":2,"web":0,"api":0,"test":0,"docs":1}},{"subject":"Add editor","hash":"sample1","date":"2026-08-02","folders":{"root":4,"src":4,"web":0,"api":0,"test":0,"docs":1}},{"subject":"API routes","hash":"sample2","date":"2026-08-03","folders":{"root":4,"src":6,"web":0,"api":6,"test":0,"docs":1}},{"subject":"Move to modules","hash":"sample3","date":"2026-08-04","folders":{"root":4,"src":8,"web":0,"api":9,"test":3,"docs":1}},{"subject":"Test storage","hash":"sample4","date":"2026-08-05","folders":{"root":4,"src":10,"web":0,"api":12,"test":6,"docs":1}},{"subject":"Web client","hash":"sample5","date":"2026-08-06","folders":{"root":4,"src":12,"web":18,"api":15,"test":9,"docs":1}},{"subject":"Ship docs","hash":"sample6","date":"2026-08-07","folders":{"root":4,"src":14,"web":18,"api":18,"test":12,"docs":8}}]}
test('commit totals',()=>{assert.equal(run(sample).frames[0].total,7);assert.throws(()=>run({frames:[sample.frames[0],sample.frames[0]]}))})
