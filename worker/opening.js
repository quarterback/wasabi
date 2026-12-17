import { createGate } from './gate.js'

// The environment supplies opaque tokens. Sharing, errors, timing and abandonment
// are experimental assumptions. A repeated token is not a ground-truth label.
function materialize(orders, state, options, config, show, random) {
  const actors = [], slots = new Uint16Array(6)
  const extra = state.ops.map(op => Math.max(0, op.clean - op.initial))
  for (const p of orders) {
    if(p.type===1 && p.bid<config.price) continue
    const draw = random((config.seed ^ Math.imul(p.id, 75431) ^ Math.imul(show, 131071))>>>0)
    const bot = p.type===2, fan = p.type===1
    const pooled = fan ? draw()<config.falsegroup/100 : false
    const shared = fan ? pooled : draw()<options.reuse/100 && slots[p.op]++ >= extra[p.op]
    const token = shared ? (fan?10000+p.id%12:20000+p.op) : 30000+p.id
    const commonDevice=draw()<(fan?(pooled ? .7 : .06):.7)
    const device=commonDevice?(fan?10000+p.id%12:20000+p.op):30000+p.id
    const slow = fan && draw()<.17
    const browseSeconds = 1+Math.floor(draw()*(bot?5:24))
    const edits = draw()<(bot ? .16 : .5)?1:0
    const timeToPay = bot ? 1+Math.floor(draw()*9) : 6+Math.floor(draw()*(slow?66:26))
    const abandon = draw()<(bot ? .2 : .055)
    const failure = draw()<.04
    const verify = draw()<(fan ? options.fanPass/100 : bot ? options.botPass/100 : .85)
    const request = {account:Math.imul(p.id,7919)>>>0, instrument:token, device, browseSeconds, edits, size:p.size}
    actors.push({p,request,slow,timeToPay,abandon,failure,verify})
  }
  if(options.join){
    const p={id:99001,type:1,op:-1,time:options.join,start:options.block,size:options.party,rank:.513,arrival:1,exit:1,pid:0}
    actors.push({p,request:{account:99,instrument:99,device:99,browseSeconds:8,edits:1,size:p.size},
      timeToPay:options.checkout,abandon:options.cancel,failure:false,verify:true,visitor:true})
  }
  return actors
}

export function openWindow({orders,state,options,config,show,random,policy,stock}){
  const gate=createGate(policy)
  const actors=materialize(orders,state,options,config,show,random)
  const available=stock.slice(), paid=[], events=[], decisions=[], denied=[], queue=[]
  const timeline=Array.from({length:211},()=>[])
  const expiry=policy.short?20:60
  const emit=(t,a,event,reason='')=>{
    const seats=a.reservation
    events.push([t,a.p.id,event,seats?.first??-1,a.p.size,reason])
  }
  function enqueue(t,a){
    const batch=policy.batch?Math.ceil(t/10)*10:t
    timeline[batch].push({op:'queue',a})
    if(batch>t)emit(t,a,'defer','Draw at '+batch+'s')
  }
  let freed=false, tooLarge=5
  function release(t,a,why){
    freed=true;tooLarge=5
    available.fill(0,a.reservation.first,a.reservation.first+a.p.size)
    gate.release(a.request)
    emit(t,a,why)
    a.reservation=null
  }
  function reject(t,a,reason){
    emit(t,a,'deny',reason)
    denied.push(a.p)
  }
  function find(a){
    if(a.p.size>=tooLarge)return -1
    for(let b=0;b<(a.visitor?1:120);b++){
      const i=((a.p.start+b)%120)*10
      for(let j=i;j<=i+10-a.p.size;j++){
        let free=true
        for(let x=j;x<j+a.p.size;x++)if(available[x]){free=false;break}
        if(free)return j
      }
    }
    if(!a.visitor)tooLarge=Math.min(tooLarge,a.p.size)
    return -1
  }
  for(const a of actors)timeline[a.p.time].push({op:'arrive',a})
  let retries=0
  for(let t=1;t<timeline.length;t++){
    freed=false
    const batch=[]
    // Complete or expire previous holds before offering their seats again.
    for(const {op,a} of timeline[t]){
      if(op==='arrive'){
        const result=gate.observe(a.request)
        decisions.push({id:a.p.id,t,...result,browseSeconds:a.request.browseSeconds,edits:a.request.edits})
        emit(t,a,'request')
        if(result.action==='verify'){
          emit(t,a,'verify',result.reasons.join(' · '))
          timeline[t+6].push({op:'answer',a})
        }else enqueue(t,a)
      }else if(op==='answer'){
        if(a.verify){emit(t,a,'pass');enqueue(t,a)}
        else reject(t,a,'Verification incomplete')
      }else if(op==='queue') batch.push(a)
      else if(op==='expire'&&a.reservation){
        release(t,a,'expired')
      }else if(op==='pay'&&a.reservation){
        if(a.failure){
          a.failure=false;retries++;emit(t,a,'payment retry')
          timeline[t+4].push({op:'pay',a})
        }else{
          paid.push({p:a.p,at:a.reservation.first,time:t})
          emit(t,a,'paid')
          a.reservation=null
        }
      }
    }
    batch.sort((a,b)=>a.p.rank-b.p.rank)
    const from=freed||t===121?0:queue.length
    queue.push(...batch)
    let keep=from
    for(let j=from;j<queue.length;j++){
      const a=queue[j]
      if(t>120){emit(t,a,'unfilled','Queue closed');continue}
      if(!gate.reserve(a.request)){reject(t,a,'Four-seat limit on this payment token');continue}
      const first=find(a)
      if(first<0){
        gate.release(a.request)
        if(!a.waited)emit(t,a,'wait','Waiting for adjacent seats')
        a.waited=true;queue[keep++]=a;continue
      }
      a.reservation={first}
      available.fill(1,first,first+a.p.size)
      emit(t,a,'held','Expires at '+(t+expiry)+'s')
      timeline[t+expiry].push({op:'expire',a})
      if(!a.abandon)timeline[t+a.timeToPay].push({op:'pay',a})
    }
    queue.length=keep
  }
  events.sort((a,b)=>a[0]-b[0])
  return {actors,paid,events,decisions,denied,retries}
}
