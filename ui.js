'use strict'
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const pct=n=>(100*n).toFixed(1)+'%'
function table(cols,rows){return '<div class="scroll"><table><thead><tr>'+cols.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function stats(pairs){return '<div class="stats">'+pairs.map(([k,v])=>'<div><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>').join('')+'</div>'}
function bar(label,v,note){return '<div class="bar"><span>'+esc(label)+'</span><meter min="0" max="1" value="'+Math.max(0,Math.min(1,Number(v)||0))+'"></meter><b>'+esc(note)+'</b></div>'}
function download(name,data,mime='text/plain'){
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([data],{type:mime}))
 a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)
}
const err=e=>{$('#error').textContent=e?.message||String(e);$('#error').scrollIntoView({block:'nearest'})}
async function api(data,path='run',method='POST'){
 const r=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json','X-Session':$('meta[name=session]').content},body:JSON.stringify(data)})
 const body=await r.json()
 if(!r.ok)throw Error(body.error||'Request failed')
 return body
}
let result
function show(body){
 result=body;$('#error').textContent='';$('#export').hidden=false
 $('#output').innerHTML='';render(body)
 $('#output').classList.remove('reveal');void $('#output').offsetWidth;$('#output').classList.add('reveal')
}
async function submit(data){
 if(document.body.classList.contains('busy'))return
 $('#error').textContent='';document.body.classList.add('busy')
 try{show(await api(data))}catch(e){err(e)}finally{document.body.classList.remove('busy')}
}
function readFile(id,target){
 $(id).onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>4000000)throw Error('Choose a smaller file');$(target).value=await f.text();$(target).dispatchEvent(new Event('input'))}catch(error){err(error)}}
}
$('#export').onclick=()=>download(document.title.split(' ')[0]+'.json',JSON.stringify(result,null,2),'application/json')
$('#close').onclick=()=>$('#drawer').close()
async function historyList(){
 const items=await api(undefined,'history','GET')
 $('#jobs').innerHTML=items.map(row=>'<article><small>'+esc(new Date(row.stamp).toLocaleString())+'</small><p>'+esc(row.title)+'</p><div class="line"><button data-open="'+row.id+'">View</button><button class="quiet" data-del="'+row.id+'">Delete</button></div></article>').join('')||'<p>No saved work yet.</p>'
 all('[data-open]').forEach(b=>b.onclick=async()=>{show(await api(undefined,'history/'+b.dataset.open,'GET'));$('#drawer').close()})
 all('[data-del]').forEach(b=>b.onclick=async()=>{if(confirm('Delete this local result?')){await api(undefined,'history/'+b.dataset.del,'DELETE');await historyList()}})
}
$('#history').onclick=async()=>{await historyList();$('#drawer').showModal()}
window.addEventListener('unhandledrejection',e=>err(e.reason))
window.addEventListener('error',e=>err(e.message))
const sample={"title":"Example / Notes","frames":[{"subject":"Initial CLI","hash":"sample0","date":"2026-08-01","folders":{"root":4,"src":2,"web":0,"api":0,"test":0,"docs":1}},{"subject":"Add editor","hash":"sample1","date":"2026-08-02","folders":{"root":4,"src":4,"web":0,"api":0,"test":0,"docs":1}},{"subject":"API routes","hash":"sample2","date":"2026-08-03","folders":{"root":4,"src":6,"web":0,"api":6,"test":0,"docs":1}},{"subject":"Move to modules","hash":"sample3","date":"2026-08-04","folders":{"root":4,"src":8,"web":0,"api":9,"test":3,"docs":1}},{"subject":"Test storage","hash":"sample4","date":"2026-08-05","folders":{"root":4,"src":10,"web":0,"api":12,"test":6,"docs":1}},{"subject":"Web client","hash":"sample5","date":"2026-08-06","folders":{"root":4,"src":12,"web":18,"api":15,"test":9,"docs":1}},{"subject":"Ship docs","hash":"sample6","date":"2026-08-07","folders":{"root":4,"src":14,"web":18,"api":18,"test":12,"docs":8}}]}
let animation
$('#demo').onclick=()=>submit({...sample,save:false})
$('#open').onchange=async e=>submit(JSON.parse(await e.target.files[0].text()))
function render(d){
 clearInterval(animation)
 const frames=d.frames,last=frames.length-1,peak=Math.max(1,...frames.map(f=>f.total)),colors=['#5841ae','#168988','#db7742','#bd558f','#3464ac','#849948','#674559','#cbcada']
 const names=[...d.names,'Other']
 const get=(f,k)=>Object.hasOwn(f.folders,k)?f.folders[k]:0
 const parts=f=>{const a=d.names.map(k=>get(f,k));return [...a,f.total-a.reduce((s,v)=>s+v,0)]}
 $('#output').innerHTML='<section><h2>'+esc(d.title)+'</h2><div class="line">'+names.map((k,i)=>'<small><i class="dot" style="background:'+colors[i]+'"></i>'+esc(k)+'</small>').join('')+'</div><div class="ribbon">'+frames.map((f,i)=>'<button aria-label="Commit '+(i+1)+'" title="'+esc(f.subject)+'" style="height:'+Math.max(3,100*f.total/peak)+'%">'+parts(f).map((v,j)=>'<span style="height:'+100*v/(f.total||1)+'%;background:'+colors[j]+'"></span>').join('')+'</button>').join('')+'</div><input type="range" aria-label="Select commit" id="pick" min="0" max="'+last+'"><div class="line"><button id="play">Play history</button><button id="pin" class="quiet">Pin comparison</button><span id="ref"></span></div></section><div class="grid"><aside id="commit"></aside><aside id="changes"></aside></div>'
 let base=0,i=last
 function go(n){
  i=n;$('#pick').value=i
  all('.ribbon button').forEach((b,j)=>b.classList.toggle('chosen',j===i))
  const f=frames[i],a=frames[base]
  $('#ref').textContent='Comparing with '+a.hash.slice(0,8)
  $('#commit').innerHTML='<small>'+esc(f.date)+' / '+esc(f.hash.slice(0,8))+'</small><h2>'+esc(f.subject)+'</h2>'+stats([['Tracked files',f.total],['Net change',f.total-a.total],['Step',i+1+' / '+frames.length]])
  const rows=[...new Set([...Object.keys(a.folders),...Object.keys(f.folders)])].map(k=>[k,get(a,k),get(f,k),get(f,k)-get(a,k)]).sort((x,y)=>Math.abs(y[3])-Math.abs(x[3]))
  $('#changes').innerHTML=table(['Folder','Pinned','Now','Δ'],rows)
 }
 function stop(){clearInterval(animation);animation=null;$('#play').textContent='Play history'}
 all('.ribbon button').forEach((b,j)=>b.onclick=()=>{stop();go(j)})
 $('#pick').oninput=e=>{stop();go(+e.target.value)}
 $('#pin').onclick=()=>{base=i;go(i)}
 $('#play').onclick=()=>{if(animation)return stop();if(i===last)go(0);$('#play').textContent='Pause';animation=setInterval(()=>i===last?stop():go(i+1),650)}
 go(last)
}
$('#demo').click()
