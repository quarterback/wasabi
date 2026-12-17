export const labPage = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Opening sale · Wasabi</title>
<style>
:root{--blue:#2A2EF5;--deep:#14166B;--soft:#D6D8FF;--line:rgba(255,255,255,.26);--fan:#FFE14A;--bot:#FF8A5C;--broker:#7DF3FF;--held:#C9A7FF;--font:"Segoe UI Variable Text","Segoe UI",system-ui,-apple-system,"Helvetica Neue",Roboto,sans-serif}
*{box-sizing:border-box}
body{margin:0;background:var(--blue);color:#fff;font:400 14px/20px var(--font)}
h1,h2,h3,p,dl,dd,fieldset{margin:0;padding:0;border:0}
a{color:#fff;text-underline-offset:3px}a:hover{color:var(--fan)}
.wrap{max-width:1380px;margin:auto;padding:0 clamp(16px,4vw,56px)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.row{display:flex;align-items:center;flex-wrap:wrap;gap:12px}.spread{justify-content:space-between}
header .wrap{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding-top:16px;padding-bottom:16px}
header strong{font-size:16px;line-height:22px;font-weight:600}nav{display:flex;align-items:center;gap:20px;flex-wrap:wrap}
h1{font-size:40px;line-height:52px;font-weight:600}
h2{font-size:20px;line-height:26px;font-weight:600}
h3{font-size:16px;line-height:22px;font-weight:600}
.lede{font-size:16px;line-height:22px;max-width:56ch;margin-top:12px}
p{max-width:65ch;margin:8px 0}small,.muted{font-size:12px;line-height:16px;color:var(--soft)}p.muted{font-size:14px;line-height:20px}
button,select,input{font:inherit;min-height:32px;border-radius:6px;max-width:100%}
button{cursor:pointer;color:#fff;background:transparent;border:1px solid #fff;padding:0 14px;transition:background-color .12s}
button:hover{background:rgba(255,255,255,.16)}button:active{background:rgba(255,255,255,.26)}
button.primary{background:#fff;color:var(--deep);font-weight:600}button.primary:hover{background:#E6E7FF}button.primary:active{background:#CCCEFF}
button[aria-pressed=true]{background:#fff;color:var(--deep);font-weight:600}
button:disabled{cursor:not-allowed;color:#B7B9FF;border-color:#8E91FA;background:transparent}
select,input{color:var(--deep);background:#fff;border:1px solid #fff;padding:0 10px}
input[type=number]{width:88px}
input[type=checkbox]{width:18px;height:18px;min-height:0;padding:0;margin:0 8px 0 0;accent-color:var(--fan);vertical-align:-4px;cursor:pointer}
:focus-visible{outline:3px solid var(--fan);outline-offset:2px}
label{cursor:pointer}
.intro{padding:56px 0 32px;max-width:900px}
.bench{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(32px,5vw,72px);align-items:start}
#status{color:#fff;min-height:20px;margin-top:12px;font-weight:600}
.defs h2{margin-bottom:4px}
.scroll{overflow-x:auto}
table{width:100%;border-collapse:collapse;margin:8px 0;font-variant-numeric:tabular-nums}
th,td{font-size:14px;line-height:20px;padding:10px 8px;text-align:right;vertical-align:middle;border-bottom:1px solid var(--line);font-weight:400}
thead th{font-size:12px;line-height:16px;color:var(--soft);vertical-align:bottom}
th:first-child,td:first-child{text-align:left;padding-left:0}th[scope=row]{font-weight:600}
.gain{display:block;position:relative;height:8px;margin-top:6px;background:rgba(255,255,255,.14);border-radius:2px}
.gain i{position:absolute;top:0;bottom:0;background:var(--fan);border-radius:2px}.gain i.neg{background:var(--bot)}
.gain:after{content:"";position:absolute;left:20%;top:-2px;bottom:-2px;width:2px;background:#fff}
details{margin-top:20px}summary{cursor:pointer;font-weight:600;padding:6px 0}summary:hover{color:var(--fan)}
.fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px 24px;margin:14px 0}.fields label{display:flex;justify-content:space-between;align-items:center;gap:8px}
.options{display:flex;gap:12px 24px;flex-wrap:wrap;margin:14px 0}
.viz{min-width:0}
.num{font-size:68px;line-height:92px;font-weight:600;font-variant-numeric:tabular-nums;max-width:none;margin:0}
#finding{font-size:16px;line-height:22px;max-width:46ch;margin:0 0 20px}
.seg{display:flex;gap:8px;flex-wrap:wrap}
canvas{display:block;width:100%;aspect-ratio:2.15;cursor:crosshair;margin-top:16px}
.stat{display:flex;flex-wrap:wrap;gap:4px 20px;margin-top:8px}.stat b{font-size:20px;line-height:26px;font-weight:600;font-variant-numeric:tabular-nums}
.key{display:flex;flex-wrap:wrap;gap:6px 18px;margin:16px 0 0;padding:0;list-style:none}
.sw{display:inline-block;width:14px;height:14px;margin-right:6px;vertical-align:-2px;background:var(--c)}
.sw.circle{border-radius:50%}.sw.diamond{transform:rotate(45deg) scale(.78)}.sw.ring{background:transparent;border:3px solid var(--c);border-radius:50%}.sw.open{border-radius:50%;transform:scale(.7)}
.deck{display:flex;align-items:center;gap:16px;margin-top:20px}
#time{flex:1;min-width:80px;padding:0;min-height:24px;accent-color:var(--fan)}#clock{min-width:7ch;font-weight:600;font-variant-numeric:tabular-nums}
#jumps{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.after{padding-top:72px;padding-bottom:16px}.after dl{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 32px;max-width:640px;margin:16px 0}
.after dt,.after dd{padding:10px 0;border-bottom:1px solid var(--line)}.after dd{text-align:right;font-weight:600;font-variant-numeric:tabular-nums}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:24px 48px}
.order{padding-top:56px;padding-bottom:16px}#trail p{max-width:none}#trail h3{margin-bottom:4px}
#visitor{max-width:900px}
.evidence{padding:40px 0 24px;max-width:760px;margin:0}.evidence p{margin:12px 0}
footer .wrap{padding-top:32px;padding-bottom:56px}
@media(max-width:900px){.bench{grid-template-columns:1fr}.viz{order:-1}.pair{grid-template-columns:1fr}}
@media(max-width:600px){h1{font-size:32px;line-height:40px}.intro{padding-top:32px}.num{font-size:56px;line-height:72px}button,select,input{min-height:40px}input[type=checkbox]{min-height:0}.after{padding-top:48px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
</style></head>
<body>
<header><div class="wrap"><strong>Wasabi / Ticket Window</strong><nav aria-label="Site"><a href="/">Season view</a><a href="#methods">Evidence</a><button id="csv">Save CSV</button></nav></div></header>
<main>
<div class="wrap">
<div class="intro"><h1>Can fans beat the bots?</h1>
<p class="lede">Watch 1,200 concert seats move from the queue to checkout. Replay the same crowd with a different set of defenses. All purchases are simulated.</p></div>
<div class="bench">
<div>
<form id="controls">
<div class="row"><label>Show <select name="show"><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option></select></label>
<label>Seed <input type="number" name="seed" value="471" min="1" max="999999"></label><button class="primary">Run sale</button></div>
<div id="status" role="status"></div>
<fieldset class="defs"><legend><h2>Defenses to test</h2></legend>
<div class="scroll"><table>
<thead><tr><th scope="col">Defense</th><th scope="col">Bot seats prevented</th><th scope="col">Fan seats gained</th><th scope="col">Fan orders denied</th></tr></thead>
<tbody>
<tr><th scope="row"><label><input type="checkbox" name="batch">Ten second draw</label></th><td>59.2</td><td>+47.15<span class="gain" aria-hidden="true"><i style="left:20%;width:18.9%"></i></span></td><td>0</td></tr>
<tr><th scope="row"><label><input type="checkbox" name="limit" checked>Four seat limit</label></th><td>0</td><td>+0.60<span class="gain" aria-hidden="true"><i style="left:20%;width:.3%"></i></span></td><td>26.65</td></tr>
<tr><th scope="row"><label><input type="checkbox" name="review" checked>Verification</label></th><td>198.4</td><td>+194.25<span class="gain" aria-hidden="true"><i style="left:20%;width:77.7%"></i></span></td><td>1.50</td></tr>
<tr><th scope="row"><label><input type="checkbox" name="short">Short holds</label></th><td>−24</td><td>−48.80<span class="gain" aria-hidden="true"><i class="neg" style="left:.5%;width:19.5%"></i></span></td><td>0</td></tr>
<tr><th scope="row">Limit with verification</th><td>67.7</td><td>+57.10<span class="gain" aria-hidden="true"><i style="left:20%;width:22.8%"></i></span></td><td>26.40</td></tr>
</tbody></table></div>
<p class="muted">Mean of 20 paired seeds at show 6 with the default crowd, from the benchmark in the repository. A negative bot figure means automated buyers bought more seats. Short holds are 20 seconds.</p>
</fieldset>
<p class="muted">The open sale uses arrival order and 60-second holds. Only the test applies the checked rules. Select Run sale after changes.</p>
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
<p class="muted">Demand and bot orders are starting values. Each side learns separately after show 1. Set bot orders to zero to keep only ordinary broker orders and wholesale allocations.</p></details>
</form>
</div>
<section class="viz" aria-labelledby="vh">
<h2 class="sr" id="vh">Seat map replay</h2>
<p class="num" id="big"></p>
<p id="finding" role="status" aria-live="off"></p>
<div class="row spread"><div class="seg" role="group" aria-label="Sale shown on the map"><button id="side0" type="button" aria-pressed="false">Open sale</button><button id="side1" type="button" aria-pressed="true">Test rules</button></div><button id="copy" type="button">Copy run link</button></div>
<div id="maps"></div>
<ul class="key" id="legend" aria-label="Map key"></ul>
<div class="deck"><button id="play" type="button" class="primary">Replay</button><input type="range" min="0" max="184" id="time" value="30" aria-label="Time in the sale"><output id="clock" for="time"></output></div>
<div id="jumps" role="group" aria-label="Jump to a time"></div>
</section>
</div>
</div>
<div class="wrap after">
<h2>What changed by checkout?</h2>
<p class="muted">Public sale only unless stated. Figures compare the test rules with the open sale for the settings above.</p>
<div id="impact"></div>
<details><summary>All measures</summary><div class="pair" id="tables"></div></details>
<details><summary>Show-by-show results</summary><div class="scroll" id="tour"></div></details>
</div>
<div class="wrap order" id="inspect">
<div class="row spread"><h2>Follow an order</h2><div class="row"><label>Seat <input id="seat" type="number" min="1" max="1200" value="1"></label><select id="view" aria-label="Decision filter"><option value="">Seat history</option><option value="deny">Denied fans</option><option value="verify">Verification</option><option value="expired">Expired holds</option><option value="wait">Waitlisted</option><option value="retry">Payment retries</option></select><select id="order" aria-label="Order number" hidden></select></div></div>
<p class="muted">Select a seat on the map or enter a number. The evaluator reveals buyer type after the replay. The gate sees only session activity and shared account signals.</p><div class="pair" id="trail"></div>
<details id="visitor"><summary>Try to buy tickets yourself</summary><p>Choose a block on the map, or enter a block number. Each block has 10 seats. Join at any second in the first 30. Your order enters both replays.</p>
<div class="fields"><label>Block <input id="block" type="number" min="1" max="120" value="12"></label><label>Party size <select id="party"><option>1</option><option selected>2</option><option>3</option><option>4</option></select></label><label>Join at second <input id="join" type="number" min="1" max="30" value="2"></label><label>Checkout seconds <input id="checkout" type="number" min="1" max="75" value="24"></label></div>
<div class="row"><button id="reserve" type="button">Request hold</button><button id="pay" type="button" disabled>Complete checkout</button><button id="leave" type="button" disabled>Leave queue</button></div><p id="receipt" aria-live="polite"></p></details>
</div>
<div class="wrap"><section id="methods" class="evidence"><h2>What each defense tests</h2>
<p><b>Arrival order or a draw.</b> Ten-second groups reduce the value of small timing advantages. Extra entries can still improve a buyer’s odds. The idea comes from <a href="https://doi.org/10.1093/qje/qjv027">Budish, Cramton and Shim’s work on financial exchanges</a>. Our draw uses fixed ticket prices.</p>
<p><b>Shared accounts.</b> Track how many accounts use a payment token or device. A four-seat cap counts paid seats and live holds. It can catch friends sharing a card. <a href="https://www.cs.cmu.edu/~christos/PUBLICATIONS/kdd16-fraudar.pdf">FRAUDAR</a> studies related networks. Our counters are a simpler hypothesis.</p>
<p><b>Extra verification.</b> Two signals trigger a six-second check. We count a reused payment token, three accounts on a device and a quick visit with no selection changes. This is a simulated challenge. See <a href="https://ieeexplore.ieee.org/abstract/document/11542654">ScalpWatch</a> on transaction behavior and <a href="https://www.usenix.org/conference/usenixsecurity24/presentation/liu-yijing">Liu et al.</a> on the ticket-grabbing ecosystem.</p>
<p><b>Hold time.</b> Unpaid carts can block other buyers. Compare 20 and 60 seconds. A shorter window also costs some fans their seats. <a href="https://cheatsheetseries.owasp.org/cheatsheets/Bot_Management_and_Anti-Automation_Cheat_Sheet.html">OWASP’s guidance</a> covers hold expiry.</p>
<p><b>Limits.</b> The model defaults to fan, automated and other broker check pass rates of 96%, 32% and 85%. It assigns 17% of fans longer checkout times. These assumptions are illustrative. Checks cost the entered amount. Hosting and staffing costs are excluded. No live vendor, real identity or real payment is involved.</p>
<p>Presales and contracted tickets are already settled at second zero. Unfilled orders wait up to second 120 for contiguous seats. A missed payment can retry once. After checkout, Wasabi runs returns, broker offers, resale and admission. <a href="https://github.com/quarterback/wasabi">Source and tests</a></p>
</section></div>
</main>
<footer><div class="wrap"><p class="muted">Wasabi simulates ticket sales. No real purchase, identity or payment is involved.</p></div></footer>
<script>
const el=id=>document.getElementById(id),form=el('controls'), colors=['rgba(255,255,255,.38)','#FFE14A','#FF8A5C','#7DF3FF','#C9A7FF','#FFE14A','#FFFFFF'],shapes=['open','circle','square','diamond','ring','ring','circle']
const labels=['Open','Fan','Automated broker','Other broker','Held','Fan return','Scanned']
const names=['Open sale','Test rules'],where=['in the open sale','under the test rules'],marks=['Checkout closed','Returns','48h left','2h left','Doors']
let data,runs,query,frame=30,playing,sequence=0,side=1
const calm=matchMedia('(prefers-reduced-motion: reduce)'),stops=[0,5,10,30,60,120,180,181,184]
const esc=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const fmt=t=>t>=180?marks[t-180]:t===0?'Presale':t+'s'
const count=n=>n==null?'—':n.toLocaleString('en-US')
const usd=n=>n==null?'—':n.toLocaleString('en-US',{style:'currency',currency:'USD'})
el('maps').innerHTML=names.map((name,i)=>'<div class="map" id="map'+i+'"'+(i!==side?' hidden':'')+'><h3 class="sr">'+name+'</h3><canvas id="c'+i+'" width="1100" height="510" role="img" aria-label="'+name+' seating by buyer and hold status"></canvas><div class="spread stat" id="line'+i+'"></div></div>').join('')
el('legend').innerHTML=labels.map((l,i)=>'<li><span class="sw '+shapes[i]+'" style="--c:'+colors[i]+'"></span>'+l+'</li>').join('')
el('jumps').innerHTML=stops.map(t=>'<button type="button" data-time="'+t+'" aria-pressed="false">'+fmt(t)+'</button>').join('')
function dot(g,k,x,y){
 g.fillStyle=g.strokeStyle=colors[k];g.beginPath()
 if(k===0){g.arc(x,y,5,0,7);g.fill()}
 else if(k===2){g.rect(x-7,y-7,14,14);g.fill()}
 else if(k===3){g.moveTo(x,y-9);g.lineTo(x+9,y);g.lineTo(x,y+9);g.lineTo(x-9,y);g.closePath();g.fill()}
 else if(k===4||k===5){g.lineWidth=3;g.arc(x,y,6.2,0,7);g.stroke()}
 else{g.arc(x,y,7.7,0,7);g.fill()}
}
function show(n){side=n;for(const i of [0,1]){el('map'+i).hidden=i!==n;el('side'+i).setAttribute('aria-pressed',i===n)}draw(frame)}
el('side0').onclick=()=>show(0);el('side1').onclick=()=>show(1)
const xy=i=>[18+i%50*20+16*Math.floor(i%50/10),14+Math.floor(i/50)*20+10*Math.floor(i/400)]
function draw(t){
 if(!data)return
 frame=t;el('time').value=t;el('time').setAttribute('aria-valuetext',fmt(t));el('clock').textContent=fmt(t)
 for(const b of el('jumps').children)b.setAttribute('aria-pressed',+b.dataset.time===t)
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
  seats.forEach((k,i)=>{let [x,y]=xy(i);v[k]++;dot(g,k,x,y)
   if(i+1===+el('seat').value){g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(x,y,12,0,7);g.stroke()}})
  let a=t===184?{Scanned:v[6],Empty:1200-v[6]}:{Fans:v[1],Bots:v[2],Other:v[3],Held:v[4]}
  el('line'+j).innerHTML=Object.entries(a).map(([k,n])=>'<div>'+k+' <b>'+count(n)+'</b></div>').join('')
  return {v,botsHeld}
 })
 const pick=totals[side],other=totals[1-side]
 if(t<180){el('big').textContent=count(pick.v[2]);el('finding').textContent='automated seats paid '+(t===0?'at presale':'by second '+t)+' '+where[side]+', against '+count(other.v[2])+' '+where[1-side]+'. '+count(pick.botsHeld)+' more are on hold '+where[side]+'.'}
 else if(t===184){el('big').textContent=count(pick.v[6]);el('finding').textContent='seats scanned at the doors '+where[side]+', against '+count(other.v[6])+' '+where[1-side]+'. Admission totals include resale buyers. A full venue can still have a very different audience.'}
 else{el('big').textContent=count(pick.v[1]);el('finding').textContent='seats held by fans at '+marks[t-180].toLowerCase()+' '+where[side]+', against '+count(other.v[1])+' '+where[1-side]+'.'}
}
function pause(){clearInterval(playing);playing=null;el('play').textContent=calm.matches?'Next step':'Replay'}
pause()
el('play').onclick=()=>{if(calm.matches){pause();const n=stops.find(x=>x>frame);draw(n===undefined?0:n);return}
 if(playing){pause();el('play').textContent='Resume';return}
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
   const path=r.events.filter(e=>e[1]===id).map(e=>fmt(e[0])+' '+esc(e[2])+(e[3]<0?'':' · '+(e[3]+1)+'–'+(e[3]+e[4]))+(e[5]&&e[2]!=='verify'?' ('+esc(e[5])+')':'')).join('<br>')
   log+='<p><b>'+labels[r.kinds[id]]+' #'+id+'</b><br>Accounts on token '+d.payCount+' · on device '+d.deviceCount+'<br>'+d.browseSeconds+'s browsing · '+d.edits+' changes<br>'+esc(d.reasons.join(' · ')||'No flags')+'</p><p>'+path+'</p>'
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
 const m=runs[1].metrics,cost=c.costPerPrevented
 const rows=[['Fan seats won only under the test rules',count(c.gained)],['Fan seats won only in the open sale',count(c.lost)],['Automated seats prevented, net',count(c.prevented)],['Fan orders denied',count(m.fanDenied)],['Orders checked, of them fans',count(m.checks)+', '+count(m.fanChecks)],['Cost of checks',usd(m.checkCost/100)],['Cost per automated seat prevented',cost==null?'No net reduction to price':cost.toFixed(2)+' cents'],['Admitted, open sale then test rules',count(runs[0].metrics.attendance)+' then '+count(m.attendance)]]
 el('impact').innerHTML='<dl>'+rows.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl>'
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
  let t=30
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
