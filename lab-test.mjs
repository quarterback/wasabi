import assert from 'node:assert/strict'
import app from './worker/index.js'
import {createGate} from './worker/gate.js'
const get=path=>app.fetch(new Request('http://example.test'+path))
const run=async q=>(await get('/lab/run?'+q)).json()
const gate=createGate({review:true,limit:true})
const sample={account:1,instrument:7,device:2,browseSeconds:1,edits:0,size:4}
assert.equal(gate.observe(sample).action,'admit')
assert.equal(gate.observe({...sample,account:2}).action,'verify')
assert(gate.reserve(sample))
assert(!gate.reserve(sample))
gate.release(sample)
assert(gate.reserve(sample))
const page=await (await get('/lab')).text()
new Function(page.split('<script>')[1].split('</script>')[0])
const first=await run('')
assert.deepEqual(first,await run(''))
assert.deepEqual(first.base,(await run('short=1&batch=1')).base)
const off=await run('limit=0&review=0&show=2')
assert.deepEqual(off.base,off.test)
assert.equal(off.comparison.costPerPrevented,null)
assert.equal((await run('pressure=0')).test.metrics.botOrders,0)
assert.equal((await run('falsegroup=0&review=0')).test.metrics.fanDenied,0)

function check(result,price){
 const seats=new Map(),scans=new Set(),holders=new Map()
 for(const [,i,k,id] of result.initial)seats.set(i,id)
 for(const [t,id,a,i,n] of result.events){
   if(i<0)continue
   assert(i>=0&&i+n<=1200&&Math.floor(i/10)===Math.floor((i+n-1)/10))
   for(let x=i;x<i+n;x++){
     assert(!seats.has(x))
     if(a==='held'){
       assert(!holders.has(x));holders.set(x,id)
     }else{
       assert.equal(holders.get(x),id)
       if(a==='paid'||a==='expired')holders.delete(x)
       if(a==='paid')seats.set(x,id)
     }
   }
 }
 assert.equal(holders.size,0)
 const m=result.metrics
 assert.equal(seats.size*price,m.primaryGross)
 assert.equal(seats.size-result.initial.length,m.fanSeats+m.botSeats+m.manualSeats)
 for(const [t,i,k,id] of result.after){
   assert(seats.has(i))
   if(k===5){assert(!scans.has(i));assert.equal(seats.get(i),id);scans.add(i)}
   else seats.set(i,id)
 }
 assert.equal(scans.size,m.attendance)
 assert(m.fanPaid+m.fanDenied+m.fanTimeouts<=m.fanRequests)
 assert(m.botSeconds<=m.seatSeconds)
}
for(const q of ['','show=6&batch=1&short=1','show=3&pressure=12&demand=250','demand=50&pressure=0','join=2&block=11&checkout=24&short=1']){
 const r=await run(q)
 for(const side of [r.base,r.test])check(side,r.price)
 assert.equal(r.test.metrics.fanSeats-r.base.metrics.fanSeats,r.comparison.gained-r.comparison.lost)
}
const visitor=await run('join=2&block=11&checkout=24&short=1')
const actions=r=>r.events.filter(e=>e[1]===99001).map(e=>e[2])
assert(actions(visitor.base).includes('paid'))
assert(actions(visitor.test).includes('expired'))
assert(first.test.metrics.recovered>0&&first.base.metrics.retries>0)
const noFailures=await run('limit=0&botPass=100&fanPass=100')
assert.equal(noFailures.test.metrics.fanDenied,0)
assert.deepEqual(noFailures.test.decisions,first.test.decisions)
assert.deepEqual((await run('review=0&limit=0')).test,first.base)
console.log('Lab checks passed')
