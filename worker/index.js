import { openWindow } from './opening.js'
import { labRun } from './lab.js'
import { labPage } from './lab-page.js'
// Ticket Window: a season of concert sales replayed under two sets of rules.
// The simulation is deterministic. The same query always returns the same result.
const N=1200,OPS=6,POOL=2400,STAFF=4,PRICES=[80,55,120]
function rng(s){return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)}

function read(q){
 const val=(key,d,min,max)=>q.has(key)?Math.min(max,Math.max(min,Math.floor(+q.get(key))||0)):d
 const c={seed:val('seed',471,1,999999),pressure:val('pressure',6,0,12),demand:val('demand',150,50,250),cut:val('cut',5,0,15),
  mode:val('mode',2,1,9),cap:q.get('cap')==='1',direct:q.get('direct')!=='0',event:val('event',0,0,2),
  linkrate:val('linkrate',84,0,100),falsegroup:val('falsegroup',9,0,30),
  shows:val('shows',6,1,8),adapt:q.get('adapt')!=='0',swing:val('swing',25,0,50),
  acct:val('acct',8,0,250),ident:val('ident',40,0,300),idfail:val('idfail',3,0,15),deposit:val('deposit',40,0,150)}
 c.show=val('show',c.shows,1,c.shows);c.price=PRICES[c.event]
 return c
}

// One show's crowd. Show 1 draws from the main stream in the same order as version 0.1,
// so the first sale of a season matches the single sale that version replayed.
function crowd(c,s,heat){
 const R=rng(s===1?c.seed:(c.seed+104729*(s-1))>>>0),X=rng((Math.imul(c.seed,40503)+7919*s)>>>0)
 const price=c.price,people=[],orders=[],target=N*c.demand/100*heat,taken=new Set
 let n=0
 function person(id,size,type,time,key){
  let p={id,size,type,time,key,rank:R(),start:Math.floor(R()*120),bid:Math.round(price*(.8+1.75*R())),exit:R(),offer:R(),arrival:R(),deadline:R()}
  orders.push(p);return p
 }
 while(n<target){
  let j=people.length,a=R(),size=Math.min(a<.29?1:a<.83?2:4,Math.ceil(target)-n)
  let p=person(j+1,size,1,R()<.085?0:1+Math.floor(30*R()**1.5),R()<c.falsegroup/100?'shared'+(j%12):'f'+j)
  do{p.pid=Math.floor(X()*POOL)}while(taken.has(p.pid))
  taken.add(p.pid);p.idroll=X()
  people.push(p);n+=size
 }
 const bots=c.pressure*30
 const manual=j=>{let p=person(3000+j,2,3,1+Math.floor(R()*23),R()<.75?'m'+j%6:'x'+j);p.op=j%6;p.n=Math.floor(j/6)}
 const bot=j=>{let p=person(6000+j,2,2,1+Math.floor(5*R()**2),R()<c.linkrate/100?'m'+j%6:'b'+j);p.op=j%6;p.n=Math.floor(j/6)}
 for(let j=0;j<12;j++)person(5000+j,4,3,0,'contract'+j).contract=true
 for(let j=0;j<48;j++)manual(j)
 for(let j=0;j<bots;j++)bot(j)
 // Spare orders for operators that grow past their first show volume.
 for(let j=48;j<96;j++)manual(j)
 for(let j=bots;j<bots*2;j++)bot(j)
 return {people,orders,n,heat}
}

function build(c){
 const H=rng((c.seed^0x2545F491)>>>0),T=rng((c.seed^0x5bd1e995)>>>0),crowds=[]
 for(let s=1;s<=c.shows;s++)crowds.push(crowd(c,s,s===1?1:1+c.swing/100*(2*H()-1)))
 // Standing carried in from past seasons. Entry tier is 0. Standing is recalculated between
 // seasons, so it stays fixed for the length of a run.
 const tier=new Int8Array(POOL)
 for(let i=0;i<POOL;i++){let r=T();tier[i]=r<.35?0:r<.65?1:r<.85?2:3}
 // Each fan ranks the shows they want. The top three get a claim. A fourth choice gets none.
 const wants=new Map
 crowds.forEach(cr=>cr.people.forEach(p=>{if(p.bid>=c.price){if(!wants.has(p.pid))wants.set(p.pid,[]);wants.get(p.pid).push(p)}}))
 for(const list of wants.values())list.sort((a,b)=>b.bid-a.bid).forEach((p,i)=>p.claim=i<3?i+1:4)
 return {crowds,tier}
}

function start(c,world){
 const U=rng((c.seed^0x1b873593)>>>0),ops=[]
 for(let o=0;o<OPS;o++)ops.push({effort:1,clean:0,verified:STAFF,claim:1,margin:.4*c.price,up:1.15+.2*U(),down:.5+.2*U()})
 for(const p of world.crowds[0].orders)if(p.op>=0&&p.n<(p.type===2?c.pressure*5:8)&&p.key[0]!=='m')ops[p.op].clean++
 return {ops,tier:world.tier.slice()}
}

