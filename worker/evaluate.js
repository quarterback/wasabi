// Truth is joined only after the sale. Counts refer to people/seats unless labelled orders.
export function evaluate(open, sale, config, options, detail){
  const {actors,paid,events,decisions,denied,retries}=open
  const byId=new Map(actors.map(a=>[a.p.id,a]))
  const sum=(arr,fn)=>arr.reduce((n,a)=>n+fn(a),0)
  const seats=(type,through=Infinity)=>sum(paid,o=>o.p.type===type&&o.time<=through?o.p.size:0)
  const count=(action,fn)=>sum(events,e=>e[2]===action?fn(e):0)
  const fanSec=paid.filter(o=>o.p.type===1).map(o=>o.time-o.p.time).sort((a,b)=>a-b)
  const checks=decisions.filter(d=>d.action==='verify')
  const fanChecks=checks.filter(d=>byId.get(d.id).p.type===1).length
  const requests=actors.filter(a=>a.p.type===1)
  const slow=requests.filter(a=>a.slow)
  const slowPaid=paid.filter(o=>byId.get(o.p.id).slow)
  const holds=new Map(), released=new Set()
  let seconds=0,botSeconds=0,recovered=0
  for(const [t,id,action,first,size] of events){
    if(action==='held')holds.set(id,t)
    if(action==='expired'||action==='paid'){
      const duration=(t-holds.get(id))*size
      seconds+=duration
      if(byId.get(id).p.type===2)botSeconds+=duration
      for(let i=first;i<first+size;i++){
        if(action==='expired')released.add(i)
        else if(released.has(i)&&byId.get(id).p.type===1)recovered++
      }
    }
  }
  const metrics={
    fanSeats:seats(1),botSeats:seats(2),manualSeats:seats(3),botPaid30:seats(2,30),
    fanRequests:requests.length,fanPaid:fanSec.length,slowRequests:slow.length,slowPaid:slowPaid.length,
    fanDenied:denied.filter(p=>p.type===1).length,deniedSeats:sum(denied,p=>p.type===1?p.size:0),
    botOrders:actors.filter(a=>a.p.type===2).length,checks:checks.length,fanChecks,
    medianSeconds:fanSec.length?fanSec[Math.floor((fanSec.length-1)/2)]:null,
    expiredSeats:count('expired',e=>e[4]),fanTimeouts:count('expired',e=>+(byId.get(e[1]).p.type===1)),
    recovered,seatSeconds:seconds,botSeconds,retries,
    checkCost:checks.length*options.cents,attendance:sale.scans,profit:sale.cash-sale.spend,
    acquired: sale.bought,activeOperators:sale.operators,primaryGross:sale.gross,
    brokerResales:sale.log.filter(l=>l[5]===6).length
  }
  if(!detail)return {metrics}
  const kinds=Object.fromEntries(actors.map(a=>[a.p.id,a.p.type]))
  const initial=sale.log.filter(l=>l[0]===0)
  const after=sale.log.filter(l=>l[0]>30)
  return {metrics,kinds,events,decisions,initial,after}
}

export function compareFans(a,b){
  const winners=r=>new Map(r.events.filter(e=>e[2]==='paid'&&r.kinds[e[1]]===1).map(e=>[e[1],e[4]]))
  const x=winners(a),y=winners(b)
  const only=(left,right)=>Array.from(left).reduce((v,[id,n])=>v+(right.has(id)?0:n),0)
  const saved=a.metrics.botSeats-b.metrics.botSeats
  return {gained:only(y,x),lost:only(x,y),prevented:saved,
    costPerPrevented:saved>0?(b.metrics.checkCost-a.metrics.checkCost)/saved:null}
}
