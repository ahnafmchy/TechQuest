// Each simulation is a pure replay of a seeded environment and a short
// sequence of operations. This keeps undo and portable profile saves small.
const studios=[]
function studio(track,name,intro,tip,lesson,simulate){
 studios.push({track,name,intro,tip,lesson,simulate})
}
const studioOp=(id,title,on=false,extra='')=>btn('sim '+id,title,'toggle '+(on?'chosen ':'')+extra)
const studioTiles=(items,cols=2)=>`<div class="simTiles" style="--cols:${cols}">${items.join('')}</div>`
const studioMetric=(label,value,tone='')=>`<div class="simMetric"><small>${label}</small><strong class="${tone}">${value}</strong></div>`
const meter=(label,n,max,high=false)=>`<div class="meter"><div class="between"><strong>${label}</strong><small>${n} / ${max}</small></div>${bar(n,Math.max(max,1),(high?n>=max:n<=max)?'var(--good)':'var(--danger)')}</div>`
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const toggleList=(moves,prefix,n)=>seq(n,i=>moves.filter(k=>k===prefix+i).length%2===1)
const choiceAt=(moves,prefix,def)=>Number(moves.slice().reverse().find(k=>k.startsWith(prefix))?.slice(prefix.length)??def)
function adjuster(title,key,n,min,max){
 return `<div class="stepper"><span class="grow">${title}</span>${btn('sim '+key+Math.max(min,n-1),'−','soft','Decrease '+title)}<b>${n}</b>${btn('sim '+key+Math.min(max,n+1),'+','soft','Increase '+title)}</div>`
}
function metricChart(data,limit,label){
 const mx=Math.max(1,limit,...data),x=i=>28+430*i/(Math.max(1,data.length-1)),y=n=>150-121*n/mx
 const path=data.map((v,i)=>x(i)+','+y(v)).join(' ')
 return `<svg role="img" aria-label="${esc(label)}" class="simChart" viewBox="0 0 490 182">
 ${seq(5,i=>`<line x1="25" x2="468" y1="${30+i*30}" y2="${30+i*30}" stroke="#32384c"/>`).join('')}
 <path d="M28,150 L${path} L458,150Z" fill="#67c9ff15"/>
 <polyline points="${path}" fill="none" stroke="#81caff" stroke-width="3"/>
 <path d="M25 ${y(limit)}h443" stroke="#ff9559" stroke-width="2" stroke-dasharray="5 5"/>
 ${data.map((n,i)=>`<circle r="4" cx="${x(i)}" cy="${y(n)}" fill="${n>limit?'#ff9279':'#8ad7ff'}"/><text x="${x(i)}" y="${y(n)-10}">${n}</text><text x="${x(i)}" y="172">${i+1}</text>`).join('')}</svg>`
}
function studioResult(view,control,criteria,trace=''){
 return {view,control,criteria,trace,ok:criteria.every(([v])=>v)}
}
function simState(st,run){return st.simulate(run.seed,run.moves)}
function newSimulation(seed=randomInt(1,99999)){return {seed,moves:[],won:false,hint:false}}
function studioCards(){
 return `<div class="pathgrid labs">${studios.map(st=>{
   const t=byTrack.get(st.track)
   return goBtn('studio/'+st.track,tile(t)+`<div class="cardinner"><div class="between"><h3>${st.name}</h3>${I('right',17)}</div><p>${st.intro}</p><div class="between sub"><span>${esc(t.title)}</span><span>${db.labs['sim-'+st.track]||0} solved</span></div></div>`,'pathCard')
 }).join('')}</div>`
}
function validateStudios(d){
 d.studios??={}
 if(!d.studios||typeof d.studios!=='object'||Array.isArray(d.studios))throw Error('Invalid studio state')
 for(const [id,r] of Object.entries(d.studios)){
   const st=studios.find(x=>x.track===id)
   if(!st||!r||!Number.isInteger(r.seed)||r.seed<1||r.seed>99999||typeof r.won!=='boolean'||!Array.isArray(r.moves)||r.moves.length>128||r.moves.some(m=>typeof m!=='string'||!/^[a-z][a-z0-9]{0,12}$/.test(m)))throw Error('Invalid simulation')
   // Reject actions outside the engine's offered controls for this exact round.
   const check=newSimulation(r.seed)
   for(const m of r.moves){
     const model=simState(st,check)
     if(!(model.view+model.control).includes('data-act="sim '+m+'"'))throw Error('Unknown action')
     check.moves.push(m)
   }
   if(r.won&&!simState(st,r).ok)throw Error('Invalid result')
 }
}
function studioView(){
 const st=studios.find(x=>x.track===arg)
 if(!st)return labList()
 const r=db.studios[arg]??=newSimulation(),model=simState(st,r)
 const header=`<div class="between">${back('labs','Practice labs')}${goBtn('path/'+arg,esc(byTrack.get(arg).title)+I('arrow',15),'textbtn')}</div>
 <div class="heading"><div class="flex sub">${goBtn('chapter/'+arg+'/tour',I('book',16)+'Guided tour','textbtn accent')}<span class="tag">Simulation ${String(r.seed).padStart(5,'0')}</span>${r.moves.length} actions</div><h1>${st.name}</h1><p>${st.intro}</p></div>`
 return header+`<div class="between simToolbar"><div class="flex">${r.won?'<strong class="success">'+I('ok',19)+' Verified · +60 XP</strong>':btn('simundo',I('back',16)+'Undo','textbtn')+btn('simreset',I('review',16)+'Retry','textbtn')}</div>
 ${btn('simnew','New round '+I('arrow',16),'textbtn accent')}</div>
 <div class="simGrid">
 <section class="panel simModel"><div class="eyebrow">${I('activity',15)} Live model</div><fieldset ${r.won?'disabled':''}>${model.view}</fieldset>
 ${model.trace?'<div class="trace">'+model.trace+'</div>':''}</section>
 <section class="panel simControl"><h3>Controls</h3><fieldset ${r.won?'disabled':''}>${model.control}</fieldset>
 <h3>Acceptance checks</h3>${progressList(model.criteria)}
 ${r.won?'<div class="hint">'+md(st.lesson)+'</div><div class="actions">'+btn('simnew','Try another round','primary')+'</div>':`<div class="actions">${btn('simtest',I('play',16,true)+'Verify result','primary')}${btn('simhint',I('lamp',16)+(r.hint?'Hide hint':'Hint'),'textbtn')}</div>${r.hint?'<div class="hint">'+md(st.tip)+'</div>':''}`}
 </section></div>`
}
function studioAction(op,a){
 const st=studios.find(x=>x.track===arg),r=db.studios[arg]
 if(!r||!st)return
 if(op==='simnew'&&!r.won&&r.moves.length){confirmAction('New round?','This will replace the current simulation. Earlier wins stay on your profile.','simreplace','New round');return}
 if(op==='simnew'||op==='simreplace'){modal.close();db.studios[arg]=newSimulation();save();render(true);return}
 if(r.won)return
 if(op==='simundo')r.moves.pop()
 if(op==='simreset')r.moves=[]
 if(op==='simhint')r.hint=!r.hint
 if(op==='sim'){
   if(r.moves.length>=128){toast('Round full. Retry to begin again.');return}
   if(!Object.values(simState(st,r)).slice(0,2).join('').includes('data-act="sim '+a+'"'))return
   r.moves.push(a)
 }
 if(op==='simtest'){
   const model=simState(st,r)
   if(!model.ok){toast('Still open · '+model.criteria.find(x=>!x[0])[1]);return}
   labWon('sim-'+arg,r,60);toast('Simulation solved · +60 XP')
 }
 save();render(true)
 if(op==='sim')$$('[data-act]').find(x=>x.dataset.act==='sim '+a)?.focus({preventScroll:true})
}
studio('systems','Patch windows','Patch six hosts in two waves. Every service must stay online, and the maintenance window has a strict limit.',
 'Split every replica pair across waves. Balance the slower restarts between A and B.',
 'Treat the node count and recovery time as separate constraints. Before starting the next wave in production, verify readiness and exercise a real request.',
 (seed,moves)=>{
 const times=[3+seed%5,8,4,7+(seed%3),5,6],picks=toggleList(moves,'n',6)
 const rotated=seq(6,i=>[0,2,4,1,3,5][(i+seed)%6])
 const loads=[0,0],sets=[new Set(),new Set()],names=['Directory','Print','Files']
 const cards=rotated.map((j,i)=>{
   const group=Math.floor(j/2),wave=+picks[i]
   loads[wave]+=times[j];sets[wave].add(group)
   return studioOp('n'+i,I('monitor',21)+'<b>'+names[group]+' '+(1+j%2)+'</b><small>'+times[j]+' min · Wave '+(wave?'B':'A')+'</small>',wave,'nodeBtn')
 })
 const max=Math.ceil(times.reduce((a,b)=>a+b)/2)+2
 return studioResult('<h2>Maintenance roster</h2><p>Each tile switches one host between waves. Hosts in a wave are drained together, then patched serially.</p>'+studioTiles(cards,3)+meter('Wave A · minutes',loads[0],max)+meter('Wave B · minutes',loads[1],max),
 '<p>Click a host to move it. Leave one replica per service outside each wave. The other wave must return to service first.</p>',
 [[sets.every(set=>set.size===3),'Exactly one host per service in each wave'],[Math.max(...loads)<=max,'Both waves finish within '+max+' minutes']])
})
studio('network','Routing table','Route office and private service traffic through the correct gateways. Preserve public access and isolate a legacy subnet.',
 'Test each destination individually. A more specific prefix wins over a less specific prefix, regardless of insertion order.',
 'Longest-prefix selection lets a narrow exception override a broad route. Repeat the exercise with a different address block and confirm both positive and negative controls.',
 (seed,moves)=>{
 const x=10+seed%180,y=2+seed%60,block='10.'+x+'.',rules=[['0.0.0.0/0','WAN'],['10.0.0.0/8','VPN'],[block+'0.0/16','Office'],[block+y+'.0/24','VPN'],[block+(y+1)+'.0/24','Drop'],[block+y+'.0/25','Office']]
 const dest=[['Web','192.0.2.11','WAN',[0]],['Remote','10.200.1.2','VPN',[1,0]],['Printer',block+'90.8','Office',[2,1,0]],['Private',block+y+'.7','VPN',[5,3,2,1,0]],['Legacy',block+(y+1)+'.6','Drop',[4,2,1,0]]]
 const enabled=toggleList(moves,'r',6).map((v,i)=>[0,2,5].includes(i)?!v:v)
 const path=dest.map(([label,ip,want,order])=>rules[order.find(j=>enabled[j])]?.[1]||'No route')
 const graph=`<svg class="simChart netmap" viewBox="0 0 496 276" role="img" aria-label="Route lookup by destination">${dest.map(([label,ip,want],i)=>{
 const y=28+54*i,ok=path[i]===want,c=ok?'#70deb5':'#f59477'
 return `<path d="M96 137 C155 137 128 ${y} 201 ${y} H396" stroke="${c}" fill="none" stroke-width="1.8"/><rect x="174" y="${y-21}" width="164" height="42" rx="8" fill="#232a3b"/><text x="256" y="${y-3}">${label} · ${ip}</text><text x="256" y="${y+13}" class="vizSmall">target ${want}</text><rect x="384" y="${y-16}" width="102" height="32" rx="7" fill="#121622" stroke="${c}"/><text x="435" y="${y+5}">${path[i]}</text>`
 }).join('')}<rect x="8" y="116" width="96" height="42" rx="8" fill="#433433"/><text x="56" y="142">Router</text></svg>`
 return studioResult('<h2>Forwarding paths</h2>'+graph+'<p>The longest matching prefix determines the next hop. Green paths reach the requested gateway. The legacy segment requires an explicit drop rule.</p>',
 '<p>Toggle static routes. All candidate addresses are IPv4.</p>'+rules.map(([cidr,hop],i)=>studioOp('r'+i,I(enabled[i]?'ok':'circle',15)+'<span class="grow">'+cidr+'</span>'+hop,enabled[i],'wide')).join(''),
 [[path.every((v,i)=>v===dest[i][2]),'All five probes match their required destinations'],[enabled.filter(Boolean).length<=5,'Use no more than five active routes']])
})
studio('identity','Access matrix','Set role memberships for a rotating help desk. Meet every requested entitlement while respecting a temporary access restriction.',
 'The third permission belongs to reviewers. Combine it with support only for the engineer on call. Deny overrides an allow.',
 'Review effective access after applying group membership. A policy simulator needs to model inheritance, explicit denials and the actions that must remain unavailable.',
 (seed,moves)=>{
 const users=['Avery','Bo','Kai'],roles=['Reader','Support','Audit','Admin'],bits=[1,3,4,15],want=users.map((_,i)=>[1,3,7][(i+seed)%3])
 const locked=want.indexOf(7),p=toggleList(moves,'a',12),deny=!moves.includes('lift')
 const result=users.map((u,i)=>bits.reduce((mask,v,j)=>mask|(p[i*4+j]?v:0),0)&(i===locked&&deny?11:15))
 const table=`<div class="simTable"><table><thead><tr><th>Staff</th>${['Read','Edit','Audit','Delete'].map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${users.map((u,i)=>'<tr><th>'+u+'</th>'+bits.map((_,j)=>{const bit=1<<j;return '<td class="'+((want[i]&bit)===(result[i]&bit)?'success':'error')+'">'+(result[i]&bit?'Allow':'—')+'</td>'}).join('')+'</tr>').join('')}</tbody></table></div>`
 return studioResult('<h2>Effective access</h2>'+table+want.map((v,i)=>'<p><strong>'+users[i]+'</strong> needs '+(v===1?'read only':v===3?'read and edit':'read, edit and audit')+'.</p>').join('')+'<small>Reader grants read. Support adds edit to read. Audit grants only audit. Admin grants all four actions. An expired temporary policy denies '+users[locked]+' the audit action.</small>',
 users.map((u,i)=>'<h4>'+u+'</h4><div class="chiprow">'+roles.map((role,j)=>studioOp('a'+(i*4+j),role,p[i*4+j])).join('')+'</div>').join('')+(deny?studioOp('lift','Retire expired deny'):'<small>Expired deny removed</small>'),
 [[result.every((v,i)=>v===want[i]),'Every permission matches the required matrix'],[p.filter(Boolean).length===4,'Use exactly four role assignments'],[!deny,'Retire only the expired policy']])
})
studio('support','Dispatch desk','Assign four tickets to two technicians. Account for skill differences, service deadlines and time already committed.',
 'Each column is a technician. Compare finish times for the short urgent jobs before scheduling the longer investigations.',
 'These are non-preemptive jobs. A useful handoff includes the owner, expected time to restore and the next update. Queuing a long job can delay several short ones.',
 (seed,moves)=>{
 const tasks=[['VPN down',3,7,4],['Email loop',6,3,5],['New device',8,6,10],['Print jam',4,9,9]].map(([t,a,b,c])=>[t,a,b,c+(seed%2)])
 const order=seq(4,i=>(i+seed)%4),loads=[0,0],done=[],placed=[]
 for(const op of moves){
   const task=+op[1],worker=+op[2]
   if(done.includes(task))continue
   done.push(task);const start=loads[worker];loads[worker]+=tasks[task][worker+1];placed.push([task,worker,start,loads[worker]])
 }
 const lanes=seq(2,k=>'<h4>'+['Lee','Sam'][k]+' · '+loads[k]+' min</h4><div class="lane">'+placed.filter(x=>x[1]===k).map(([i,_,from,to])=>'<div style="flex:'+ (to-from)+'" class="'+(to<=tasks[i][3]?'green':'red')+'">'+tasks[i][0]+'<small>'+from+'–'+to+' min</small></div>').join('')+'</div>').join('')
 return studioResult('<h2>Dispatch timeline</h2>'+lanes+'<p>Both technicians start at minute zero. Each assignment goes to the end of that technician’s queue. Deadlines refer to completion.</p>',
 order.map(i=>done.includes(i)?'<small class="success">'+I('ok',14)+' '+tasks[i][0]+'</small>':'<h4>'+tasks[i][0]+' · due '+tasks[i][3]+'m</h4>'+studioTiles(seq(2,k=>studioOp('d'+i+k,['Lee','Sam'][k]+' · '+tasks[i][1+k]+'m')))).join(''),
 [[done.length===4,'Assign all four jobs'],[placed.every(([i,k,a,b])=>b<=tasks[i][3]),'Finish every ticket before or at its deadline']])
})


