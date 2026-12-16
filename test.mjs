import app from './worker/index.js'
import assert from 'node:assert/strict'
async function run(q){return (await app.fetch(new Request('https://test/run?'+q))).json()}
let first=await run('');assert.deepEqual(first,await run(''))
let stats={}
for(let mode=1;mode<=5;mode++){
 let gain=[],errors=0
 for(let seed=1;seed<=100;seed++){
 let {base,alt,price}=await run('seed='+seed+'&mode='+mode)
 if(mode===4)assert.deepEqual(base,alt)
 if(mode===3)assert(!alt.log.some(l=>l[2]===2))
 function check(r){
 let occupied=new Set,scan=new Set,fan=0,own=new Map
 for(let [t,i,k,id,v,a] of r.log){
 assert(i>=0&&i<1200)
 if(t<=30){assert(!occupied.has(i));occupied.add(i);if(k===1)fan++}
 if(t===34){assert(!scan.has(i));assert.equal(own.get(i),id);scan.add(i)}
 own.set(i,id)
 }
 assert.equal(occupied.size*price,r.gross);assert.equal(scan.size,r.scans)
 return fan
 }
 gain.push(check(alt)-check(base));errors+=alt.rejected.length
 }
 console.log(mode, gain.reduce((a,b)=>a+b)/100,Math.min(...gain),Math.max(...gain),errors/100)
}
for(let q of ['pressure=0&mode=3','demand=250&pressure=12&cap=1&direct=0','demand=50&event=2']){
 let a=await run(q);if(!a.pressure)assert.deepEqual(a.base,a.alt)
 if(a.cap)assert(!a.alt.log.some(x=>x[4]>a.price))
}
console.log('passed')
