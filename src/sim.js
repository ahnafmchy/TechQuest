// Standalone practice labs. State is kept separate from the course so every
// environment can be reset without losing completed work.
const modes={
  incident:['Incident command','Run the response to a live service outage. Diagnose, mitigate and verify under a simulated clock.','support','3 scenarios'],
  subnet:['Subnet workshop','Find network boundaries and size a host pool. Work with fresh IPv4 assignments on every round.','network','Generated'],
  rest:['Ticket API','Operate a stateful HTTP service. Handle validation, version conflicts and error responses.','api','HTTP console'],
  capacity:['Capacity planner','Buy enough capacity to survive an outage without breaking the monthly budget.','design','Generated'],
  retrieval:['Retrieval bench','Tune a local text search and measure what an assistant would receive as context.','ai','Live index']
}
function labList(){
  return heading('Practice labs','Every sandbox runs on your device. Try a change, see its effects and revise your approach.')+
  `<div class="tabs labtabs">${goBtn('phones',I('phone',16)+'Mobile tickets','soft')}${btn('labTab models','Visual simulators · 12',labTab==='models'?'on':'')}${btn('labTab practice','Workshops · 6',labTab==='practice'?'on':'')}${goBtn('shift',I('clock',16)+(db.shift&&!db.shift.won?' Resume shift':' On-call shift'),'soft')}${goBtn('console',I('terminal',16)+' Open shell','soft')}</div>`+
  (labTab==='models'?studioCards():
  `<div class="pathgrid labs">${goBtn('console',tile(byTrack.get('scripting'))+'<div class="cardinner"><div class="between"><h3>Shell workshop</h3>'+I('right',17)+'</div><p>Explore three virtual machines. Inspect logs, edit files and verify the results.</p><div class="between sub"><span>12 work orders</span><span>'+(db.labs.files||0)+' solved</span></div></div>','pathCard')}${Object.entries(modes).map(([id,[name,desc,key,tag]])=>goBtn('lab/'+id,tile(byTrack.get(key))+`<div class="cardinner"><div class="between"><h3>${name}</h3>${I('right',18)}</div><p>${desc}</p><div class="between sub"><span>${tag}</span><span>${db.labs[id]||0} solved</span></div></div>`,'pathCard')).join('')}</div>
  <details class="panel setting"><summary>Real code workshops in the source package</summary><p>To practice in a native shell or run Python, SQLite and a small MCP server, open the workshops folder in the companion package. Those labs use Python 3.10+ and maintain separate results. No API key is needed.</p></details>`)
}
let labTab='models'
function sandbox(id){
  if(!Object.hasOwn(modes,id))return labList()
  const mode=modes[id]
  return back('labs','Practice labs')+heading(mode[0])+
    ({incident:incidentView,subnet:subnetView,rest:restView,capacity:capacityView,retrieval:retrievalView})[id]()
}
const randomInt=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
function newLab(id,initial){
  if(!db.practice[id]){db.practice[id]=initial();save()}
  return db.practice[id]
}
function labWon(id,state,points=25){
  if(state.won)return
  state.won=true;state.points=points;db.labs[id]=(db.labs[id]||0)+1
  award(points,'labs')
}
function labBanner(s,text='Lab solved'){
  return s.won?`<div class="panel labWin"><div><div class="eyebrow success">${I('ok',18)} ${text} · +${s.points} XP</div></div>${btn('new','New round '+I('arrow',16),'soft')}</div>`:''
}
function labButtons(s,label='Check work',hint=''){
  return `<div class="actions">${s.won?'':btn('test',label,'primary')}${hint?btn('tip',I('lamp',16)+(s.tip?'Hide hint':'Hint'),'textbtn'):''}${s.won?'':btn('newConfirm',I('review',16)+'New round','textbtn')}</div>${s.tip&&hint?'<div class="hint">'+md(hint)+'</div>':''}`
}
function labMessage(s){return s.message?'<p class="'+(s.won?'success':'error')+'" role="status">'+esc(s.message)+'</p>':''}
function progressList(rows){
  return '<div class="checklist">'+rows.map(([ok,text])=>'<div class="flex '+(ok?'success':'')+'">'+I(ok?'ok':'circle',17)+'<span>'+md(text)+'</span></div>').join('')+'</div>'
}
// Use arithmetic instead of signed JS bitwise masks for IPv4.
function subnetStart(){
  const ip=[10,randomInt(1,240),randomInt(1,254),randomInt(1,254)],prefix=randomInt(19,30)
  const step=2**(32-prefix)
  if(ip[3]%step===0)ip[3]++
  if(ip[3]%step===step-1)ip[3]--
  return {ip:ip.join('.'),prefix,answers:['','','','']}
}
const ipv4=n=>[24,16,8,0].map(s=>Math.floor(n/2**s)%256).join('.')
function subnetCalc(s){
  const raw=s.ip.split('.').reduce((n,x)=>n*256+Number(x),0)
  const size=2**(32-s.prefix),base=Math.floor(raw/size)*size
  return [ipv4(base),ipv4(base+size-1),ipv4(2**32-size),String(size-2)]
}
function subnetTest(s){
  const correct=subnetCalc(s)
  s.correct=s.answers.map((x,i)=>x.trim()===correct[i])
  if(s.correct.every(Boolean))labWon('subnet',s)
  else s.message='Check the highlighted fields. The first and last address in each block are reserved in this exercise.'
  if(s.won)s.message='All four boundaries and counts match.'
}
function subnetView(){
  const s=newLab('subnet',subnetStart),answers=subnetCalc(s),host=32-s.prefix
  const n=s.prefix<24?2:3,block=2**(8-s.prefix%8)
  return labBanner(s)+`<div class="twocol"><div class="panel"><div class="eyebrow">Office LAN · IPv4</div><h2 class="metric">${esc(s.ip)}/${s.prefix}</h2>
  <p>Provision a conventional multi-access LAN. Give three dotted-decimal addresses and the number of usable hosts.</p>
  ${['Network address','Broadcast address','Subnet mask','Usable host count'].map((k,i)=>`<label class="${s.correct?s.correct[i]?'success':'error':''}">${k}${s.correct?I(s.correct[i]?'ok':'close',16):''}<input data-field="a${i}" maxlength="30" value="${esc(s.answers[i])}" ${s.won?'readonly':''}></label>`).join('')}${labMessage(s)}
  ${labButtons(s,'Check subnet','There are '+host+' host bits. Block size in octet '+(n+1)+' is '+block+'. Round that octet down to a multiple of '+block+' and zero out later octets.')}</div>
  <div class="panel lesson"><div class="eyebrow">How to solve</div><h3>Read the prefix</h3><p>Every IPv4 address has 32 bits. The slash counts network bits. The mask starts with that many ones, followed by zeros. The remaining bits give 2 to the power of the host bit count addresses.</p>
  <div class="binary">${s.ip.split('.').map((v,i)=>{const x=(+v).toString(2).padStart(8,'0'),k=Math.min(8,Math.max(0,s.prefix-i*8));return '<div><span>'+x.slice(0,k)+'</span>'+x.slice(k)+'</div>'}).join('')}</div>
  <small><span class="accent">Network bits</span> · Host bits</small>
  <h3>Work a smaller example</h3><p>For 192.0.2.78/26, six bits remain. That gives 64 addresses. The block containing 78 starts at 64 and ends at 127. Take out the network and broadcast addresses to get 62 usable hosts. The mask ends in 192, from 128 + 64.</p>
  <details><summary>Walk through this address</summary><p>There are ${host} host bits, giving ${2**host} addresses. Start at ${answers[0]} and add ${2**host-1} for ${answers[1]}. Mask ${answers[2]} leaves ${answers[3]} usable addresses.</p></details>
  </div></div>`
}
function capacityStart(){
  const load=randomInt(14,36)*60,read=randomInt(6,9)*10
  const s={load,read,nodes:2,storage:1,cache:0}
  let optimum=Infinity
  for(let nodes=2;nodes<=14;nodes++)for(let storage=1;storage<=10;storage++)for(let cache=0;cache<=2;cache++){
    const r=capacityStats({...s,nodes,storage,cache});if(r.app&&r.db)optimum=Math.min(optimum,r.cost)
  }
  s.budget=optimum+randomInt(0,1)*10
  return s
}
function capacityStats(s){
  const need=Math.ceil(s.load*1.2),dbNeed=Math.ceil(need*(10000-s.read*[0,50,80][s.cache])/10000)
  const appCap=240*(s.nodes-1),dbCap=300*s.storage
  const cost=45*s.nodes+80*s.storage+[0,90,180][s.cache]
  return {cost,need,dbNeed,appCap,dbCap,app:appCap>=need,db:dbCap>=dbNeed,money:cost<=s.budget}
}
function capacityMetrics(s){
  const r=capacityStats(s)
  return `<h3>Failure drill</h3><p>One app node is offline. Each request makes one database operation unless a read hits the cache.</p>
    ${[['App capacity',r.need,r.appCap,'req/s'],['Database capacity',r.dbNeed,r.dbCap,'ops/s'],['Monthly cost',r.cost,s.budget,'credits']].map(([name,need,limit,u])=>`<div class="meter"><div class="between"><strong>${name}</strong><small>${need} / ${limit} ${u}</small></div>${bar(need,limit,need<=limit?'var(--good)':'var(--danger)')}</div>`).join('')}
    ${progressList([[r.app,'App nodes cover peak + 20% after a failure'],[r.db,'Database handles all misses and writes'],[r.money,'Cost fits the budget']])}`
}
function capacityView(){
  const s=newLab('capacity',capacityStart)
  return labBanner(s)+`<div class="twocol"><section class="panel"><div class="eyebrow">Design review</div><h2 class="metric">${s.load} requests/s</h2><p>${s.read}% reads, ${100-s.read}% writes. Absorb a 20% burst with one app node down. You have <strong>${s.budget} credits</strong> per month.</p>
  ${[['nodes','App nodes',2,14,'240 req/s each · 45 credits'],['storage','Database units',1,10,'300 ops/s each · 80 credits'],['cache','Cache tier',0,2,'Read hit rates 0%, 50%, 80% · 0, 90, 180 credits']].map(([k,title,min,max,detail])=>`<label class="slider"><div class="between">${title}<b id="v${k}">${s[k]}</b></div><input data-field="${k}" type="range" min="${min}" max="${max}" value="${s[k]}" ${s.won?'disabled':''}><small>${detail}</small></label>`).join('')}
  ${labMessage(s)}${labButtons(s,'Run drill','Divide burst traffic by 240, round up and add a spare node. Then try each cache tier with the fewest database units that can cover misses and writes.')}</section>
  <section class="panel"><div id="meters">${capacityMetrics(s)}</div><details><summary>Model assumptions</summary><p>This is a steady-state estimate with even load balancing, linear scaling and a warm, available cache. We round fractional demand up. A real plan also needs cold-cache tests, write contention, latency distributions and independent failure domains.</p></details></section></div>`
}
function restStart(){return {method:'GET',path:'/tickets',etag:'',body:'',rows:[{id:1,title:'No display',status:'open',v:1}],next:2,steps:[false,false,false,false,false],response:'Send a request to inspect the response.'}}
function sendRequest(s){
  const response=(code,content,tag='')=>{
    s.response='HTTP '+code+(tag?'\nETag: "'+tag+'"':'')+(content?'\n\n'+pretty(content):'')
    if(s.steps.every(Boolean))labWon('rest',s,45)
  }
  const err=(code,msg)=>response(code,{error:msg})
  const path=s.path.trim(),method=s.method,match=path.match(/^\/tickets(?:\/(\d+))?$/)
  if(!match)return err(404,'Use /tickets or /tickets/{id}')
  const id=Number(match[1]||0),row=s.rows.find(x=>x.id===id)
  if(match[1]&&!row)return err(404,'Unknown ticket')
  if(method==='GET'){
    if(!id){s.steps[0]=true;return response(200,s.rows)}
    if(id===s.target){s.steps[2]=true;if(s.steps[3]&&row.status==='closed')s.steps[4]=true}
    return response(200,row,row.v)
  }
  if((method==='POST')===!!id)return err(405,'POST to the collection. PATCH a specific ticket.')
  let doc
  try{doc=JSON.parse(s.body)}catch(e){return err(400,'Expected a JSON object. '+e.message)}
  if(!doc||Array.isArray(doc)||typeof doc!=='object')return err(422,'Expected a ticket object')
  if(method==='POST'){
    if(!s.steps[0])return err(409,'Lab prerequisite: list existing tickets first')
    if(typeof doc.title!=='string'||!doc.title.trim()||doc.title.length>70||Object.keys(doc).length!==1)return err(422,'Send only title, a non-empty string up to 70 characters')
    if(s.rows.length>=30)return err(409,'Test collection full. Start a new round.')
    const ticket={id:s.next++,title:doc.title.trim(),status:'open',v:1}
    s.rows.push(ticket)
    if(ticket.title==='VPN timeout'&&!s.target){s.steps[1]=true;s.target=ticket.id}
    return response(201,ticket,ticket.v)
  }
  if(!s.etag.trim())return err(428,'If-Match is required. Copy the quoted ETag from GET.')
  if(s.etag.trim()!=='"'+row.v+'"')return err(412,'Version conflict. GET the latest ticket before retrying.')
  if(!['open','closed'].includes(doc.status)||Object.keys(doc).length!==1)return err(422,'Send only status, either open or closed')
  row.status=doc.status;row.v++
  if(s.target===id&&s.steps[2]&&row.status==='closed')s.steps[3]=true
  return response(200,row,row.v)
}
function restView(){
  const s=newLab('rest',restStart)
  return labBanner(s)+`<div class="questGrid"><div class="panel lesson"><div class="eyebrow">Support API · local simulation</div><h3>Close a ticket safely</h3>
  ${progressList(['GET the ticket collection','POST a new ticket titled “VPN timeout”','GET that ticket by ID'+(s.target?' ('+s.target+')':''),'PATCH it closed with a matching ETag','GET it again to verify the change'].map((x,i)=>[s.steps[i],x]))}
  <h3>Service contract</h3><p>The collection lives at <code>/tickets</code>. Add an ID such as <code>/1</code> for a single resource. POST accepts a JSON object with only a <code>title</code> string. The server assigns an ID, open status and version.</p>
  <p>To PATCH, send only the <code>status</code> property with <code>open</code> or <code>closed</code>. The If-Match header must hold the quoted current version. Try sending an old version after a successful change. A 412 protects the newer update.</p>
  <small>GET ignores the body. This fictional service uses a training prerequisite and holds at most 30 tickets.</small></div>
  <div class="panel"><fieldset ${s.won?'disabled':''}><div class="flex req"><select aria-label="Method" data-field="method">${['GET','POST','PATCH'].map(v=>'<option '+(s.method===v?'selected':'')+'>'+v+'</option>').join('')}</select><input data-field="path" aria-label="Path" value="${esc(s.path)}" maxlength="100"></div>
  <label>If-Match · PATCH only<input ${s.method!=='PATCH'?'disabled':''} data-field="etag" maxlength="40" placeholder='e.g. "3"' value="${esc(s.etag)}"></label>
  <label>JSON body<textarea data-field="body" spellcheck="false" maxlength="3000" rows="4" placeholder='{"title": "No display"}'>${esc(s.body)}</textarea></label></fieldset>
  ${labButtons(s,'Send request','After creating the ticket, read its ID from the response and GET /tickets/ID. Copy the ETag, including quotes, into If-Match and send {"status":"closed"} using PATCH.')}
  <pre role="status">${esc(s.response)}</pre></div></div>`
}
// Incident drills use a deterministic clock. Every operation has a cost,
// actions change service state, and mitigation requires supporting evidence.
const incidents=[
 {title:'Checkout outage',alert:'Checkout returns 503 for 40% of purchases after a release. The status page is still green.',limit:14,
 observations:[
 ['Break down errors by release',2,'v42: 4,000 requests, 4,000 errors. v41: 6,000 requests, 0 errors. Both versions are present in each zone.'],
 ['Read failed request traces',2,'v42 span: currency service URL is empty. v41 span: 32 ms, 200 OK. Database latency 4 ms.'],
 ['Audit the change',3,'At 14:02 the deployment switched the variable to FX_URL. Only v41 uses the configured name. No schema migrations. The previous fleet can serve 120% of current traffic.'],
 ['Check zone health',2,'Normal CPU and network, no regional service notices.'],
 ['Inspect pool limits',2,'Active connections 31/180. No waiters. No slow queries.']],
 repairs:[
 ['Add two v42 instances',3,[],false,'Extra capacity reproduces the same error. The rollout controller reverts your scale change.'],
 ['Send traffic to v41 and pause rollout',3,[0,2],true,'Rollback complete. v41 has the expected configuration. Monitor the error budget.'],
 ['Redirect traffic to another zone',4,[],false,'Both versions run in every zone. The measured error ratio stays at 40%. Traffic is rebalanced.']],
 verification:'Synthetic purchases succeed in all zones. Five-minute sample: 0.03% errors. No duplicate charges.',
 post:'The new release expected a renamed variable. Add a startup check for the required setting, gate traffic on a purchase canary, and assign an owner for the rollout guard.'},
 {title:'Branch offline',alert:'The branch office lost access to the inventory app after a VPN policy update. Headquarters can still sign in.',limit:16,
 observations:[
 ['Compare DNS from both sites',2,'Both resolvers return 10.44.8.20 for stock.corp.example. The service inventory confirms this address.'],
 ['Inspect a branch route',2,'Branch 10.44.8.20 → default WAN. Headquarters 10.44.8.20 → internal gateway. Branch VPN is connected.'],
 ['Check the identity provider',2,'Sign-ins from headquarters complete normally. No new inventory authentication requests from the branch.'],
 ['Compare the policy revisions',3,'Revision 82 advertised 10.44.8.0/24. Revision 83 dropped it. This was the only change. Revision 82 remains approved.'],
 ['Trace a request from headquarters',1,'TLS and the application health probe both succeed from headquarters.']],
 repairs:[
 ['Restore the approved tunnel route',4,[1,3],true,'The versioned policy now advertises the inventory subnet through the VPN. Branch clients have refreshed.'],
 ['Refresh the branch DNS cache',1,[],false,'The cached and fresh records agree. Application requests still time out.'],
 ['Restart the inventory app',5,[],false,'A healthy backend restarts. Branch clients still cannot reach it. Headquarters briefly loses service.']],
 verification:'A branch request follows the tunnel and a test inventory read succeeds. Headquarters remains healthy.',
 post:'The policy update dropped an internal route. Add a prefix diff and a probe from each office to the policy rollout checklist. Validate where the affected users sit.'},
 {title:'Queue at midnight',alert:'A reporting worker backlog is growing and interactive requests are timing out. No release is in progress.',limit:15,
 observations:[
 ['Inspect job retries',2,'A backfill started at midnight. The new queue has 140 workers with no rate cap. The normal nightly job uses 12.'],
 ['Read application traces',2,'p95 pool wait 8.2 seconds. Database execution p95 stays at 18 ms. The timeout happens while acquiring a connection.'],
 ['Check network errors',2,'Packet loss 0.01%, unchanged from last week. Both zones show the same delays.'],
 ['Inspect database sessions',2,'All 150 sessions are occupied. The dashboard shows 138 from the backfill and 12 from the API. CPU and memory have room.'],
 ['Read the backfill runbook',1,'The job checkpoints each page and resumes safely. Approved concurrency during peak demand: 10. The API needs at least 60 sessions.']],
 repairs:[
 ['Double worker concurrency',4,[],false,'More workers queue for the same sessions. The scheduler reverts the change. Interactive calls still time out.'],
 ['Extend the API timeout',3,[],false,'More in-flight requests accumulate. No connections are released. The timeout change has been reverted.'],
 ['Drain and resume the job at 10 workers',3,[3,4],true,'Workers finish their current page. The queue resumes at a controlled rate, releasing capacity for the API.']],
 verification:'Pool wait p95 is below 20 ms, synthetic requests succeed, and the checkpoint advances with no lost pages.',
 post:'Unbounded concurrency exhausted a shared dependency. Give background jobs their own pool budget, alert on acquisition latency, and test the limits under replay traffic.'}
]
function incidentStart(index=0){return {index,time:0,ack:false,stable:false,seen:[],log:[],failed:0}}
function incidentAction(s,what,index){
  if(s.won)return
  const c=incidents[s.index]
  function add(cost,key,text){s.time+=cost;s.log.unshift([s.time,key,text]);s.log.length=Math.min(40,s.log.length)}
  if(what==='ack'&&!s.ack){s.ack=true;add(1,'Incident declared','You lead response. A teammate owns stakeholder updates. The status page now reflects impact.')}
  if(what==='check'&&!s.stable&&!s.seen.includes(index)){
    const [title,cost,out]=c.observations[index];s.seen.push(index);add(cost,title,out)
  }
  if(what==='repair'&&!s.stable){
    const [title,cost,needs,ok,out]=c.repairs[index]
    if(!s.ack)return add(1,'Coordination needed','Declare the incident before applying a change.')
    if(needs.some(v=>!s.seen.includes(v)))return add(1,'Change held','The lead needs supporting evidence. Check '+needs.filter(v=>!s.seen.includes(v)).map(v=>c.observations[v][0].toLowerCase()).join(' and ')+'.')
    s.stable=ok;if(!ok)s.failed++
    add(cost,title,out)
  }
  if(what==='verify'){
    add(3,'Run end-to-end checks',s.stable?c.verification:'The impacted workflow still fails. Check which users and versions are affected.')
    if(s.stable)labWon('incident',s,s.time<=c.limit&&s.failed===0?75:40)
  }
}
function incidentView(){
  const s=newLab('incident',incidentStart),c=incidents[s.index]
  const action=(what,title,cost,i='')=>btn('incident '+what+' '+i,'<span class="grow">'+esc(title)+'</span><small>+'+cost+'m</small>','rowpick')
  return labBanner(s,'Service restored')+`<div class="between"><div class="eyebrow">${I('activity')} Drill ${s.index+1} / ${incidents.length}</div>${btn('changeScenario','Choose scenario','textbtn')}</div>
  <div class="panel alert"><div class="between"><h2>${c.title}</h2><span class="tag ${s.time>c.limit?'error':'gold'}">${s.time} / ${c.limit} min</span></div><p>${c.alert}</p><small>Simulated time advances only on action. Declare, gather evidence, mitigate and verify. Recover inside the target with no failed changes for 75 XP. Other recoveries earn 40 XP.</small></div>
  <div class="twocol"><section class="panel ops">${s.won?`<h3>Post-incident review</h3><p>${c.post}</p><p>${s.time} simulated minutes · ${s.failed} unsuccessful changes</p>${btn('report','Save incident report','soft')}`:`
  <h3>Response</h3>${s.ack?'<p class="success">Incident declared · updates assigned</p>':action('ack','Declare incident and assign roles',1)}
  ${s.stable?'<p class="success">Mitigation applied. Verify service health.</p>':'<h3>Investigate</h3>'+c.observations.map(([t,m],i)=>s.seen.includes(i)?'<small class="success">'+I('check',14)+' '+esc(t)+'</small>':action('check',t,m,i)).join('')+'<h3>Mitigate</h3>'+c.repairs.map(([t,m],i)=>action('repair',t,m,i)).join('')}
  <h3>Verify</h3>${action('verify','Run end-to-end checks',3)}`}</section>
  <section class="panel timeline"><h3>Incident timeline</h3>${s.log.map(([time,key,out])=>`<div><small>T+${time}m · ${esc(key)}</small><p>${esc(out)}</p></div>`).join('')}<div><small>T+0m · Alert received</small><p>${esc(c.alert)}</p></div></section></div>`
}
// Sparse retrieval over the actual field guide. TF-IDF with optional title weight.
const benchmarks=[
 ['Find the two Docker lessons on images and build layers.',['docker-local','build-cache'],'Docker Dockerfile'],
 ['Find the lessons about moving Terraform resources and previewing changes.',['tf-moved','terraform-first-plan'],'Terraform resource'],
 ['Find the lessons on SCIM suspension and the sessions left behind.',['scim-suspend','session-tail'],'SCIM sessions'],
 ['Find the two lessons on RAG evidence and evaluation.',['ai-grounding','ai-retrieval-eval'],'RAG']
]
let retrievalIndex
const tokenize=s=>s.toLowerCase().match(/[a-z0-9]+/g)||[]
function retrievalStart(i=randomInt(0,benchmarks.length-1)){return {i,query:'',k:3,weight:2}}
function retrieve(s){
  const terms=[...new Set(tokenize(s.query))]
  retrievalIndex??=quests.filter(q=>q.lab.type!=='case').map(q=>({q,head:tokenize(q.title+' '+q.topic),body:tokenize(q.lesson.join(' ')+' '+q.debrief)}))
  const docs=retrievalIndex.map(d=>({...d,score:0}))
  for(let term of terms){
    const hits=docs.filter(d=>d.head.includes(term)||d.body.includes(term))
    const idf=1+Math.log((docs.length+1)/(hits.length+1))
    for(let d of hits){
      const freq=d.body.filter(x=>x===term).length+s.weight*d.head.filter(x=>x===term).length
      d.score+=Math.log(1+freq)*idf
    }
  }
  const top=docs.filter(d=>d.score>0).sort((a,b)=>b.score-a.score).slice(0,s.k)
  const targets=benchmarks[s.i][1]
  const hits=top.filter(d=>targets.includes(d.q.id)).length
  return {top,hits,precision:hits/s.k,recall:hits/targets.length}
}
function retrievalView(){
  const s=newLab('retrieval',retrievalStart),[goal,targets,hint]=benchmarks[s.i],r=retrieve(s)
  return labBanner(s)+`<div class="twocol"><section class="panel lesson"><div class="eyebrow">Search evaluation</div><h3>${goal}</h3><p>Return both target documents with at least 66% precision. Tune the query, context size and title weight.</p>
    <label>Query<input data-field="query" value="${esc(s.query)}" maxlength="160" placeholder="Search the index" ${s.won?'disabled':''}></label>
    <label>Context slots (k)<select data-field="k" ${s.won?'disabled':''}>${[1,2,3,4,5,6].map(k=>'<option '+(s.k===k?'selected':'')+'>'+k+'</option>').join('')}</select></label>
    <label>Title and topic weight<select data-field="weight" ${s.won?'disabled':''}>${[1,2,5,10,20].map(k=>'<option '+(s.weight===k?'selected':'')+'>'+k+'</option>').join('')}</select></label>
    ${labMessage(s)}${labButtons(s,'Evaluate results','Try “'+hint+'” and give the title and topic more weight. Use two or three context slots.')}
    <details><summary>How ranking works</summary><p>The index splits English text into lowercase words. A match scores more when a term is repeated in the document or occurs in fewer documents. The title multiplier boosts matches there before log scaling. This is lexical retrieval without embeddings or generation.</p></details>
  </section><section class="panel"><div id="ranked">${ranking(s,r)}</div></section></div>`
}
function ranking(s,r){
  const targets=benchmarks[s.i][1]
  return `<div class="eyebrow">Live results</div><h3 class="metric">${Math.round(r.precision*100)}% precision · ${Math.round(r.recall*100)}% recall</h3><p>Precision@k is relevant hits divided by k. Recall is relevant hits divided by the two expected documents. Empty slots count as misses.</p>
  ${r.top.map(({q,score})=>`<details><summary class="${targets.includes(q.id)?'success':''}">${esc(q.title)}</summary><small>${esc(q.topic)} · score ${score.toFixed(2)}</small><p>${md(q.debrief)}</p></details>`).join('')||'<small>Enter a query to rank the original 120 lessons.</small>'}`
}
function practiceInput(el){
  const key=el.dataset.field,s=db.practice[arg]
  if(!key||!s||s.won)return
  if(arg==='subnet'){s.answers[Number(key[1])]=el.value;delete s.correct;const label=el.closest('label');label.classList.remove('error','success');label.querySelector('svg')?.remove()}
  else if(arg==='capacity'||arg==='retrieval'&&key!=='query')s[key]=Number(el.value)
  else s[key]=el.value
  if(s.message){delete s.message;const m=$('.error[role=status]');if(m)m.remove()}
  if(arg==='rest'&&key==='method')$('[data-field=etag]').disabled=s.method!=='PATCH'
  if(arg==='capacity'){$('#v'+key).textContent=s[key];$('#meters').innerHTML=capacityMetrics(s)}
  if(arg==='retrieval')$('#ranked').innerHTML=ranking(s,retrieve(s))
  scheduleSave()
}
function practiceAction(op,a,b,target){
  const s=db.practice[arg]
  if(route!=='lab'||!s)return
  if(op==='changeScenario'){
    pop('Choose a scenario','<p>Starting a scenario replaces your current incident timeline.</p>'+incidents.map((c,i)=>btn('scenario '+i,esc(c.title)+'<span class="spacer"></span>'+I('right',17),'rowpick')).join(''));return
  }
  if(op==='newConfirm'){confirmAction('Start a new round?','Your current attempt will be replaced. Completed labs and XP stay on your profile.','new','New round');return}
  if(op==='new'||op==='scenario'){
    modal.close();delete db.practice[arg]
    if(arg==='incident')db.practice[arg]=incidentStart(op==='scenario'?Number(a):(s.index+1)%incidents.length)
    if(arg==='retrieval')db.practice[arg]=retrievalStart((s.i+1)%benchmarks.length)
    save();render();return
  }
  if(op==='report'&&arg==='incident'){
    const c=incidents[s.index]
    download('Incident-'+day()+'.md','# '+c.title+'\n\n'+c.alert+'\n\n'+s.log.slice().reverse().map(([t,k,x])=>'- T+'+t+'m **'+k+'** — '+x).join('\n')+'\n\n## Follow-up\n\n'+c.post+'\n','text/markdown');return
  }
  if(op==='tip')s.tip=!s.tip
  if(op==='incident')incidentAction(s,a,Number(b))
  if(op==='test'&&!s.won){
    if(arg==='subnet')subnetTest(s)
    if(arg==='rest')sendRequest(s)
    if(arg==='capacity'){
      let r=capacityStats(s)
      if(r.app&&r.db&&r.money){labWon(arg,s,35);s.message='Capacity and cost checks passed.'}
      else s.message='Check the red gauges. Adjust the design and try again.'
    }
    if(arg==='retrieval'){
      const r=retrieve(s)
      if(r.precision>=.66&&r.recall===1){labWon(arg,s,30);s.message='Both relevant documents fit the context budget.'}
      else s.message='Check the relevant hits in green. Aim for both documents in two or three slots.'
    }
  }
  save();render(!s.won)
  if(op==='tip'&&s.tip)$('.hint')?.scrollIntoView({block:'nearest'})
}
function validatePractice(d){
  const number=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max
  const str=x=>typeof x==='string',arr=(x,n)=>Array.isArray(x)&&x.length===n
  for(const [id,s] of Object.entries(d.practice)){
    let ok=s&&typeof s==='object'&&!Array.isArray(s)&&Object.hasOwn(modes,id)
    if(!ok)throw Error()
    if(s.won)ok=number(s.points,0,75)
    if(id==='incident')ok&&=number(s.index,0,incidents.length-1)&&number(s.time,0,1000000)&&number(s.failed,0,1000000)&&Array.isArray(s.seen)&&Array.isArray(s.log)&&s.log.every(x=>arr(x,3)&&number(x[0],0,1000000)&&str(x[1])&&str(x[2]))
    if(id==='rest')ok&&=arr(s.steps,5)&&Array.isArray(s.rows)&&s.rows.length<=30&&s.rows.every(x=>x&&number(x.id,1,30)&&str(x.title)&&str(x.status)&&number(x.v,1,1000000))&&[s.method,s.path,s.etag,s.body,s.response].every(str)&&number(s.next,2,31)&&['GET','POST','PATCH'].includes(s.method)&&(!s.target||number(s.target,1,30)&&s.rows.some(row=>row.id===s.target))
    if(id==='capacity')ok&&=number(s.load,1,3000)&&number(s.read,0,100)&&number(s.budget,1,2000)&&number(s.nodes,2,14)&&number(s.storage,1,10)&&number(s.cache,0,2)
    if(id==='subnet')ok&&=str(s.ip)&&/^10(\.\d{1,3}){3}$/.test(s.ip)&&s.ip.split('.').every(v=>Number(v)<=255)&&number(s.prefix,19,30)&&arr(s.answers,4)&&s.answers.every(str)
    if(id==='retrieval')ok&&=str(s.query)&&s.query.length<=160&&number(s.i,0,benchmarks.length-1)&&number(s.k,1,6)&&number(s.weight,1,20)
    if(!ok)throw Error('Invalid lab')
  }
}