studio('scripting','Pipeline builder','Transform a mixed export into a clean escalation list. Build the pipeline one operation at a time and inspect the resulting records.',
 'Normalize before comparing. Keep priority data until you have filtered. Drop empty names and deduplicate after normalization.',
 'Validate the shape at each boundary. Keep a fixture containing mixed case, whitespace, a duplicate, a blank and a lower-priority record to catch ordering regressions.',
 (seed,moves)=>{
 const team=['Asha','Jules','Ezra'][seed%3]
 let rows=[[' zona ',' p1'],['MILA','P1'],['Theo','P3'],['  ','P1'],['Mila ','P1 '],[team,'P1'],['Theo','P2'],['ZONA','P1']]
 const target=[team.toUpperCase(),'MILA','ZONA'].sort()
 const queue=['Strip whitespace','Uppercase strings','Keep P1 rows','Drop blank names','Select name only','Distinct records','Sort ascending','Take first 3']
 const events=[]
 for(const op of moves){
   const i=+op[1]
   if(i===0)rows=rows.map(r=>r.map(x=>x.trim()))
   if(i===1)rows=rows.map(r=>r.map(x=>x.toUpperCase()))
   if(i===2)rows=rows.filter(r=>r[1]==='P1')
   if(i===3)rows=rows.filter(r=>r[0])
   if(i===4)rows=rows.map(r=>[r[0]])
   if(i===5)rows=rows.filter((r,i,a)=>a.findIndex(t=>jsonEqual(t,r))===i)
   if(i===6)rows.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0)
   if(i===7)rows=rows.slice(0,3)
   events.push(queue[i]+' · '+rows.length)
 }
 return studioResult('<h2>Data preview</h2><div class="simTable"><table><thead><tr><th>Name</th><th>Priority</th></tr></thead><tbody>'+rows.map(r=>'<tr><td><code>'+esc(JSON.stringify(r[0]))+'</code></td><td>'+(r.length===2?'<code>'+esc(JSON.stringify(r[1]))+'</code>':'—')+'</td></tr>').join('')+'</tbody></table></div><p>Expected one column, in order</p><pre>'+target.join('\n')+'</pre>',
 '<p>Every click appends an operation. Blank names must be removed, including whitespace-only names.</p>'+studioTiles(queue.map((x,i)=>studioOp('p'+i,x))),
 [[jsonEqual(rows,target.map(t=>[t])),'Match the expected rows and shape'],[moves.length<=7,'Use at most seven operations'],[moves.includes('p2')&&moves.includes('p5'),'Filter by priority and deduplicate explicitly']],events.map((x,i)=>'<small>'+(i+1)+'. '+x+'</small>').join(''))
})
studio('api','Webhook replay','Rebuild the state of two tickets from out-of-order full snapshots. Process retries without sending duplicate notifications.',
 'Compare revisions within each ticket. Deduplicate event IDs, ignore stale snapshots and record the new state together with the outgoing effect.',
 'Here newer events contain the complete state, so skipping an older snapshot is safe. A delta stream needs sequence-gap handling. In production persist the dedupe key, projection and outbox atomically.',
 (seed,moves)=>{
 const a='T'+(100+seed%60),b='T'+(200+seed%60),ev=[['a',a,1,'open'],['b',b,1,'open'],['d',a,3,'closed'],['d',a,3,'closed'],['c',a,2,'pending'],['e',b,2,'closed'],['b',b,1,'open']]
 if(seed%2)[ev[1],ev[0]]=[ev[0],ev[1]]
 const labels=['Apply + notify','Ignore duplicate','Ignore stale']
 let wrong=0,notices=0
 const saved={},seen=new Set(),log=[]
 for(const [n,op] of moves.entries()){
   if(n>=ev.length)break
   const [id,key,v,status]=ev[n],correct=seen.has(id)?1:(saved[key]?.v||0)>=v?2:0,choice=+op[1]
   if(correct!==choice)wrong++
   if(!choice){saved[key]={v,status};notices++}
   seen.add(id)
   log.unshift('<small class="'+(correct===choice?'success':'error')+'">'+(n+1)+' · '+key+' → '+labels[choice]+'</small>')
 }
 const next=ev[moves.length]
 return studioResult('<h2>Incoming event '+Math.min(moves.length+1,ev.length)+' / 7</h2>'+(next?'<pre>'+pretty({event:next[0],ticket:next[1],revision:next[2],state:next[3]})+'</pre>':'<p>Delivery complete.</p>')+studioTiles([a,b].map(k=>studioMetric(k,saved[k]?'v'+saved[k].v+' · '+saved[k].status:'Empty')))+
 '<p>Seen event IDs</p><div class="chiprow">'+Array.from(seen).map(x=>'<span class="tag">'+x+'</span>').join('')+'</div><p>'+notices+' notifications · '+wrong+' handling errors</p>',
 '<p>Every delivery needs one disposition. Apply a new snapshot only if it advances this ticket. Repeated IDs take precedence over revision checks.</p>'+(next?labels.map((name,i)=>studioOp('e'+i,name,false,'wide')).join(''):'<small>Use Undo to revisit the last delivery.</small>'),
 [[moves.length===7,'Handle the entire stream'],[!wrong&&notices===4,'Classify every delivery and send exactly four notifications'],[saved[a]?.status==='closed'&&saved[b]?.status==='closed','Both tickets end closed']],log.join(''))
})
studio('mcp','Protocol console','Run a local MCP client session from version negotiation to a read-only support tool. Examine both sides of the exchange.',
 'Wait for each response in this sequential client. After initialization, signal readiness. Inspect the schema and send the requested ticket as a number.',
 'Initialization negotiates capabilities. This client requires tool discovery and an explicit allowlist before a call. Those are local design choices. Compare the trace with the real stdio workshop in the complete kit.',
 (seed,moves)=>{
 const ticket=101+seed%5,version='2025-11-25'
 const frames=[
 ['Initialize',{id:1,method:'initialize',params:{protocolVersion:version,capabilities:{},clientInfo:{name:'academy',version:'2'}}}],
 ['Signal ready',{method:'notifications/initialized'}],
 ['List tools',{id:2,method:'tools/list',params:{}}],
 ['Call with string ID',{id:3,method:'tools/call',params:{name:'get_ticket',arguments:{id:String(ticket)}}}],
 ['Call with numeric ID',{id:3,method:'tools/call',params:{name:'get_ticket',arguments:{id:ticket}}}],
 ['Send ping',{id:9,method:'ping'}]]
 let phase=0,errors=0,wire=[]
 for(const op of moves){
   const i=+op[1],request=frames[i][1],expected=[0,1,2,4][phase]
   wire.unshift(['Client → server',{jsonrpc:'2.0',...request}])
   if(i===5){wire.unshift(['Server → client',{jsonrpc:'2.0',id:9,result:{}}]);continue}
   if(i!==expected){
     errors++
     wire.unshift(['Simulator',i===3&&phase===3?'Schema check failed. The id must be an integer.':'Unexpected operation in this client state. Undo and inspect the sequence.'])
     continue
   }
   phase++
   if(phase===2)continue
   const result=phase===1?{protocolVersion:version,capabilities:{tools:{}},serverInfo:{name:'desk',version:'1'}}:phase===3?{tools:[{name:'get_ticket',inputSchema:{type:'object',properties:{id:{type:'integer'}},required:['id']}}]}:{content:[{type:'text',text:'Ticket '+ticket+' · in progress'}]}
   wire.unshift(['Server → client',{jsonrpc:'2.0',id:request.id,result}])
 }
 const steps=['Negotiated','Ready','Discovered','Called']
 return studioResult('<h2>Session · ticket '+ticket+'</h2><div class="lane">'+steps.map((x,i)=>'<div class="'+(phase>i?'green':'')+'">'+x+'</div>').join('')+'</div><p>Read the most recent frames first. A notification has no response.</p><div class="wire">'+wire.slice(0,10).map(([head,o])=>'<small>'+head+'</small><pre>'+esc(typeof o==='string'?o:pretty(o))+'</pre>').join('')+'</div>',
 '<p>MCP 2025-11-25 · teaching subset. Invoke get_ticket after discovery. No write tools are allowed.</p>'+studioTiles([2,5,0,4,1,3].map(i=>studioOp('m'+i,frames[i][0]))),
 [[phase===4,'Negotiate, initialize, discover and call'],[!errors,'No out-of-phase operations or invalid arguments'],[moves.length<=5,'Use at most five client messages']])
})
studio('ai','Context budget','Pack grounded evidence for a support assistant. Cover all required facts without crossing the tenant boundary or exceeding the prompt budget.',
 'Look at tenant, approval and freshness before relevance. Repeated facts do not increase coverage. Keep enough space for the answer.',
 'This exercise uses supplied token counts. A real pipeline should enforce access before retrieval, recheck selected chunks and evaluate citation coverage separately from fluency.',
 (seed,moves)=>{
 const tenant=['Coral','Delta','North'][seed%3],other=['Delta','North','Coral'][seed%3],offset=seed%5
 const docs=[['VPN runbook',tenant,190+offset,'DNS · routes',3],['Office exception',tenant,120,'resolver',4],['All-in-one guide',other,145,'DNS · routes · resolver',7],['Superseded draft',tenant,80,'resolver',4],['Network primer','Public',175,'DNS',1],['Tunnel map',tenant,160,'routes',2]]
 const active=toggleList(moves,'k',6),used=docs.reduce((a,d,i)=>a+(active[i]?d[2]:0),0),mask=docs.reduce((a,d,i)=>a|(active[i]?d[4]:0),0)
 const budget=320+offset
 const units=seq(6,i=>(i+seed)%6).map(i=>{const [title,owner,cost,facts]=docs[i];return studioOp('k'+i,'<strong>'+title+'</strong><small>'+owner+' · '+cost+' tokens</small><span>'+facts+'</span><small>'+(i===3?'Expired':'Approved')+'</small>',active[i],'docPick')})
 return studioResult('<h2>Retrieval results</h2><p>'+tenant+' asks why a private hostname fails over VPN. Click to include or remove a source.</p>'+studioTiles(units),
 '<h4>Context window</h4>'+meter('Input tokens after answer reserve',used,budget)+'<div class="chiprow">'+['DNS','routes','resolver'].map((x,i)=>'<span class="tag '+(mask&(1<<i)?'success':'')+'">'+x+'</span>').join('')+'</div><p>Only public or '+tenant+' approved documents may be used.</p>',
 [[!active[2]&&!active[3],'Respect isolation and expiration'],[mask===7,'Cover DNS, routes and resolver'],[used<=budget,'Keep within the input budget']])
})

