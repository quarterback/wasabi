import app from './worker/index.js'
import {performance} from 'node:perf_hooks'
const cases={draw:'batch=1&review=0&limit=0',limit:'review=0',review:'limit=0',equalPass:'limit=0&botPass=96',short:'short=1&review=0&limit=0',combined:'',noSharing:'reuse=0',singleTokenFamilies:'falsegroup=0'}
const seeds=Number(process.argv[2]||20)
if(!Number.isInteger(seeds)||seeds<1)throw Error('Expected a positive seed count')
const show=process.argv[3]==='6'?6:1
console.log('case,show,seeds,botSeatsPrevented,fanSeatsDelta,deniedFanOrders,fanTimeoutsDelta,fanChecks,admissionDelta,checkCostCents,meanRuntimeMs')
for(const [name,q] of Object.entries(cases)){
 const rows=[]
 const start=performance.now()
 for(let seed=1;seed<=seeds;seed++){
   const {base,test}=await (await app.fetch(new Request('http://example.test/lab/run?'+q+'&show='+show+'&seed='+seed))).json()
   const a=base.metrics,b=test.metrics
   rows.push([a.botSeats-b.botSeats,b.fanSeats-a.fanSeats,b.fanDenied,b.fanTimeouts-a.fanTimeouts,b.fanChecks,b.attendance-a.attendance,b.checkCost])
 }
 const duration=performance.now()-start
 console.log([name,show,seeds,...rows[0].map((_,i)=>(rows.reduce((s,r)=>s+r[i],0)/seeds).toFixed(2)),(duration/seeds).toFixed(1)].join(','))
}
