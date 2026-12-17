export const labPage = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Opening sale · Wasabi</title>
<style>
*{box-sizing:border-box}body{margin:auto;max-width:1380px;padding:0 4vw 60px;background:#f7f8fb;color:#172142;font:16px/1.45 system-ui,sans-serif}
header,nav,.spread,.buttons,.key{display:flex;align-items:center;gap:14px;flex-wrap:wrap}header,.spread{justify-content:space-between}
header{padding:18px 0;border-bottom:1px solid #b9c1d2}a{color:#263bce;text-underline-offset:4px}
h1,h2,h3,p{margin:0}h1{font-size:clamp(32px,4.6vw,66px);line-height:1.03;letter-spacing:-.052em;margin:28px 0 12px}h2{font-size:23px;letter-spacing:-.035em}
h3{font-size:18px}p{max-width:78ch;margin:8px 0}small,.muted{color:#505e79;font-size:14px}
button,select,input{color:inherit;background:white;cursor:pointer;accent-color:#3037d7;font:inherit;border:1px solid #a1acc6;border-radius:6px;padding:7px 10px;max-width:100%}
button:hover,summary:hover{color:#2533df}button.primary{background:#2734d4;color:white;border-color:transparent;font-weight:650}input[type=number]{width:92px}input[type=checkbox]{width:17px;height:17px;margin:0 7px 0 0;vertical-align:middle}
.panel,details{border:1px solid #c3cada;background:white;border-radius:10px;margin-top:18px;padding:18px}
.options{display:flex;gap:13px 24px;flex-wrap:wrap;margin:14px 0}.options label{cursor:pointer}
summary{cursor:pointer;font-weight:650}details details{padding:12px}.fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px 24px;margin:14px 0}.fields label{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:24px}.map{min-width:0}canvas{display:block;width:100%;cursor:crosshair;aspect-ratio:2.15}output,b,td{font-variant-numeric:tabular-nums}.key{font-size:14px;margin:12px 0}.key i{width:11px;height:11px;display:inline-block;margin-right:5px;border-radius:50%}
#time{flex:1;min-width:80px;padding:0}.deck{padding:12px 0;border-bottom:1px solid #d7dbe5;margin-bottom:14px}.deck output{font:600 16px monospace}
#finding{margin-top:16px;background:#202caa;color:white;border-radius:8px;padding:14px 18px;font-size:17px}
table{width:100%;border-collapse:collapse;margin:10px 0}th,td{font-size:14px;padding:8px 5px;text-align:right;border-bottom:1px solid #dce0ec}th:first-child,td:first-child{text-align:left}
.stat{font-size:14px}.stat b{font-size:20px}.scroll{overflow:auto}#trail p{font-size:14px;border-left:2px solid #7b86f8;padding-left:10px}
#status{color:#ab2200}button:focus-visible,canvas:focus-visible,summary:focus-visible{outline:3px solid #ff973b}
@media(max-width:740px){.pair{grid-template-columns:1fr;gap:14px}.panel,details{padding:12px}.key,.buttons,.spread{gap:8px}header{font-size:14px}.deck button{font-size:14px}.deck{gap:6px}.map h3{font-size:16px}.stat b{font-size:17px}button,input,select{padding:6px}nav{gap:10px}h2{font-size:20px}}
</style></head>
<body>
<header><strong>Wasabi / Ticket Window</strong><nav><a href="/">Season view</a><a href="#methods">Evidence</a><button id="csv">Save CSV</button></nav></header>
<h1>Can fans beat the bots?</h1>
<p>Watch 1,200 concert seats move from the queue to checkout. Replay the same crowd with a different set of defenses. All purchases are simulated.</p>
<form id="controls" class="panel">
<div class="spread"><h2>Opening sale</h2><div class="buttons"><label>Show <select name="show"><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option></select></label>
<label>Seed <input type="number" name="seed" value="471" min="1" max="999999"></label><button class="primary">Run sale</button></div></div>
<div class="options"><label><input type="checkbox" name="batch">10-second draws</label><label><input type="checkbox" name="limit" checked>Four seats per payment token</label><label><input type="checkbox" name="review" checked>Check suspicious orders</label><label><input type="checkbox" name="short">20-second holds</label></div>
<small>The open sale uses arrival order and 60-second holds. Only the test applies the checked rules. Select Run sale after changes.</small>
<details><summary>Crowd, broker behavior and costs</summary><div class="fields">
<label>Bot orders × 30<input name="pressure" value="6" type="number" min="0" max="12"></label>
<label>Fan demand (%)<input name="demand" value="150" type="number" min="50" max="250"></label>
<label>Broker token reuse (%)<input name="reuse" value="75" type="number" min="0" max="100"></label>
<label>Fans sharing tokens (%)<input name="falsegroup" value="9" type="number" min="0" max="30"></label>
<label>Bots passing checks (%)<input name="botPass" value="32" type="number" min="0" max="100"></label>
<label>Fans passing checks (%)<input name="fanPass" value="96" type="number" min="0" max="100"></label>
<label>Cost per check (¢)<input name="cents" value="5" type="number" min="0" max="500"></label>
<label>Extra account ($)<input name="acct" value="8" type="number" min="0" max="250"></label>
<label>Resale fee (%)<input name="cut" value="5" type="number" min="0" max="15"></label>
<label>Face price<select name="event"><option value="0">$80</option><option value="1">$55</option><option value="2">$120</option></select></label></div>
<div class="options"><label><input name="adapt" type="checkbox" checked>Let brokers adapt</label><label><input name="direct" type="checkbox" checked>Allow instant offers</label><label><input name="cap" type="checkbox">Cap resale at face value</label></div>
<p class="muted">Demand and bot orders are starting values. Each side learns separately after show 1. Set bot orders to zero to keep only ordinary broker orders and wholesale allocations.</p></details></form>
<div id="status" role="status"></div>
<section class="panel">
<div class="spread"><h2>Where the seats went</h2><button id="copy">Copy run link</button></div>
<div class="key" id="legend"></div>
<div class="pair" id="maps"></div>
<div class="buttons deck"><button id="play" class="primary">Replay</button><input type="range" min="0" max="184" id="time" value="10" aria-label="Time in the sale"><output id="clock"></output></div>
<div class="buttons" id="jumps"></div>
<div id="finding"></div>
</section>
<details id="visitor"><summary>Try to buy tickets yourself</summary><p>Choose a block on either map, or enter a block number. Each block has 10 seats. Join at any second in the first 30. Your order enters both replays.</p>
<div class="fields"><label>Block <input id="block" type="number" min="1" max="120" value="12"></label><label>Party size <select id="party"><option>1</option><option selected>2</option><option>3</option><option>4</option></select></label><label>Join at second <input id="join" type="number" min="1" max="30" value="2"></label><label>Checkout seconds <input id="checkout" type="number" min="1" max="75" value="24"></label></div>
<div class="buttons"><button id="reserve">Request hold</button><button id="pay" disabled>Complete checkout</button><button id="leave" disabled>Leave queue</button></div><p id="receipt" aria-live="polite"></p></details>
<section class="panel" id="inspect"><div class="spread"><h2>Follow an order</h2><div class="buttons"><label>Seat <input id="seat" type="number" min="1" max="1200" value="1"></label><select id="view" aria-label="Decision filter"><option value="">Seat history</option><option value="deny">Denied fans</option><option value="verify">Verification</option><option value="expired">Expired holds</option><option value="wait">Waitlisted</option><option value="retry">Payment retries</option></select><select id="order" aria-label="Order number" hidden></select></div></div>
<p class="muted">The evaluator reveals buyer type after the replay. The gate sees only session activity and shared account signals.</p><div class="pair" id="trail"></div></section>
<section class="panel"><div class="spread"><h2>What changed by checkout?</h2><small>Public sale only unless stated</small></div><div id="impact"></div><div class="pair" id="tables"></div>
<details><summary>Show-by-show results</summary><div class="scroll" id="tour"></div></details></section>
<section id="methods" class="panel"><h2>What each defense tests</h2>
<p><b>Arrival order or a draw.</b> Ten-second groups reduce the value of small timing advantages. Extra entries can still improve a buyer’s odds. The idea comes from <a href="https://doi.org/10.1093/qje/qjv027">Budish, Cramton and Shim’s work on financial exchanges</a>. Our draw uses fixed ticket prices.</p>
<p><b>Shared accounts.</b> Track how many accounts use a payment token or device. A four-seat cap counts paid seats and live holds. It can catch friends sharing a card. <a href="https://www.cs.cmu.edu/~christos/PUBLICATIONS/kdd16-fraudar.pdf">FRAUDAR</a> studies related networks. Our counters are a simpler hypothesis.</p>
<p><b>Extra verification.</b> Two signals trigger a six-second check. We count a reused payment token, three accounts on a device and a quick visit with no selection changes. This is a simulated challenge. See <a href="https://ieeexplore.ieee.org/abstract/document/11542654">ScalpWatch</a> on transaction behavior and <a href="https://www.usenix.org/conference/usenixsecurity24/presentation/liu-yijing">Liu et al.</a> on the ticket-grabbing ecosystem.</p>
<p><b>Hold time.</b> Unpaid carts can block other buyers. Compare 20 and 60 seconds. A shorter window also costs some fans their seats. <a href="https://cheatsheetseries.owasp.org/cheatsheets/Bot_Management_and_Anti-Automation_Cheat_Sheet.html">OWASP’s guidance</a> covers hold expiry.</p>
<p><b>Limits.</b> The model defaults to fan, automated and other broker check pass rates of 96%, 32% and 85%. It assigns 17% of fans longer checkout times. These assumptions are illustrative. Checks cost the entered amount. Hosting and staffing costs are excluded. No live vendor, real identity or real payment is involved.</p>
<p>Presales and contracted tickets are already settled at second zero. Unfilled orders wait up to second 120 for contiguous seats. A missed payment can retry once. After checkout, Wasabi runs returns, broker offers, resale and admission. <a href="https://github.com/quarterback/wasabi">Source and tests</a></p>
</section>
<script>
const el=id=>document.getElementById(id),form=el('controls'), colors=['#dce1ee','#15836f','#e95028','#7659c9','#f4b921','#8da4e7','#394362']
const labels=['Open','Fan','Automated broker','Other broker','Held','Fan return','Scanned']
const names=['Open sale','Test rules'],marks=['Checkout closed','Returns','48h left','2h left','Doors']
let data,runs,query,frame=10,playing,sequence=0
const fmt=t=>t>=180?marks[t-180]:t===0?'Presale':t+'s'
const count=n=>n==null?'—':n.toLocaleString('en-US')
const usd=n=>n==null?'—':n.toLocaleString('en-US',{style:'currency',currency:'USD'})
el('maps').innerHTML=names.map((name,i)=>'<div class="map"><h3>'+name+'</h3><canvas id="c'+i+'" width="1100" height="510" role="img" aria-label="'+name+' seating by buyer and hold status"></canvas><div class="spread stat" id="line'+i+'"></div></div>').join('')
el('legend').innerHTML=labels.map((l,i)=>'<span><i style="background:'+colors[i]+'"></i>'+l+'</span>').join('')
el('jumps').innerHTML=[0,5,10,30,60,120,180,181,184].map(t=>'<button data-time="'+t+'">'+fmt(t)+'</button>').join('')
const xy=i=>[18+i%50*20+16*Math.floor(i%50/10),14+Math.floor(i/50)*20+10*Math.floor(i/400)]
function draw(t){
 if(!data)return
 frame=t;el('time').value=t;el('clock').textContent=fmt(t)
 let totals=runs.map((r,j)=>{
  let seats=new Uint8Array(1200),botsHeld=0
  for(const [,i,k] of r.initial)seats[i]=k
  for(const [time,id,a,i,n] of r.events){
   if(time>t)break
   if(i<0||!['held','paid','expired'].includes(a))continue
   seats.fill(a==='held'?4:a==='paid'?r.kinds[id]:0,i,i+n)
   if(r.kinds[id]===2)botsHeld+=a==='held'?n:-n
  }
  for(const [at,i,k] of r.after)if(t>=at+150)seats[i]=k===4?5:k===5?6:k
  let v=[0,0,0,0,0,0,0],g=el('c'+j).getContext('2d')
  g.clearRect(0,0,1100,510)
  seats.forEach((k,i)=>{let [x,y]=xy(i);v[k]++;g.fillStyle=colors[k];g.beginPath();g.arc(x,y,7.7,0,7);g.fill()
   if(i+1===+el('seat').value){g.strokeStyle='#111';g.lineWidth=3;g.beginPath();g.arc(x,y,10,0,7);g.stroke()}})
  let a=t===184?{Scanned:v[6],Empty:1200-v[6]}:{Fans:v[1],Bots:v[2],Other:v[3],Held:v[4]}
  el('line'+j).innerHTML=Object.entries(a).map(([k,n])=>'<div>'+k+' <b>'+count(n)+'</b></div>').join('')
  return {v,botsHeld}
 })
 const [x,y]=totals
 el('finding').textContent=t<180?'Automated buyers have '+x.v[2]+' paid seats and '+x.botsHeld+' on hold in the open sale. With the test rules they have '+y.v[2]+' paid and '+y.botsHeld+' on hold.':t===184?'Admission totals include resale buyers. A full venue can still have a very different audience.':'Fans hold '+x.v[1]+' seats in the open sale and '+y.v[1]+' under test rules.'
}
function pause(){clearInterval(playing);playing=null;el('play').textContent='Replay'}
el('play').onclick=()=>{if(playing){pause();el('play').textContent='Resume';return}
 if(el('play').textContent!=='Resume')draw(0)
 el('play').textContent='Pause'
 playing=setInterval(()=>{draw(frame+1);if(frame===184)pause()},140)}
el('time').oninput=e=>{pause();draw(+e.target.value)}
el('jumps').onclick=e=>{if(e.target.dataset.time){pause();draw(+e.target.dataset.time)}}
function inspect(){
 if(!data)return
 const seat=+el('seat').value-1,filter=el('view').value
 el('trail').innerHTML=runs.map((r,i)=>{
  const ids=filter?[+el('order').value]:[...new Set(r.events.filter(e=>e[3]>=0&&seat>=e[3]&&seat<e[3]+e[4]).map(e=>e[1]))]
  let log=''
  for(const id of ids){
   const d=r.decisions.find(o=>o.id===id)
   if(!d)continue
   const path=r.events.filter(e=>e[1]===id).map(e=>fmt(e[0])+' '+e[2]+(e[3]<0?'':' · '+(e[3]+1)+'–'+(e[3]+e[4]))+(e[5]&&e[2]!=='verify'?' ('+e[5]+')':'')).join('<br>')
   log+='<p><b>'+labels[r.kinds[id]]+' #'+id+'</b><br>Accounts on token '+d.payCount+' · on device '+d.deviceCount+'<br>'+d.browseSeconds+'s browsing · '+d.edits+' changes<br>'+(d.reasons.join(' · ')||'No flags')+'</p><p>'+path+'</p>'
  }
  if(!filter)for(const [t,k,type,id,price,action] of [...r.initial,...r.after])if(k===seat)log+='<p>'+fmt(t?t+150:0)+' · '+['Member','Wholesale','Purchase','Instant offer','Return','Fan exchange','Resale','Scanned'][action]+' #'+id+(price?' · '+usd(price):'')+'</p>'
  return '<div><h3>'+names[i]+'</h3>'+(log||'<p>No matching order.</p>')+'</div>'
 }).join('')
}
function filterOrders(){
 if(!data)return
 const a=el('view').value,r=data.test
 el('order').hidden=!a
 el('order').innerHTML=r.events.filter(e=>a&&e[2].includes(a)&&(a!=='deny'||r.kinds[e[1]]===1)).map(e=>'<option value="'+e[1]+'">#'+e[1]+'</option>').join('')||'<option value="0">None</option>'
 inspect()
}
el('view').onchange=filterOrders;el('order').onchange=inspect
el('seat').onchange=()=>{el('view').value='';filterOrders();draw(frame)}
for(const i of [0,1])el('c'+i).onclick=e=>{
 let rect=e.target.getBoundingClientRect(),x=(e.clientX-rect.left)*1100/rect.width,y=(e.clientY-rect.top)*510/rect.height
 let best=Infinity,index=0
 for(let n=0;n<1200;n++){let [a,b]=xy(n),dist=(x-a)**2+(y-b)**2;if(dist<best){index=n;best=dist}}
 el('seat').value=index+1;el('block').value=1+Math.floor(index/10);el('seat').onchange()
 el(el('visitor').open?'visitor':'inspect').scrollIntoView({block:'nearest'})
}
const measures=[['Fan seats paid','fanSeats'],['Bot seats paid','botSeats'],['Other broker seats paid','manualSeats'],['Bot seats paid by 30s','botPaid30'],['Fan orders submitted','fanRequests'],['Fan orders completed','fanPaid'],['Fan orders denied','fanDenied'],['Fan seats denied','deniedSeats'],['Fan orders timed out','fanTimeouts'],['Long checkout orders','slowRequests'],['Long checkouts completed','slowPaid'],['Median fan wait (s)','medianSeconds'],['Checks requested','checks'],['Fan checks','fanChecks'],['Check cost (¢)','checkCost'],['Hold time (seat-seconds)','seatSeconds'],['Bot hold time (seat-seconds)','botSeconds'],['Expired seats','expiredSeats'],['Expired seats fans bought','recovered'],['Payment retries','retries'],['Broker resales','brokerResales'],['Broker profit ($)','profit'],['Admitted incl. presale','attendance'],['Gross incl. presale ($)','primaryGross']]
function results(){
 const c=data.comparison
 el('impact').innerHTML='<p>'+count(c.gained)+' fans got seats only under the test rules. '+count(c.lost)+' got seats only in the open sale.</p><p class="muted">Net reduction in bot purchases: '+c.prevented+'. '+(c.costPerPrevented==null?'No net reduction to price.':'Estimated verification cost per bot seat prevented: '+usd(c.costPerPrevented/100)+'.')+'</p>'
 el('tables').innerHTML=[0,12].map(k=>'<table><thead><tr><th>Measure</th><th>Open</th><th>Test</th></tr></thead><tbody>'+measures.slice(k,k+12).map(([name,key])=>'<tr><td>'+name+'</td>'+runs.map(r=>'<td>'+count(r.metrics[key])+'</td>').join('')+'</tr>').join('')+'</tbody></table>').join('')
 el('tour').innerHTML='<table><tr><th>Show</th><th>Bot orders</th><th>Bot seats</th><th>Fan seats</th><th>Denied fans (orders)</th><th>Admitted</th></tr>'+runs[0].season.map((m,j)=>runs.map((r,i)=>'<tr><td>'+(j+1)+' · '+names[i]+'</td>'+['botOrders','botSeats','fanSeats','fanDenied','attendance'].map(k=>'<td>'+r.season[j][k]+'</td>').join('')+'</tr>').join('')).join('')+'</table>'
}
function params(){
 const q=new URLSearchParams()
 for(const f of form.elements)if(f.name)q.set(f.name,f.type==='checkbox'?+f.checked:f.value)
 return q
}
const visitorKeys=['block','join','party','checkout']
function restore(q){
 for(const f of form.elements)if(f.name&&q.has(f.name)){
   if(f.type==='checkbox')f.checked=q.get(f.name)==='1'
   else f.value=q.get(f.name)
 }
 for(const k of visitorKeys)if(q.has(k))el(k).value=+q.get(k)+(k==='block'?1:0)
}
async function run(q){
 pause();const id=++sequence
 el('status').textContent='Replaying both sales…'
 try{
  const response=await fetch('/lab/run?'+q)
  if(!response.ok)throw Error()
  const result=await response.json()
  if(id!==sequence)return
  data=result;runs=[data.base,data.test];query=q
  el('status').textContent='';history.replaceState(null,'','#'+q)
  let t=10
  if(data.options.join){
    el('visitor').open=true
    el('receipt').textContent=runs.map((r,j)=>{
     const path=r.events.filter(e=>e[1]===99001),hold=path.find(e=>e[2]==='held'),paid=path.find(e=>e[2]==='paid')
     t=Math.max(t,(paid||hold||path.at(-1))[0])
     return names[j]+': '+(hold?'seats '+(hold[3]+1)+'–'+(hold[3]+hold[4])+' at '+hold[0]+'s, '+usd(data.options.party*data.price)+(paid?' paid at '+paid[0]+'s':data.options.cancel?' held until '+path.at(-1)[0]+'s':' expired before payment'):'no space in this block')+'.'
    }).join(' ')
  }else el('receipt').textContent=''
  el('pay').disabled=!data.options.join||!data.options.cancel
  el('leave').disabled=!data.options.join
  draw(t);filterOrders();results()
 }catch{if(id===sequence)el('status').textContent='Sale unavailable. Check settings and run again.'}
}
form.onsubmit=e=>{e.preventDefault();run(params())}
form.oninput=()=>{el('status').textContent='Settings changed. Run sale to update both sides.'}
el('reserve').onclick=()=>{
 const q=params()
 for(const k of visitorKeys){if(!el(k).reportValidity())return;q.set(k,+el(k).value-(k==='block'?1:0))}
 q.set('cancel',1);run(q)
}
el('pay').onclick=()=>{let q=new URLSearchParams(query);q.set('cancel',0);q.set('checkout',el('checkout').value);run(q)}
el('leave').onclick=()=>run(params())
el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);el('copy').textContent='Copied';setTimeout(()=>el('copy').textContent='Copy run link',1600)}catch{prompt('Run link',location.href)}}
el('csv').onclick=()=>{
 if(!data)return
 const keys=Object.keys(data.base.metrics)
 const rows=[['run','show','settings',...keys]]
 runs.forEach((r,j)=>r.season.forEach((m,i)=>rows.push([names[j],i+1,'?'+query,...keys.map(k=>m[k])])))
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join(String.fromCharCode(10))],{type:'text/csv'}))
 a.download='wasabi-'+data.seed+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
const initial=new URLSearchParams(location.hash.slice(1));restore(initial)
const start=params();for(const k of [...visitorKeys,'cancel'])if(initial.has(k))start.set(k,+initial.get(k))
run(start)
</script></body></html>`