studio('delivery','Rollout controller','Replace an unhealthy canary, then move the whole fleet to the corrected build. Respect peak pod count and minimum availability throughout.',
 'Reject the first failed probe. Deploy a corrected pod, wait for readiness, then retire one old pod. Repeat.',
 'Readiness protects availability. Keep a surge allowance when no unavailable replicas are allowed. This model assumes immediate termination and one probe cycle, both simplifications.',
 (seed,moves)=>{
 const desired=3+seed%4
 let old=desired,ready=0,warming=0,bad=1,failed=false,peak=desired+1,min=desired,errors=0,rolled=false
 const log=[]
 for(const action of moves){
   let note=''
   if(action==='probe'){failed=!!bad;ready+=warming;warming=0;note=bad?'Canary fails the health endpoint with 503.':'New build returned 200. Warming replicas are ready.'}
   else if(action==='reject'&&failed&&bad){bad=0;rolled=true;note='Rejected r2. The corrected image r3 is available.'}
   else if(action==='scale'&&rolled){warming++;note='Started one r3 replica.'}
   else if(action==='retire'&&old){old--;note='Drained an r1 replica.'}
   else{note='Controller rejected operation. Check the probe and image state.';errors++}
   peak=Math.max(peak,old+ready+warming+bad);min=Math.min(min,old+ready);log.unshift(note)
 }
 const pods=(n,v,c,st)=>seq(n,i=>'<div class="pod '+c+'">'+I('layers',25)+'<b>'+v+' · '+(i+1)+'</b><small>'+st+'</small></div>')
 return studioResult('<h2>'+desired+' desired replicas</h2><p>r1 is stable. Probe the candidate before accepting traffic. One additional slot is available, with zero unavailable replicas allowed.</p>'+
 studioTiles([...pods(old,'r1','green','Serving'),...pods(bad,'r2',failed?'red':'','Canary'),...pods(warming,'r3','','Starting'),...pods(ready,'r3','green','Serving')],3)+
 meter('Peak pods',peak,desired+1)+meter('Minimum ready',min,desired,true),
 studioTiles([['probe','Probe all'],['reject','Reject r2'],['scale','Start r3'],['retire','Drain one r1']].map(([k,t])=>studioOp(k,t))),
 [[rolled&&ready===desired&&!old&&!warming,'Finish on the corrected build'],[peak<=desired+1&&min>=desired,'Meet surge and availability limits at every step'],[errors===0,'No rejected operations']],log.slice(0,4).map(x=>'<small>'+x+'</small>').join(''))
})
studio('cloud','Regional failover','Restore a service from a warm secondary. Limit data loss, keep a single writer and respect the outage budget.',
 'Fence the original writer before promotion. An available log archive can close the gap while the primary is down. Probe a write before directing clients to the recovery site.',
 'Planning depends on a tested recovery path. Promotion alone does not verify client routing or business transactions. Measure loss against committed records and duration from the actual interruption.',
 (seed,moves)=>{
 const base=6+seed%5
 let lag=base,fenced=false,promoted=false,probed=false,live=false,dual=false,time=0,errors=0
 const log=[]
 const ops=[['fence','Fence primary',2],['catchup','Replay archived log',4],['promote','Promote secondary',3],['probe','Test a write',2],['route','Switch endpoint',2],['copy','Restore full backup',28]]
 for(const k of moves){
   const [key,title,mins]=ops.find(x=>x[0]===k)
   time+=mins;let msg=title
   if(key==='fence')fenced=true
   else if(key==='catchup'&&!promoted)lag=1
   else if(key==='promote'&&!promoted){dual=!fenced;promoted=true}
   else if(key==='probe'&&promoted&&fenced)probed=true
   else if(key==='route'&&probed)live=true
   else if(key==='copy'&&!promoted)lag=60
   else{msg+=' · failed dependency';errors++}
   log.unshift('T+'+time+' · '+msg)
 }
 return studioResult('<h2>Recovery sites</h2><div class="siteMap"><div class="pod red">'+I('monitor',28)+'<strong>East</strong><small>'+(fenced?'Fenced':'Unreachable writer')+'</small></div>'+I('arrow',25)+'<div class="pod '+(promoted?'green':'')+'">'+I('layers',28)+'<strong>West</strong><small>'+(promoted?'Writer':'Replica')+'</small></div></div>'+
 meter('Estimated lost writes · min',lag,2)+meter('Outage clock · min',time,14)+'<p>The replica starts '+base+' minutes behind. Archived logs end one minute before failure. The full backup is an hour old. Promotion freezes the recovery point.</p>',
 studioTiles(ops.map(([k,x,c])=>studioOp(k,'<b>'+x+'</b><small>+'+c+' min</small>',false,'docPick'))),
 [[live&&probed,'Serve clients after a write test'],[!dual&&fenced,'Never risk two writers'],[time<=14&&lag<=2,'Meet RTO 14 min and RPO 2 min'],[errors===0,'No failed actions']],log.slice(0,5).map(x=>'<small>'+x+'</small>').join(''))
})
studio('data','Lock laboratory','Coordinate two transactions that touch the same pair of rows. Reproduce a deadlock, then complete both transfers safely.',
 'Give A the first row and B the second. Cross-request their rows to create a cycle. Recover the chosen victim, commit the survivor, then retry the victim in consistent order.',
 'This lab deterministically rolls back B on a cycle. Real systems may choose either victim. Use a consistent lock order and retry the complete transaction after rollback.',
 (seed,moves)=>{
 const keys=[10+seed%6,20+seed%8],held=[-1,-1],wait=[-1,-1],done=[false,false]
 let cycles=0,aborted=false,restarted=false,rejected=0
 const log=[]
 function release(t){
   for(let k=0;k<2;k++)if(held[k]===t)held[k]=-1
   wait[t]=-1
   for(let w=0;w<2;w++)if(wait[w]>=0&&held[wait[w]]===-1){held[wait[w]]=w;wait[w]=-1}
 }
 for(const op of moves){
   const t=Number(op[1]),k=Number(op[2]),client=t?'B':'A'
   let msg=''
   if(op==='retry'&&aborted){aborted=false;restarted=true;msg='B begins a fresh transaction.'}
   else if(op!=='retry'&&!done[t]&&(!t||!aborted)&&wait[t]<0&&op[0]==='l'){
     if(held[k]===-1||held[k]===t){held[k]=t;msg=client+' locked row '+keys[k]}
     else{wait[t]=k;msg=client+' waits for row '+keys[k]}
     if(wait[0]>=0&&wait[1]>=0){cycles++;aborted=true;release(1);msg='Cycle detected. Aborted B and released its locks. A can continue.'}
   }else if(op[0]==='c'&&held.every(h=>h===t)){done[t]=true;release(t);msg=client+' committed.'}
   else{msg='Transaction unavailable or missing locks.';rejected++}
   log.unshift(msg)
 }
 const status=t=>done[t]?'Committed':t&&aborted?'Rolled back':wait[t]>=0?'Waiting on '+keys[wait[t]]:'Active'
 const clients=seq(2,t=>'<div class="pod"><h3>Session '+(t?'B':'A')+'</h3><small>'+status(t)+'</small>'+keys.map((row,k)=>studioOp('l'+t+k,'Lock '+row,held[k]===t,'wide')).join('')+studioOp('c'+t,'Commit',false,'wide')+'</div>')
 return studioResult('<h2>Exclusive row locks</h2>'+studioTiles(clients)+studioTiles(keys.map((v,i)=>studioMetric('Row '+v,held[i]<0?'Free':'Held by '+(held[i]?'B':'A')))),
 '<p>Choose a session action on the left. Both rows are required to commit. Waiting requests resume when a lock is released. In this model a deadlock rolls back session B.</p>'+studioOp('retry','Restart session B',aborted,'wide'),
 [[cycles===1&&restarted,'Create exactly one deadlock and retry B'],[done.every(Boolean),'Commit both transactions'],[!rejected,'No attempts on blocked or incomplete sessions']],log.slice(0,5).map(x=>'<small>'+x+'</small>').join(''))
})
studio('design','Queue dynamics','Handle a two-minute surge without losing work. Choose a baseline pool, schedule temporary workers and keep wait time under control.',
 'A worker completes 10 jobs per minute. Carry unfinished jobs into the next minute. Reserve temporary capacity for the busiest minutes rather than the entire shift.',
 'The queue depth integrates arrivals minus completions. This deterministic model ignores variability and cold starts. Rehearse slow workers and clustered arrivals before setting a real SLO.',
 (seed,moves)=>{
 const start=2+seed%3,arrivals=seq(10,i=>i===start?86:i===start+1?79:i===start+2?41:24+((seed+i)%6))
 const baseline=choiceAt(moves,'b',2),burst=choiceAt(moves,'w',0),at=choiceAt(moves,'t',1)
 let backlog=0
 const queue=arrivals.map((n,i)=>{backlog=Math.max(0,backlog+n-10*(baseline+(i>=at-1&&i<=at?burst:0)));return backlog})
 const cost=baseline*10+burst*3
 return studioResult('<h2>Backlog by minute</h2>'+metricChart(queue,30,'Jobs waiting at each minute boundary')+'<small>Blue line · waiting jobs / Orange line · maximum allowed</small><div class="queueBars">'+arrivals.map((n,i)=>`<div class="${i>=at-1&&i<=at?'peak':''}"><small>${n}</small><b style="height:${n}px"></b><small>${i+1}</small></div>`).join('')+'</div><small>Jobs arriving each minute. Orange marks the two-minute burst.</small>',
 '<p>Workers process 10 jobs/min each. A base worker costs 10 credits for this run. A temporary worker costs 3 credits for two minutes.</p>'+adjuster('Base workers','b',baseline,1,7)+adjuster('Temporary workers','w',burst,0,7)+adjuster('Start minute','t',at,1,9)+meter('Cost',cost,49),
 [[Math.max(...queue)<=30,'At most 30 waiting after any minute'],[backlog===0,'Finish with no jobs waiting'],[cost<=49,'Spend at most 49 credits']])
})
