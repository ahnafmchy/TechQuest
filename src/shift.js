// Three live work items share a simulated clock. Reading and thinking are free.
// Run as practice so neither XP nor incomplete coursework depends on a shift.
const shiftTimes=[[5,18],[8,32],[12,46]]
const shiftActions=['inspect','setControl','trial','verifyChoice','clearStaged']
function newShift(stage){
 const tickets=shuffle(tracks).slice(0,3).map((t,priority)=>{
   const q=shuffle(t.list.filter(q=>q.stage===stage&&q.lab.type==='case'))[0]
   return {id:q.id,priority,ack:0,closed:0,note:'',incident:caseStart(q.lab),miss:false,errors:0}
 })
 return {stage,tickets:shuffle(tickets),focus:0,minute:0,log:[],won:false}
}
function validateShift(d){
 if(d.shift==null)return
 const s=d.shift,n=v=>Number.isSafeInteger(v)&&v>=0&&v<=10000000
 if(![1,2,3,4].includes(s.stage)||!Array.isArray(s.tickets)||s.tickets.length!==3||![0,1,2].includes(s.focus)||!n(s.minute)||!Array.isArray(s.log)||s.log.length>120||!s.log.every(x=>typeof x==='string'&&x.length<300))throw Error('Invalid shift')
 if(s.won!==s.tickets.every(t=>!!t.closed)||new Set(s.tickets.map(t=>t.priority)).size!==3)throw Error('Shift status')
 for(const t of s.tickets){
   const q=byId.get(t.id)
   if(!q||q.lab.type!=='case'||q.stage!==s.stage||![0,1,2].includes(t.priority)||!caseValid(q.lab,t.incident)||typeof t.note!=='string'||t.note.length>1500||typeof t.miss!=='boolean'||![t.ack,t.closed,t.errors].every(n)||t.closed>s.minute||t.ack>s.minute||t.closed&&(!caseSuccess(t.incident)||!t.ack||t.closed<t.ack))throw Error('Invalid ticket')
 }
}
function shiftScore(s){
 return s.tickets.reduce((n,t)=>{
   const [a,c]=shiftTimes[t.priority]
   return n+(t.ack&&t.ack<=a?5:0)+(t.closed?10+(t.closed<=c?10:0)+(t.errors===0?5:0):0)
 },s.minute<=46&&s.tickets.every(t=>t.closed)?10:0)
}
function shiftMove(s,op,a,b){
 if(s.won)return
 if(op==='pickTicket'){s.focus=+a;return}
 const t=s.tickets[s.focus],c=t.incident
 if(t.closed)return
 function tick(cost,description){
   s.minute+=cost;s.log.push('T+'+s.minute+' · P'+(t.priority+1)+' · '+description)
   s.log=s.log.slice(-120)
 }
 if(op==='ackTicket'&&!t.ack){tick(1,'Acknowledged');t.ack=s.minute;return}
 if(!t.ack)return
 if(shiftActions.includes(op)){
   if(op==='inspect'&&!c.seen.includes(+a))tick(1,'Retrieved '+byId.get(t.id).lab.inspect[+a][0])
   if(op==='trial'&&c.choice.includes(-1))return
   if(op!=='inspect')t.miss=false
   updateCase(c,op,a,b)
   if(op==='trial'){
     tick(5,c.ready?'Staging passed':'Staging failed · rollback')
     if(!c.ready)t.errors++
   }
 }
 if(op==='run'&&c.ready&&c.test>=0){
   if(!caseSuccess(c)){tick(3,'Verification inconclusive');t.miss=true;t.errors++;return}
   if(!t.note.trim())return 'Write a handoff for the next engineer before closing.'
   tick(3,'Recovery verified');t.closed=s.minute
   const next=s.tickets.findIndex(r=>!r.closed)
   if(next>=0)s.focus=next
   else s.won=true
 }
}
function shiftIntro(){
 return back('labs','Practice labs')+heading('On-call shift','Three tickets have arrived at the same time. Acknowledge them, decide where to spend your time and hand back a working service.')+
 `<section class="panel"><div class="eyebrow">Choose a queue</div><p>Each run draws three field cases from different paths. You have a shared 46-minute service window. Only actions move the clock. You can keep working after a missed deadline.</p>
 <div class="simTiles shiftChoices">${stages.slice(1).map((stage,i)=>btn('shiftStart '+(i+1),I(['flag','activity','sword','trophy'][i],20)+stage,'soft')).join('')}</div>
 <h3>How it works</h3><p>First response takes one minute and opens the first exhibit. Each new exhibit costs one minute. Staging takes five minutes and verification takes three. Switching tickets is free. Write a short handoff before closing each ticket.</p>
 <small>The queue has its own practice score. You can still complete the same material for quest XP. Notes are for self-review and stay on your device.</small></section>`
}
function shiftReport(s){
 const score=shiftScore(s)
 return ['# TechQuest · On-call shift',stages[s.stage]+' · '+score+'/100 · '+s.minute+' simulated minutes',
 ...s.tickets.flatMap(t=>{
   const q=byId.get(t.id)
   return ['## P'+(t.priority+1)+' · '+q.title,q.brief,'Response at '+t.ack+' min. Closed at '+t.closed+' min. '+t.errors+' unsuccessful attempts.',
     '### My handoff',t.note.split('\n').map(x=>'    '+x).join('\n'),'### Review',q.debrief,q.lab.verify[0]]
 }),'## Event log',s.log.join('\n')].join('\n\n')+'\n'
}
function shiftView(){
 const s=db.shift
 if(!s)return shiftIntro()
 const t=s.tickets[s.focus],q=byId.get(t.id)
 const tiles=s.tickets.map((r,i)=>{
   const [ack,close]=shiftTimes[r.priority],late=(r.ack||s.minute)>ack||(r.closed||s.minute)>close
   return btn('pickTicket '+i,`<div class="between"><span class="eyebrow">P${r.priority+1}</span><strong class="${late?'error':r.closed?'success':''}">${r.closed?'Closed':r.ack?'Active':'Waiting'}${late?' · Late':''}</strong></div>
   <b>${esc(byId.get(r.id).title)}</b><small>Reply ${r.ack||'–'} / ${ack} min · Close ${r.closed||'–'} / ${close} min</small>`,'shiftItem '+(!s.won&&i===s.focus?'chosen':''))
 }).join('')
 const recap=r=>{
   const src=byId.get(r.id)
   return `<section class="panel shiftRecap"><div class="eyebrow">P${r.priority+1} · ${r.errors} failed checks</div><h2>${esc(src.title)}</h2><strong>Your handoff</strong><pre>${esc(r.note)}</pre>
   <strong>Review</strong><p>${md(src.debrief)}</p><p>${esc(src.lab.verify[0])}</p>${goBtn('article/'+r.id,'Read the lesson '+I('arrow',16),'textbtn accent')}</section>`
 }
 const headingText=s.won?'Shift complete':'On-call shift'
 const header=`<div class="between">${back('labs','Practice labs')}${btn('resetShift',s.won?'New shift':'End early','textbtn')}</div>
 <div class="between shiftHeading"><h1>${headingText}</h1><span class="tag">${stages[s.stage]} · T+${s.minute} min · ${shiftScore(s)} / 100</span></div>
 ${bar(s.minute,46,s.minute>46?'var(--danger)':'var(--accent)')}
 <div class="shiftQueue">${tiles}</div>
 <small>${s.won?'': 'Time costs in minutes · Acknowledge 1 · New evidence 1 · Stage 5 · Verify 3'}</small>
 <details><summary>Shift log and scoring</summary><p>Each ticket earns 5 for a timely response, 10 for closing, 10 for meeting the close target and 5 for passing all checks on the first try. Finish within 46 minutes for 10 more.</p><pre>${esc(s.log.join('\n')||'All three tickets arrived at T+0.')}</pre></details>`
 if(s.won)return header+`<strong class="success">+${Math.round(shiftScore(s)*.75)} XP earned</strong><div class="actions">${btn('shiftExport',I('download',16)+'Export handoff','primary')}${btn('resetShift','Run another shift')}</div>`+s.tickets.map(recap).join('')
 if(t.closed)return header+recap(t)
 if(!t.ack)return header+`<section class="panel shiftRecap"><div class="eyebrow">P${t.priority+1} · New ticket</div><h2>${esc(q.title)}</h2><p>${md(q.brief)}</p>${btn('ackTicket','Acknowledge · 1 min','primary')}</section>`
 return header+`<div id="lab">${caseMarkup(q,t,true)}</div>`
}
function shiftAction(op,a,b){
 if(op==='shiftStart'){db.shift=newShift(+a);save();render();return}
 const s=db.shift
 if(!s)return
 if(op==='shiftExport'){download('TechQuest-shift-'+day()+'.md',shiftReport(s),'text/markdown');return}
 if(op==='resetShift'&&!s.won){confirmAction('End this shift?','The queue and its handoffs will be discarded. Your coursework stays intact.','discardShift','End shift');return}
 if(op==='discardShift'||op==='resetShift'){modal.close();delete db.shift;save();render();return}
 if(s.won)return
 const prior=s.focus,msg=shiftMove(s,op,a,b)
 if(msg){toast(msg);$('#handoff')?.focus();return}
 if(s.won){db.labs.shifts=(db.labs.shifts||0)+1;award(Math.round(shiftScore(s)*.75),'labs')}
 save();render(prior===s.focus&&!s.won)
 if(op==='trial')$('.verification,.impact')?.scrollIntoView({block:'nearest'})
 if(op==='run'&&s.tickets[prior].miss)$('#results')?.scrollIntoView({block:'nearest'})
 if(op==='pickTicket'||op==='ackTicket')$('.caseboard,.shiftRecap')?.scrollIntoView({block:'start'})
 if(shiftActions.includes(op))$$('[data-act]').find(x=>x.dataset.act===[op,a,b].filter(v=>v!==undefined).join(' '))?.focus({preventScroll:true})
}