function sale(c,rule,s,cr,st,experiment){
 const price=c.price,cut=c.cut,D=rule===7?c.deposit:0,{people,orders}=cr
 const batch=rule===1||rule===2||rule===8,single=rule===9,limit=rule===2||rule===5,named=rule===6||rule===9
 const first=s===1||!c.adapt,zero=()=>Array(OPS).fill(0)
 const opCash=zero(),opSeats=zero(),opBlocked=zero(),opEntered=zero(),opFilled=zero(),slot=zero(),idslot=zero()
 const effort=st.ops.map(o=>o.effort),key=new Map,out=new Set
 let botOrders=0,linked=0
 // Decide which broker orders are placed in this show and which account each one uses.
 const active=orders.filter(p=>p.type===1||p.contract||p.n<Math.round((p.type===2?(rule===3?0:c.pressure*5):8)*effort[p.op]))
 for(const type of [2,3])for(const p of active)if(p.type===type&&!p.contract){
  const o=p.op
  let k=first?p.key:slot[o]++<st.ops[o].clean?'c'+o+'_'+slot[o]:'m'+o
  if(rule===8){if(idslot[o]++<st.ops[o].verified)k='v'+p.id;else out.add(p)}
  key.set(p,k)
  if(type===2){botOrders++;if(k[0]==='m')linked++}
 }
 let log=[],owned=new Set(),groups=new Map(),stock=new Uint8Array(N),fans=[],rejected=[]
 let cash=0,fees=0,gross=0,scans=0,blocked=0,blockedSeats=0,unfilled=0,asked=0,filled=0,entry=0
 const holder=new Int8Array(N).fill(-3),origin=new Int8Array(N).fill(-3),ownerId=new Int32Array(N),scanned=new Uint8Array(N)
 const tick=p=>single?(p.contract?0:30):batch?(p.time?Math.ceil(p.time/10)*10:0):p.time
 const tierOf=p=>p.type===1?st.tier[p.pid]:0,claimOf=p=>p.type===1?p.claim||4:st.ops[p.op].claim
 active.sort((a,b)=>tick(a)-tick(b)||(single?(a.contract||b.contract?a.rank-b.rank:tierOf(b)-tierOf(a)||claimOf(a)-claimOf(b)||a.rank-b.rank):batch?a.rank-b.rank:a.time===0?a.rank-b.rank:a.type===2&&b.type!==2?-1:b.type===2&&a.type!==2?1:a.rank-b.rank))
 function record(t,i,k,id,v,action){log.push([t,i,k,id,v,action]);stock[i]=k;ownerId[i]=id}
 const deny=p=>{rejected.push(p.id);blockedSeats+=p.size}
 for(const p of active){
  if(experiment&&p.time!==0)continue
  if(p.type===1&&p.bid<price)continue
  let t=tick(p),k=p.type===1||p.contract?p.key:key.get(p),used=groups.get(k)||0
  if(p.type===1){
   if((rule===6||rule===8)&&p.idroll<c.idfail/100){deny(p);continue}
   if(D&&p.bid<price+D/2){deny(p);continue}
  }else if(out.has(p)){blocked+=p.size;opBlocked[p.op]++;continue}
  if(limit&&used+p.size>4){if(p.type===1)deny(p);else{blocked+=p.size;if(!p.contract)opBlocked[p.op]++};continue}
  asked++
  if(p.type!==1&&!p.contract)opEntered[p.op]++
  let at=-1
  for(let j=0;j<120&&at<0;j++){
   let b=((p.start+j)%120)*10
   for(let a=b;a<=b+10-p.size;a++){
    let ok=true
    for(let x=a;x<a+p.size;x++)if(stock[x]){ok=false;break}
    if(ok){at=a;break}
   }
  }
  if(at<0){if(p.type===1)unfilled++;continue}
  filled++
  groups.set(k,used+p.size)
  owned.add(p.id);gross+=p.size*price
  if(p.type!==1){cash-=p.size*price;if(!p.contract){opCash[p.op]-=p.size*(price+D);opSeats[p.op]+=p.size;opFilled[p.op]++}}
  else{fans.push([p,at]);if(st.tier[p.pid]===0)entry+=p.size}
  for(let a=at;a<at+p.size;a++){
   record(t,a,p.type,p.id,price,p.time===0&&!single?(p.type===1?0:1):2)
   holder[a]=origin[a]=p.type===1?-1:p.contract?-2:p.op
  }
 }
 if(experiment){
   const run=experiment.result=openWindow({orders:active.filter(p=>p.time>0),state:st,config:c,
     show:s,random:rng,options:experiment.options,policy:experiment.policy,stock})
   for(const p of run.denied){
     if(p.type===1)deny(p)
     else {blocked+=p.size;opBlocked[p.op]++}
   }
   for(const {p,at} of run.paid){
     owned.add(p.id)
     gross+=p.size*price
     if(p.type===1)fans.push([p,at])
     else {cash-=p.size*price;opCash[p.op]-=p.size*price;opSeats[p.op]+=p.size}
     for(let i=at;i<at+p.size;i++){
       record(30,i,p.type,p.id,price,2)
       holder[i]=origin[i]=p.type===1?-1:p.op
     }
   }
 }
 let left=people.filter(p=>!owned.has(p.id)&&p.bid>=price&&!(rule===6&&p.idroll<c.idfail/100)).sort((a,b)=>single?st.tier[b.pid]-st.tier[a.pid]||a.rank-b.rank:a.rank-b.rank)
 let last=new Map(),list=[]
 for(const [p,i] of fans){
  if(p.exit<.11){
   const o=p.id%6
   if(c.direct&&p.offer<.65&&!named&&effort[o]>0){
    for(let j=i;j<i+p.size;j++){record(31,j,3,4000+o,Math.round(.9*price),3);holder[j]=o}
    cash-=p.size*Math.round(.9*price);opCash[o]-=p.size*Math.round(.9*price)
   }else{
    for(let j=i;j<i+p.size;j++)record(31,j,4,p.id,price,4)
   }
  }else last.set(i,p)
 }
 // Where tickets carry a name, brokers cannot resell. Their seats go back to the venue at face value.
 const refund=new Map
 if(named)for(let i=0;i<N;i++)if((stock[i]===2||stock[i]===3)&&holder[i]>=0){refund.set(i,holder[i]);record(31,i,4,ownerId[i],price,4)}
 for(let i=0;i<N;i++)if([2,3,4].includes(stock[i]))list.push(i)
 let asks=[price,Math.round(price*1.9),Math.round(price*1.2)]
 for(let t=32;t<=33;t++){
  let ask=c.cap?price:asks[t-31],taken=new Set()
  for(const p of left){
   if(t===33&&p.deadline<.73)continue
   let at=-1
   for(let j=0;j<list.length;j++){
    let i=list[j],k=stock[i]
    if(![2,3,4].includes(k)||i%10+p.size>10||(k!==4&&p.bid<ask))continue
    let ok=true
    for(let x=i+1;x<i+p.size;x++)if(stock[x]!==k){ok=false;break}
    if(ok){at=i;break}
   }
   if(at<0)continue
   taken.add(p.id);last.set(at,p)
   for(let x=at;x<at+p.size;x++){
    let k=stock[x],v=k===4?price:ask
    if(k!==4){cash+=v*(1-cut/100);fees+=v*cut/100;if(holder[x]>=0)opCash[holder[x]]+=v*(1-cut/100)}
    else if(refund.has(x)){
     const back=single?price:price*(1-cut/100)
     cash+=back;opCash[refund.get(x)]+=back;if(!single)fees+=price*cut/100
     refund.delete(x)
    }
    record(t,x,1,p.id,v,k===4?5:6)
   }
  }
  left=left.filter(p=>!taken.has(p.id))
 }
 for(const [i,p] of last){
  if(p.arrival>.04)for(let x=i;x<i+p.size;x++){record(34,x,5,p.id,0,7);scans++;scanned[x]=1}
 }
 // A deposit comes back when the seat is scanned. An empty seat forfeits it.
 let forfeitBroker=0,forfeitFan=0
 if(D)for(let i=0;i<N;i++){
  if(origin[i]===-1&&!scanned[i])forfeitFan+=D
  if(origin[i]>=0){if(scanned[i])opCash[origin[i]]+=D;else forfeitBroker+=D}
 }
 cash-=forfeitBroker
 return {log,scans,cash:Math.round(cash),fees:Math.round(fees),gross,rejected,blocked,unfilled,attempts:active.length,waiting:left.reduce((a,p)=>a+p.size,0),
  blockedSeats,entry,botOrders,linked,bought:0,spend:0,forfeitBroker,forfeitFan,operators:effort.filter(e=>e>0).length,
  opCash,opSeats,opBlocked,opEntered,opFilled,fill:asked?filled/asked:0}
}

