// Run at the archive revision. Reads only Wasabi's in-process Worker.
import app from '../worker/index.js'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
const cases={
  draw:'batch=1&review=0&limit=0',
  limit:'review=0',
  review:'limit=0',
  equalPass:'limit=0&botPass=96',
  short:'short=1&review=0&limit=0',
  combined:'',
  noSharing:'reuse=0',
  singleTokenFamilies:'falsegroup=0',
  fixedLimit:'review=0&adapt=0',
  noBots:'pressure=0',
  identical:'review=0&limit=0'
}
const measures=['botSeats','fanSeats','manualSeats','attendance','fanDenied','fanTimeouts','fanChecks','checks','checkCost','botSeconds','recovered','profit','primaryGross','acquired']
const labels=['case','show','seed',...measures.flatMap(k=>['base_'+k,'test_'+k]),'botSeatsPrevented','fanSeatsDelta','admissionDelta']
const rows=[labels], summary=[['case','show','seeds','botSeatsPrevented','fanSeatsDelta','deniedFanOrders','fanTimeoutsDelta','fanChecks','admissionDelta','checkCostCents','minPrevented','maxPrevented','runsWithFewerBotSeats']]
for(const [name,query] of Object.entries(cases)){
  const results=[]
  for(let seed=1;seed<=20;seed++){
    const params=new URLSearchParams(query)
    params.set('seed',seed)
    params.set('show',6)
    const response=await app.fetch(new Request('https://wasabi.invalid/lab/run?'+params))
    assert.equal(response.status,200)
    const {base,test}=await response.json()
    assert.equal(base.season.length,6)
    assert.equal(test.season.length,6)
    if(name==='identical')assert.deepEqual(base.season,test.season)
    results.push([base.season,test.season])
  }
  for(let i=0;i<6;i++){
    const values=results.map(([baseline,experiment],j)=>{
      const a=baseline[i],b=experiment[i]
      if(name==='noBots')assert.equal(a.botSeats+b.botSeats,0)
      const diff=[a.botSeats-b.botSeats,b.fanSeats-a.fanSeats,b.fanDenied,b.fanTimeouts-a.fanTimeouts,b.fanChecks,b.attendance-a.attendance,b.checkCost]
      rows.push([name,i+1,j+1,...measures.flatMap(k=>[a[k],b[k]]),diff[0],diff[1],diff[5]])
      return diff
    })
    const changes=values.map(r=>r[0])
    summary.push([name,i+1,values.length,...values[0].map((_,k)=>(values.reduce((s,v)=>s+v[k],0)/values.length).toFixed(2)),Math.min(...changes),Math.max(...changes),changes.filter(n=>n>0).length])
  }
}
for(const [file,table] of Object.entries({'paired.csv':rows,'summary.csv':summary})){
  const path=new URL('./data/'+file,import.meta.url)
  const csv=table.map(row=>{
    assert.equal(row.length,table[0].length)
    if(row!==table[0])assert(row.slice(1).every(x=>x!=null&&Number.isFinite(Number(x))))
    return row.join(',')
  }).join('\n')+'\n'
  if(process.argv.includes('--write'))writeFileSync(path,csv)
  else assert(readFileSync(path,'utf8')===csv,file+' differs from archive')
  console.log(file,table.length-1,'rows',process.argv.includes('--write')?'saved':'verified')
}
