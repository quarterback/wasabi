import { evaluate, compareFans } from './evaluate.js'

export function labRun(query, deps) {
  const {read,build,start,sale,adapt}=deps
  const c=read(query)
  const field=(k,d,low,high)=>Math.min(high,Math.max(low,Math.trunc(Number(query.get(k)??d))||0))
  c.shows=c.show=field('show',1,1,6)
  const options={
    botPass:field('botPass',32,0,100), fanPass:field('fanPass',96,0,100),
    reuse:field('reuse',75,0,100), cents:field('cents',5,0,500),
    join:field('join',0,0,30),block:field('block',0,0,119),party:field('party',2,1,4),
    checkout:field('checkout',12,1,75),cancel:query.get('cancel')==='1'
  }
  const policy=Object.fromEntries(['batch','limit','short','review'].map(k=>[k,field(k,k==='review'||k==='limit'?1:0,0,1)===1]))
  const world=build(c)
  function replay(rules){
    const st=start(c,world)
    for(const op of st.ops)op.initial=op.clean
    const season=[]
    let detail
    for(let s=1;s<=c.shows;s++){
      const experiment={options:{...options,join:s===c.show?options.join:0},policy:rules}
      const result=sale(c,0,s,world.crowds[s-1],st,experiment)
      if(c.adapt)adapt(c,rules.limit?5:0,st,result)
      detail=evaluate(experiment.result,result,c,options,s===c.show)
      season.push(detail.metrics)
    }
    return {...detail,season}
  }
  const base=replay({}),test=replay(policy)
  return {version:1,seed:c.seed,show:c.show,price:c.price,capacity:1200,options,policy,base,test,comparison:compareFans(base,test)}
}