// After each show every operator looks at what the show paid and changes course.
function adapt(c,rule,st,r){
 for(let o=0;o<OPS;o++){
  const op=st.ops[o],seats=r.opSeats[o],profit=r.opCash[o],stuck=r.opBlocked[o]
  if(!op.effort)continue
  // What a seat earned, capped at the most a resold seat can clear.
  if(seats)op.margin=Math.min(profit/seats,.8*c.price)
  const m=op.margin
  let bought=0,cost=0
  // A new account pays when its two seats earn more than the account costs.
  if((rule===2||rule===5)&&stuck&&m>0&&c.acct<2*m){bought=stuck;cost=c.acct;op.clean+=bought}
  // A verified identity buys one entry in the draw, so its value is the chance of winning times the margin.
  if(rule===8&&stuck&&m>0){
   const win=r.opEntered[o]?r.opFilled[o]/r.opEntered[o]:r.fill
   if(c.ident<win*2*m){bought=stuck;cost=c.ident;op.verified+=bought}
  }
  if(rule===9)op.claim=Math.min(4,op.claim+1)
  if(profit>0)op.effort=Math.min(2,op.effort*op.up)
  else if(profit<0||(!seats&&!bought))op.effort*=op.down
  if(op.effort<.15)op.effort=0
  r.bought+=bought;r.spend+=bought*cost
 }
}

function counts(log,t){
 let s=new Uint8Array(N),c=[N,0,0,0,0,0]
 for(const [at,i,k] of log)if(at<=t){c[s[i]]--;c[k]++;s[i]=k}
 return c
}

function season(c,rule,world){
 const st=start(c,world),rows=[]
 let picked
 for(let s=1;s<=c.shows;s++){
  const r=sale(c,rule,s,world.crowds[s-1],st)
  if(c.adapt)adapt(c,rule,st,r)
  const a=counts(r.log,30),b=counts(r.log,34)
  rows.push({show:s,demand:Math.round(c.demand*world.crowds[s-1].heat),fans:a[1],bots:a[2],other:a[3],blockedSeats:r.blockedSeats,blockedOrders:r.rejected.length,
   entry:r.entry,admitted:r.scans,unsold:b[2]+b[3],profit:r.cash-r.spend,botOrders:r.botOrders,linked:r.linked,bought:r.bought,spend:r.spend,operators:r.operators,
   forfeitBroker:r.forfeitBroker,forfeitFan:r.forfeitFan})
  if(s===c.show)picked=r
 }
 for(const k of ['opCash','opSeats','opBlocked','opEntered','opFilled','fill'])delete picked[k]
 return {picked,rows}
}

function simulate(q){
 const c=read(q),world=build(c),base=season(c,0,world),alt=season(c,c.mode,world)
 return {base:base.picked,alt:alt.picked,season:{base:base.rows,alt:alt.rows},price:c.price,seed:c.seed,n:world.crowds[c.show-1].n,
  pressure:c.pressure,mode:c.mode,demand:c.demand,cut:c.cut,direct:c.direct,cap:c.cap,event:c.event,show:c.show,shows:c.shows,adapt:c.adapt}
}

