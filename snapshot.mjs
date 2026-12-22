import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {basename} from 'node:path'
const git=(...args)=>execFileSync('git',['--no-pager',...args],{encoding:'utf8',maxBuffer:64*1024*1024,windowsHide:true})
const limit=Number(process.argv[2]||50)
if(!Number.isInteger(limit)||limit<1||limit>200)throw Error('Use a count of 1–200')
const title=basename(git('rev-parse','--show-toplevel').trim())
const frames=git('log','--first-parent','-n',String(limit),'--format=%H%x09%cs%x09%s').trimEnd().split('\n').reverse().map(line=>{
 const [hash,date,...subject]=line.split('\t')
 const folders=Object.create(null)
 for(const name of git('ls-tree','--full-tree','-rz','--name-only',hash).split('\0')){
  if(!name)continue
  const key=name.includes('/')?name.split('/')[0]:'(root)'
  folders[key]=(folders[key]||0)+1
 }
 return {hash,date,subject:subject.join(' '),folders}
})
writeFileSync('architecture.json',JSON.stringify({title,frames},null,2),{flag:'wx'})
console.log(frames.length+' commits exported.')
