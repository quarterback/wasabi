import app from './worker/index.js'
import assert from 'node:assert/strict'
async function run(q){return (await app.fetch(new Request('https://test/run?'+q))).json()}
const names=['','Batch draw','Batch + buyer limit','No automated buyers','Open sale','Buyer limit only','Named tickets','Refundable deposit','Identity draw','Claim budget']
const SEEDS=20

// The same query always returns the same season.
assert.deepEqual(await run(''),await run(''))

// Every seat is sold once in the opening sale, and only its last holder is scanned at the door.
function check(r,price){
 let occupied=new Set,scan=new Set,own=new Map
 for(let [t,i,k,id] of r.log){
  assert(i>=0&&i<1200)
  if(t<=30){assert(!occupied.has(i));occupied.add(i)}
  if(t===34){assert(!scan.has(i));assert.equal(own.get(i),id);scan.add(i)}
  own.set(i,id)
 }
 assert.equal(occupied.size*price,r.gross);assert.equal(scan.size,r.scans)
}

console.log('rule, then bot seats at 30s for show 1 and the last show, fan seats blocked at the last show, admitted at the last show')
for(let mode=1;mode<=9;mode++){
 let first=0,last=0,blocked=0,admitted=0
 for(let seed=1;seed<=SEEDS;seed++){
  let d=await run('seed='+seed+'&mode='+mode),rows=d.season.alt,end=rows[rows.length-1]
  check(d.base,d.price);check(d.alt,d.price)
  if(mode===4){assert.deepEqual(d.base,d.alt);assert.deepEqual(d.season.base,d.season.alt)}
  if(mode===3)assert(rows.every(r=>r.bots===0)&&!d.alt.log.some(l=>l[2]===2))
  first+=rows[0].bots/SEEDS;last+=end.bots/SEEDS;blocked+=end.blockedSeats/SEEDS;admitted+=end.admitted/SEEDS
 }
 console.log(names[mode].padEnd(22),Math.round(first),Math.round(last),Math.round(blocked),Math.round(admitted))
}

// Show 1 with one show in the season is the single sale from version 0.1.
let one=await run('shows=1&mode=5'),six=await run('show=1&mode=5')
assert.deepEqual(one.alt.log,six.alt.log)

// A cheap account lets brokers walk around the buyer limit. A costly one does not.
let cheap=(await run('mode=5&acct=8')).season.alt,costly=(await run('mode=5&acct=200')).season.alt
assert(cheap[5].linked<cheap[0].linked/4)
assert.equal(costly.reduce((a,r)=>a+r.bought,0),0)
assert(cheap[5].bots>costly[5].bots)

// With tactics switched off, brokers place the same orders at every show.
let fixed=(await run('mode=5&adapt=0')).season.alt
assert(fixed.every(r=>r.botOrders===fixed[0].botOrders&&r.bought===0))

// Brokers who cannot resell leave the market.
for(let mode of [6,9]){let rows=(await run('mode='+mode)).season.alt;assert(rows[5].botOrders<rows[0].botOrders/4)}

// Blocked fans are counted only when a rule turns a fan away.
assert.equal((await run('mode=5&falsegroup=0')).alt.blockedSeats,0)
assert((await run('mode=5&falsegroup=20')).alt.blockedSeats>0)
assert.equal((await run('mode=1')).alt.blockedSeats,0)

for(let q of ['pressure=0&mode=3','demand=250&pressure=12&cap=1&direct=0','demand=50&event=2']){
 let a=await run(q);if(!a.pressure)assert.deepEqual(a.base,a.alt)
 if(a.cap)assert(!a.alt.log.some(x=>x[4]>a.price))
}
console.log('passed')