export default {async fetch(req){
 const u=new URL(req.url)
 if(u.pathname==='/lab'||u.pathname==='/lab/')return new Response(labPage,{headers:{'Content-Type':'text/html;charset=utf-8'}})
 if(u.pathname==='/lab/run')return Response.json(labRun(u.searchParams,{read,build,start,sale,adapt}),{headers:{'Cache-Control':'no-store'}})
 if(u.pathname==='/run')return Response.json(simulate(u.searchParams),{headers:{'Cache-Control':'no-store'}})
 return new Response(page,{headers:{'Content-Type':'text/html;charset=utf-8'}})
}}
const page=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ticket Window · Concert market simulator</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#101215;color:#f3f5f4;font:16px/1.45 Arial,sans-serif;--lime:#d6fb65;--muted:#afb6bf;--line:#34383e;--green:#76dec3;--red:#ff8665;--lav:#b4a1ff}button,select,input{font:inherit;cursor:pointer;accent-color:var(--lime)}button,select{color:inherit;background:transparent;border:1px solid #464b53;border-radius:7px;padding:9px 13px;font-size:14px}button:hover,select:hover{background:#30343a}button:focus-visible,input:focus-visible,select:focus-visible,canvas:focus-visible{outline:2px solid var(--lime)}select{appearance:none;background:#202329 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='10'%3E%3Cpath d='M2 2l5 5 5-5' fill='none' stroke='white' stroke-width='1.6'/%3E%3C/svg%3E") no-repeat right 12px center;padding-right:34px}header{border-bottom:1px solid var(--line)}header>div,main{width:94%;max-width:1430px;margin:auto}.row,header>div,.heading,.legend,.brand{display:flex;align-items:center;gap:12px}.row,header>div,.heading{justify-content:space-between}header>div{height:70px}.brand{font-weight:700;letter-spacing:-.8px;font-size:22px}.brand svg{color:var(--lime)}.plain{border:none;color:#c8cdd2}.heading{margin:32px 0 26px;align-items:end}h1,h2,h3,p{margin:0}h1{font-size:clamp(34px,3.6vw,58px);line-height:1.1;letter-spacing:-.05em}p{color:var(--muted);margin-top:8px}h2{font-size:20px;letter-spacing:-.5px}h3{font-size:17px}small,.tag,.mono,output{font:13px/1.4 'SFMono-Regular',Consolas,monospace}.tag{font-size:12px;letter-spacing:1px;text-transform:uppercase;color:var(--muted)}.event{display:flex;flex-direction:column;gap:6px;min-width:225px}.board{display:grid;grid-template-columns:255px minmax(0,1fr);border:1px solid var(--line);border-radius:14px;overflow:hidden;background:#181b20}aside{border-right:1px solid var(--line);padding:22px;background:#1d2026}aside select,aside input[type=range]{width:100%;margin:7px 0 0}aside label{display:block;font-size:14px;color:#ebedef;margin-top:14px}aside p,.hint{font-size:14px;line-height:1.45;color:var(--muted)}aside .row{gap:3px}output{color:var(--lime);font-size:14px}input[type=checkbox]{width:16px;height:16px;margin:0 9px 0 0;vertical-align:-3px}hr{border:0;border-top:1px solid var(--line);margin:15px 0}.reset{padding:3px;color:var(--muted);border:0;text-decoration:underline;text-underline-offset:4px}.pair{display:grid;grid-template-columns:1fr 1fr}.chart{padding:22px 5% 16px;min-width:0}.chart+.chart{border-left:1px solid var(--line)}.big{font-size:clamp(32px,3.2vw,54px);font-weight:600;letter-spacing:-.05em;font-variant-numeric:tabular-nums;line-height:1.2}.metric{display:flex;align-items:baseline;gap:9px;margin:8px 0 0}.metric span{font-size:14px;color:#bbbfc6}canvas{width:100%;display:block;cursor:crosshair;aspect-ratio:1.57;touch-action:manipulation}.stats{display:flex;justify-content:space-between;gap:5px}.stats b{display:block;font-size:22px;font-weight:500;letter-spacing:-.6px}.stats span{font-size:13px;color:#b8bdc5}.stats>div:nth-child(2) b{color:var(--red)}.stats>div:first-child b{color:var(--green)}.legend{border-top:1px solid var(--line);flex-wrap:wrap;justify-content:center;gap:10px 19px;padding:14px;font-size:13px;color:#d2d5dc}.legend i{display:inline-block;width:9px;height:9px;margin-right:6px;border-radius:50%}.transport{padding:17px 2.5% 22px;border-top:1px solid var(--line)}.play{background:var(--lime);color:#111;border:none;font-weight:bold;min-width:105px}.play:hover{background:#e4ff94}.transport input{width:100%;margin:14px 0 2px}.transport .steps{display:flex;justify-content:space-between}.steps button{font-size:13px;padding:4px 0;color:#b9c0ca;border:none}.steps button.active{color:var(--lime)}#clock{color:var(--lime)}.ribbon{padding:17px 2.5%;background:#242a23;border-top:1px solid #37412e;color:#e0e8d8}.ribbon strong{color:var(--lime)}.below{display:grid;grid-template-columns:1fr 1fr;gap:32px;margin:36px 0}.below article{min-width:0}table{border-collapse:collapse;width:100%;margin-top:16px;font-size:14px}th,td{border-bottom:1px solid var(--line);padding:10px 0;text-align:right;font-variant-numeric:tabular-nums}th{color:var(--muted);font-weight:400}th:first-child,td:first-child{text-align:left}.log{margin-top:15px;border-top:1px solid var(--line)}.log div{padding:9px 0;border-bottom:1px solid var(--line);font-size:14px}.log b{color:var(--lime)}input[type=number]{width:78px;background:#14171c;border:1px solid #484c51;color:white;padding:6px;border-radius:5px}footer{padding:20px 0 40px;border-top:1px solid var(--line);color:var(--muted);font-size:14px}dialog{background:#202329;color:white;border:1px solid #4b5157;padding:27px;border-radius:12px;max-width:min(590px,92%)}dialog::backdrop{background:#000a}dialog p{margin:15px 0;color:#d0d4db}.mini{display:none}#status{color:var(--red)}.chart h2{margin-top:3px}#settings{display:block}#new{font-size:13px;padding:6px 9px}button,select{touch-action:manipulation}
@media(max-width:1000px){.board{grid-template-columns:1fr}aside{border:0;border-bottom:1px solid var(--line);padding:15px 20px}#settings{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px 22px}aside label{margin-top:8px}aside hr{display:none}.mini{display:inline}aside p{margin:5px 0}#settings.closed{display:none}.heading{align-items:start}.chart{padding-top:15px}}
@media(max-width:700px){.brand{font-size:18px;gap:7px}header button{font-size:13px;padding:7px}header>div{height:56px}.heading{flex-direction:column;gap:15px;margin:22px 0 14px}.event{width:100%}.event .tag{display:none}main,header>div{width:93%}#settings{grid-template-columns:1fr 1fr;gap:4px 14px}#settings>div:first-child{grid-column:span 2}.pair,.below{grid-template-columns:1fr}.chart+.chart{border-left:none;border-top:1px solid var(--line)}.chart{position:relative;padding:14px}.chart h2{font-size:18px}.metric{position:absolute;right:14px;top:8px;flex-direction:column;gap:0;align-items:end}.metric span{font-size:12px}canvas{max-height:240px;object-fit:contain;margin-top:8px}.stats b{font-size:18px}.stats span{font-size:12px}.legend{gap:5px 12px;font-size:12px}.steps button{font-size:12px}.transport{padding:14px;position:sticky;bottom:0;background:#181b20;z-index:1}.board{overflow:clip}.transport .row{gap:6px}.play{min-width:88px}.ribbon{padding:14px}.below{margin:25px 0}#new{padding:5px}.plain{padding:3px}.row{gap:6px}#clock{font-size:12px}.transport input{margin-top:10px}}
[hidden]{display:none!important}.shows{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:14px 2.5%;border-bottom:1px solid var(--line)}.shows span{font-size:14px;color:var(--muted);margin-right:8px}.shows button{font-size:13px;padding:6px 11px}.shows button.active{background:var(--lime);color:#111;border-color:var(--lime);font-weight:bold}.stats>div:nth-child(4) b{color:var(--lav)}.season{margin:36px 0 0}.scroll{overflow-x:auto}.season table{min-width:640px}.season td button{font-size:13px;padding:3px 9px}.season tr.on td{color:var(--lime)}.event .hint{font-size:14px}
@media(max-width:700px){.shows{padding:10px 14px}.stats{flex-wrap:wrap}.season{margin-top:25px}}
</style></head><body>
<header><div><div class="brand"><svg width="32" height="28" viewBox="0 0 32 28" fill="none"><path d="M2 4h28v6a4 4 0 0 0 0 8v6H2v-6a4 4 0 0 0 0-8Z" fill="currentColor"/><path d="M21 4v20" stroke="#101215" stroke-width="2" stroke-dasharray="3 2"/></svg>Ticket Window</div><div class="row"><a href="/lab" style="color:var(--lime);font-size:14px">Sale lab</a><button class="plain" id="method">How it works</button><button id="export">Save CSV</button></div></div></header>
<main><div class="heading"><div><h1>Who gets the tickets?</h1><p>Replay a season of concert sales under two sets of rules. Brokers change tactics after every show.</p></div>
<label class="event"><span class="hint">Event</span><select id="event"><option value="0">Friday concert · $80</option><option value="1">Comedy night · $55</option><option value="2">Tour finale · $120</option></select></label></div>
<div id="status" role="alert"></div><div class="board"><aside><div class="row"><h2>Sale rules</h2><button id="toggle" class="mini">Edit</button><button class="reset" id="reset">Reset</button></div>
<div id="settings" class="closed">
<div><label for="mode">Compare open sale with</label><select id="mode"><option value="2">Batch + buyer limit</option><option value="5">Buyer limit only</option><option value="1">Batch draw only</option><option value="8">Identity draw</option><option value="6">Named tickets</option><option value="7">Refundable deposit</option><option value="9">Claim budget</option><option value="3">No automated buyers</option><option value="4">Open sale</option></select><p id="explain"></p></div>
<div><label for="pressure" class="row">Bot activity at show 1 <output id="pv"></output></label><input id="pressure" type="range" min="0" max="12" value="6"></div>
<div><label for="demand" class="row">Fan demand <output id="dv"></output></label><input id="demand" type="range" min="50" max="250" step="10" value="150"></div>
<div><label for="swing" class="row">Demand swing by show <output id="sv"></output></label><input id="swing" type="range" min="0" max="50" step="5" value="25"></div>
<div data-for="2 5"><label class="row" for="acct">Cost of a new account <output id="av"></output></label><input type="range" id="acct" min="0" max="250" step="2" value="8"></div>
<div data-for="2 5"><label class="row" for="falsegroup">Fans misgrouped <output id="fv"></output></label><input type="range" id="falsegroup" min="0" max="30" value="9"></div>
<div data-for="8"><label class="row" for="ident">Cost of a verified identity <output id="iv"></output></label><input type="range" id="ident" min="0" max="300" step="5" value="40"></div>
<div data-for="6 8"><label class="row" for="idfail">Fans who fail the ID check <output id="xv"></output></label><input type="range" id="idfail" min="0" max="15" value="3"></div>
<div data-for="7"><label class="row" for="deposit">Deposit per seat <output id="ov"></output></label><input type="range" id="deposit" min="0" max="150" step="5" value="40"></div>
<hr><div><label><input id="adapt" type="checkbox" checked>Brokers change tactics</label><label><input id="direct" type="checkbox" checked>Instant broker offers</label><label><input id="cap" type="checkbox">Cap resale at face value</label></div>
<div><label for="cut" class="row">Resale fee <output id="cv"></output></label><input id="cut" type="range" min="0" max="15" value="5"></div>
<div><hr><div class="row"><span class="mono" id="seed"></span><button id="new">New crowd</button></div></div>
</div></aside>
<section style="min-width:0"><div class="shows" id="shows"></div><div class="pair" id="charts"></div>
<div class="legend" id="legend"></div>
<div class="transport"><div class="row"><button class="play" id="play">▶ Replay</button><span id="clock" class="mono"></span><select id="speed" aria-label="Replay speed"><option>1×</option><option>2×</option><option>4×</option></select></div>
<input type="range" min="0" max="34" value="30" id="time" aria-label="Sale timeline"><div class="steps" id="steps"></div></div>
<div class="ribbon" id="change" aria-live="polite"></div></section></div>
<article class="season"><h2>Season</h2><p class="hint">One row per show. Paired numbers give the open sale first and the test rule second.</p><div class="scroll"><table><thead><tr><th>Show</th><th>Fan demand</th><th>Bot seats at 30s</th><th>Bot orders linked</th><th>Fan seats blocked</th><th>Admitted</th><th>Broker profit</th></tr></thead><tbody id="seasonrows"></tbody></table></div></article>
<div class="below"><article><h2>Sale results</h2><p class="hint" id="resulthint"></p><table><thead><tr><th>Measure</th><th>Open</th><th>Test</th></tr></thead><tbody id="summary"></tbody></table></article>
<article><div class="row"><h2>Seat history</h2><label>Seat <input id="seat" type="number" value="1" min="1" max="1200"></label></div><p class="hint">Select a seat on either map or enter a number from 1 to 1,200. Both histories cover the selected show.</p><div id="history"></div></article></div>
<footer class="row"><span>Synthetic market · 1,200 seats · USD</span><button id="link">Copy replay link</button></footer></main>
<dialog id="info"><div class="row"><h2>Inside the simulation</h2><button id="close">Close</button></div>
<p>Each dot is one seat. Both runs use the same crowds, budgets and starting inventory for every show in the season. Broker share is the percentage of all seats held by automated or other commercial buyers. All people, prices and outcomes are fictional. Use New crowd to test another sample.</p>
<p>Parties of one to four want adjacent seats. Fan demand is the number of people interested relative to capacity, and it moves up or down from show to show. Some fans cannot afford face value. A presale includes member orders and 48 contracted seats, which sit outside every rule. Six broker operators each place manual orders and bot orders. Bot activity sets how many two seat bot requests arrive in the first five seconds of show 1.</p>
<p>After each show every operator counts what the show paid. An operator that made money places more orders at the next show. One that lost money places fewer, and one that keeps losing leaves the market. Operators also buy their way around a rule when the purchase pays for itself. Turn off Brokers change tactics to hold them at their show 1 behavior.</p>
<p>The open sale fills orders in arrival order and gives bot orders priority within a second. Batch draws shuffle all requests received within ten seconds. The buyer limit allows four seats per account. At show 1 the venue can link 84% of bot orders and 75% of manual broker orders to six shared accounts, and it wrongly groups a share of fans into 12 shared accounts. A broker can then buy clean accounts, one per blocked order, when two seats earn more than an account costs. The share of bot orders the venue can still link is a result you read in the season table.</p>
<p>Named tickets tie each seat to its buyer. Brokers cannot resell, so their seats go back to the venue at face value, and fans who leave return theirs the same way. A refundable deposit is added to each seat and comes back when the ticket is scanned, so an empty seat costs its buyer the deposit. The identity draw gives each verified identity one entry per show. Each operator starts with four real identities and buys more only when the chance of winning covers the price. Named tickets and the identity draw turn away fans who fail the ID check, and the deposit turns away fans who cannot cover half of it beyond their budget.</p>
<p>The claim budget gives each fan three priority claims a season. Seats go by attendance standing first, by claim strength second and by lot third. Arrival time plays no part. Fans start the season with standing from past attendance, gain a tier when they attend and lose one when they hold a seat and stay home. Broker identities never attend, so they stay in the entry tier with new fans. Tickets cannot be resold at a markup. A holder who cannot go releases the seat, and waiting fans draw it by standing.</p>
<p>Fan seats blocked counts seats that real fans asked for and the rule itself refused: a limit denial, a failed ID check or a deposit they could not post. It leaves out fans who lost only because the room was full.</p>
<p>The clock advances by second for the first 30 seconds of the selected show and by milestone after that. After opening, some fans cancel. They can list at cost or accept an instant offer for 90% of face value. Brokers ask 190% of face value, then 120% near doors. The cap lowers both asks to face value. The fee comes out of broker proceeds. At doors, remaining broker and returned seats are unused, and about 4% of ticket holding parties miss the show. Broker profit subtracts purchases, fees, forfeited deposits and the cost of new accounts or identities from resale proceeds.</p></dialog>
<script>
const $=id=>document.getElementById(id),colors=['#444952','#76dec3','#ff8665','#b4a1ff','#ffcd67','#76dec3'],names=['Available','Fan','Automated broker','Other broker','Returned','Scanned'],rules=['Open sale','Batch draw','Batch + buyer limit','No automated buyers','Open sale','Buyer limit only','Named tickets','Refundable deposit','Identity draw','Claim budget'],desc=['','Draw orders every ten seconds. Each request gets one chance.','Draw every ten seconds. Limit each account to four seats. Brokers can buy new accounts.','Remove bot orders. Keep manual brokers and contracted seats.','Use the same rules on both sides to check the baseline.','Keep the queue in arrival order. Limit each account to four seats. Brokers can buy new accounts.','Tie each ticket to the buyer by name. Unwanted seats go back to the venue at face value.','Add a deposit to each seat. The buyer gets it back when the ticket is scanned.','Draw every ten seconds. Each verified identity gets one entry per show.','Give each fan three priority claims a season. Fill seats by attendance standing, then claim, then lot.']
let data,seed=471,selected=1,timer,version=0,now=30,showNo=0
const num=x=>x.toLocaleString('en-US'),money=x=>(x<0?'−':'')+'$'+num(Math.abs(x)),fmt=t=>t===0?'Member presale':t<=30?'Opening · 00:'+String(t).padStart(2,'0'):['7 days left','48 hours left','2 hours left','Doors closed'][t-31]
const geom=Array.from({length:1200},(_,i)=>{
 let row=Math.floor(i/50),col=i%50,x=(col-24.5+1.45*(Math.floor(col/10)-2))/27.4
 return [300+x*(223+row*2.6),81+row*10.7+(row>=8?14:0)+(row>=16?14:0)-x*x*(45+row*.5)]
})
$('charts').innerHTML=[0,1].map(i=>'<article class="chart"><h2 id="name'+i+'"></h2><div class="metric"><b class="big" id="pct'+i+'">…</b><span id="label'+i+'">broker share</span></div><canvas width="1200" height="764" tabindex="0" role="img" aria-label="Seat map. Use arrow keys to inspect a seat." id="map'+i+'"></canvas><div class="stats" id="stat'+i+'"></div></article>').join('')
const steps=[0,10,20,30,31,32,33,34]
$('steps').innerHTML=steps.map((t,j)=>'<button data-t="'+t+'">'+['Presale','10s','20s','30s','7d','48h','2h','Doors'][j]+'</button>').join('')
$('steps').onclick=e=>{if(e.target.dataset.t){stop();show(+e.target.dataset.t)}}
function pickShow(e){let s=e.target.dataset.s;if(s){showNo=+s;now=30;refresh()}}
$('shows').onclick=pickShow;$('seasonrows').onclick=pickShow
function seats(run,t){
 let s=new Uint8Array(1200), counts=[1200,0,0,0,0,0]
 for(const [at,i,k] of run.log)if(at<=t){counts[s[i]]--;counts[k]++;s[i]=k}
 return {s,c:counts,b:counts[2]+counts[3]}
}
function draw(id,state){
 const cv=$('map'+id),g=cv.getContext('2d')
 g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,600,382)
 g.fillStyle='#30353b';g.beginPath();g.roundRect(206,12,188,35,6);g.fill()
 g.fillStyle='#d4d9df';g.font='bold 16px monospace';g.textAlign='center';g.fillText('S T A G E',300,35)
 for(let i=0;i<1200;i++){
 let [x,y]=geom[i];g.fillStyle=now===34&&state.s[i]===1?"#727780":colors[state.s[i]];g.beginPath();g.arc(x,y,3.36,0,7);g.fill()
 if(selected===i+1){g.strokeStyle='white';g.lineWidth=2.3;g.beginPath();g.arc(x,y,6,0,7);g.stroke()}
 }
}
function show(t){
 if(!data)return
 now=t;$('time').value=t;$('clock').textContent='Show '+data.show+' · '+fmt(t)
 document.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('active',+b.dataset.t===t))
 const end=t===34,runs=[data.base,data.alt],states=runs.map(r=>seats(r,t))
 states.forEach((s,i)=>{
  $('name'+i).textContent=rules[i?data.mode:0]
  $('pct'+i).textContent=((end?s.c[5]:s.b)/12).toFixed(1)+'%'
  $('label'+i).textContent=end?'attendance':'broker share'
  const counts=end?[s.c[5],s.b,1200-s.c[5]-s.b,runs[i].blockedSeats]:[s.c[1],s.c[2],s.c[3],runs[i].blockedSeats,s.c[0]+s.c[4]]
  $('stat'+i).innerHTML=counts.map((n,j)=>'<div><b>'+num(n)+'</b><span>'+(end?['Admitted','Broker unsold','Other empty','Fans blocked']:['Fans','Bots','Other brokers','Fans blocked','Available'])[j]+'</span></div>').join('')
  draw(i,s)
 })
 $('legend').innerHTML=names.map((n,k)=>k===5&&!end?'':k===1&&end?'<span><i style="background:#727780"></i>No show</span>':'<span><i style="background:'+colors[k]+'"></i>'+n+'</span>').join('')
 let diff=states[1].b-states[0].b,fan=states[1].c[end?5:1]-states[0].c[end?5:1],lost=data.alt.blockedSeats
 $('change').innerHTML='Show '+data.show+' · '+(end?'At doors':t===0?'At presale':t<=30?'After '+t+' seconds':fmt(t))+' · <strong>'+num(Math.abs(fan))+(fan<0?' fewer':fan>0?' more':' change in')+(end?' admissions':' fan-held seats')+'</strong> under the test rule. '+(diff?'Brokers hold '+num(Math.abs(diff))+(diff<0?' fewer':' more')+' seats.':'Broker holdings are equal.')+(lost?' The rule itself turned away '+num(lost)+' fan seats.':'')+(t>0&&t<30&&[1,2,8].includes(data.mode)&&t%10!==0?' The next draw is at '+(Math.ceil(t/10)*10)+'s.':'')+(t<30&&data.mode===9?' Seats are assigned when the window closes at 30s.':'')
}
function details(){
 $('history').innerHTML=[data.base,data.alt].map((r,j)=>{
 let logs=r.log.filter(x=>x[1]===selected-1)
 return '<div class="log"><div><b>'+rules[j?data.mode:0]+' · Seat '+selected+'</b></div>'+ (logs.map(([t,i,k,id,v,a])=>'<div>'+fmt(t)+' · '+['Member purchase','Wholesale allocation','Public purchase','Instant sale','Listed for return','Bought at face value','Broker resale','Scanned'][a]+'<br><span class="hint">'+names[k===5?1:k]+' #'+id+(v?' · '+money(v):'')+'</span></div>').join('')||'<div>Never sold</div>')+'</div>'
 }).join('')
}
function pick(n){selected=Math.max(1,Math.min(1200,n|0));$('seat').value=selected;show(now);details()}
$('seat').onchange=e=>pick(+e.target.value)
for(let i=0;i<2;i++){
 let c=$('map'+i)
 c.onclick=e=>{let z=c.getBoundingClientRect(),scale=Math.min(z.width/600,z.height/382),x=(e.clientX-z.left-z.width/2)/scale+300,y=(e.clientY-z.top-z.height/2)/scale+191,best=Infinity,id=0
 geom.forEach(([a,b],j)=>{let d=(x-a)**2+(y-b)**2;if(d<best){best=d;id=j}})
 pick(id+1);$('history').parentElement.scrollIntoView({block:'nearest'})}
 c.onkeydown=e=>{let step={ArrowRight:1,ArrowLeft:-1,ArrowDown:50,ArrowUp:-50}[e.key];if(step){e.preventDefault();pick(selected+step)}}
}
const share=r=>r.botOrders?Math.round(100*r.linked/r.botOrders)+'%':'No bots'
function summary(r){
 let a=seats(r,30),b=seats(r,34)
 return {'Fans at 30s':a.c[1],'Automated seats at 30s':a.c[2],'Other broker seats at 30s':a.c[3],'Fan seats blocked by the rule':r.blockedSeats,'Fan orders blocked by the rule':r.rejected.length,'Fan orders without available seats':r.unfilled,'Seats to fans with no standing':r.entry,'Bot orders placed':r.botOrders,'Bot orders the venue can link':share(r),'Broker seats refused':r.blocked,'Accounts or identities bought after the show':r.bought,'Broker operators still buying':r.operators,'Instant purchases':r.log.filter(l=>l[5]===3).length,'Broker resales':r.log.filter(l=>l[5]===6).length,'Unsold broker seats':b.b,'Fans admitted':r.scans,'Empty seats':1200-r.scans,'Original sales':money(r.gross),'Broker fees':money(r.fees),'Deposits forfeited by brokers':money(r.forfeitBroker),'Deposits forfeited by fans':money(r.forfeitFan),'Broker profit':money(r.cash-r.spend)}
}
function season(){
 const b=data.season.base,a=data.season.alt
 $('shows').innerHTML='<span>Season of '+data.shows+' shows</span>'+b.map(r=>'<button data-s="'+r.show+'"'+(r.show===data.show?' class="active" aria-pressed="true"':'')+'>Show '+r.show+'</button>').join('')
 $('seasonrows').innerHTML=b.map((r,i)=>'<tr'+(r.show===data.show?' class="on"':'')+'><td><button data-s="'+r.show+'">Show '+r.show+'</button></td><td>'+r.demand+'%</td><td>'+num(r.bots)+' / '+num(a[i].bots)+'</td><td>'+share(r)+' / '+share(a[i])+'</td><td>'+num(r.blockedSeats)+' / '+num(a[i].blockedSeats)+'</td><td>'+num(r.admitted)+' / '+num(a[i].admitted)+'</td><td>'+money(r.profit)+' / '+money(a[i].profit)+'</td></tr>').join('')
 $('resulthint').textContent='Show '+data.show+', from the opening sale through admission'
}
function stop(){clearTimeout(timer);timer=null;$('play').textContent='▶ Replay'}
$('play').onclick=()=>{if(timer){stop();$("play").textContent="▶ Resume";return}if(!data)return;if($("play").textContent!=="▶ Resume")show(0);$('play').textContent='Ⅱ Pause'
 function go(){if(now===34)return stop();timer=setTimeout(()=>{show(now+1);go()},(now===0||now>=30?1300:300)/parseInt($('speed').value))}
 go()}
$('time').oninput=e=>{stop();show(+e.target.value)}
const inputs=['event','mode','pressure','demand','swing','acct','falsegroup','ident','idfail','deposit','cut','cap','direct','adapt']
function values(){let q=new URLSearchParams({seed});inputs.forEach(k=>q.set(k,$(k).type==='checkbox'?+$(k).checked:$(k).value));if(showNo)q.set('show',showNo);return q}
function labels(){$('fv').textContent=$('falsegroup').value+'%';$('pv').textContent=$('pressure').value*30+' orders';$('dv').textContent=$('demand').value+'%';$('sv').textContent='up to '+$('swing').value+'%';$('av').textContent='$'+$('acct').value;$('iv').textContent='$'+$('ident').value;$('xv').textContent=$('idfail').value+'%';$('ov').textContent='$'+$('deposit').value;$('cv').textContent=$('cut').value+'%';$('explain').textContent=desc[$('mode').value];$('seed').textContent='Seed '+seed
 document.querySelectorAll('[data-for]').forEach(d=>d.hidden=!d.dataset.for.split(' ').includes($('mode').value))}
async function refresh(){
 stop();labels();let v=++version;$('status').textContent=''
 try{
 let q=values(),res=await fetch('/run?'+q),a=await res.json();if(v!==version)return;data=a;showNo=a.show
 let [x,y]=[a.base,a.alt].map(summary)
 $('summary').innerHTML=Object.keys(x).map(k=>'<tr><td>'+k+'</td><td>'+num(x[k])+'</td><td>'+num(y[k])+'</td></tr>').join('')
 season();show(now);details();history.replaceState(null,'','#'+values())
 }catch(e){$('status').textContent='Could not load the sale. Change a setting to retry.'}
}
function init(params){seed=Math.min(999999,Math.max(1,Math.floor(+params.get('seed'))||471));showNo=Math.max(0,Math.floor(+params.get('show'))||0);inputs.forEach(k=>{let el=$(k),v=params.get(k);if(el.type==='checkbox')el.checked=v===null?el.defaultChecked:v==='1';else if(el.options){el.value=v??(k==='event'?0:2);if(!el.value)el.selectedIndex=0}else el.value=v??el.defaultValue});refresh()}
inputs.forEach(k=>{$(k).oninput=labels;$(k).onchange=()=>{now=30;refresh()}})
$('reset').onclick=()=>{now=30;selected=1;$('seat').value=1;init(new URLSearchParams())}
$('new').onclick=()=>{seed=1+Math.floor(Math.random()*999999);refresh()}
$('toggle').onclick=()=>{$('toggle').textContent=$('settings').classList.toggle('closed')?'Edit':'Hide'}
$('method').onclick=()=>$('info').showModal();$('close').onclick=()=>$('info').close()
$('link').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('link').textContent='Link copied';setTimeout(()=>$('link').textContent='Copy replay link',1600)}catch{prompt('Replay link',location.href)}}
const plain=y=>String(y).replace(/[$,]/g,'').replace('−','-')
$('export').onclick=()=>{if(!data)return;let a=summary(data.base),b=summary(data.alt),s=data.season,url=URL.createObjectURL(new Blob([['Setting,Value',...Array.from(values(),x=>x.join(',')),'Measure for show '+data.show+',Open,'+rules[data.mode],...Object.keys(a).map(k=>[k,a[k],b[k]].map(plain).join(',')),'Show,Fan demand,Open bot seats,Test bot seats,Open bot orders linked,Test bot orders linked,Open fan seats blocked,Test fan seats blocked,Open admitted,Test admitted,Open broker profit,Test broker profit',...s.base.map((r,i)=>[r.show,r.demand+'%',r.bots,s.alt[i].bots,share(r),share(s.alt[i]),r.blockedSeats,s.alt[i].blockedSeats,r.admitted,s.alt[i].admitted,r.profit,s.alt[i].profit].join(','))].join(String.fromCharCode(10))],{type:'text/csv'})),link=document.createElement('a');link.href=url;link.download='ticket-window-'+seed+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),5000)}
init(new URLSearchParams(location.hash.slice(1)))
</script></body></html>`
