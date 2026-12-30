// Case files become full quests. Each includes independent diagnostic
// sources, a staging simulation and a final verification method.
types.case='Field case'
symbols.case='activity'
function casesFor(id,list){
 const t=byTrack.get(id)
 for(const spec of list){
   if(byId.has(spec.id))throw Error('Duplicate quest '+spec.id)
   const {inspect,fix,verify,lesson,...base}=spec
   const lab={type:'case',inspect,fix,verify,goal:'Inspect the evidence, test a change and verify recovery.'}
   const q={...base,lesson:['How it works|'+lesson,'Test the outcome|'+verify[0]+'.'],t,lab,xp:[0,70,100,140,190][spec.stage],minutes:8+spec.stage*4,index:t.list.length}
   quests.push(q);byId.set(q.id,q);t.list.push(q)
 }
}
function finalizeCourse(){
 for(const t of tracks){
   t.list.sort((a,b)=>a.stage-b.stage||a.index-b.index)
   t.list.forEach((q,i)=>q.index=i)
 }
}
function caseStart(l){
 const order=()=>{let a=[0,1,2];for(let i=2;i>0;i--){let r=Math.floor(Math.random()*(i+1));[a[i],a[r]]=[a[r],a[i]]}return a}
 return {view:0,seen:[0],choice:l.fix.map(()=>-1),order:l.fix.map(order),verification:order(),test:-1,runs:[],ready:false}
}
function caseValid(l,c){
 const perm=a=>Array.isArray(a)&&a.length===3&&[0,1,2].every(k=>a.includes(k))
 const choices=a=>Array.isArray(a)&&a.length===l.fix.length&&a.every(v=>[-1,0,1,2].includes(v))
 return c&&choices(c.choice)&&Array.isArray(c.order)&&c.order.length===l.fix.length&&c.order.every(perm)&&perm(c.verification)&&[0,1,2].includes(c.view)&&Array.isArray(c.seen)&&c.seen.every(v=>[0,1,2].includes(v))&&[-1,0,1,2].includes(c.test)&&typeof c.ready==='boolean'&&Array.isArray(c.runs)&&c.runs.length<=12&&c.runs.every(a=>choices(a)&&!a.includes(-1))
}
function caseSuccess(c){return c.ready&&c.choice.every(x=>x===0)&&c.test===0}
function caseMarkup(q,d,shift=false){
 const l=q.lab,c=d.incident,ready=c.ready
 const feedback=shift?(d.miss?'That check did not establish recovery. Test the original user impact and the stated constraints.':''):labResult?.message
 const [title,body]=l.inspect[c.view]
 const complete=c.choice.every(i=>i!==-1)
 const prepared=c.runs.length>0&&c.runs.at(-1).every((x,i)=>x===c.choice[i])
 const errors=c.choice.map((v,i)=>v>0?l.fix[i][v+1][1]:'').filter(Boolean)
 const options=(row,j)=>j===0?row[1]:row[j+1][0]
 return `<div class="caseboard">
  <section class="panel casebrief">
    <div class="between"><span class="eyebrow">${I('activity',17)} ${shift?'P'+(d.priority+1)+' · '+esc(q.title):'Field case'}</span>${shift?'':btn('restart',I('review',16),'iconbtn','Restart case')}</div>
    <p class="brief">${md(q.brief)}</p>
    <div class="between"><h3>Evidence</h3><small>${c.seen.length} of 3 opened</small></div>
    <div class="evidenceTabs">${l.inspect.map(([name],i)=>`<button type="button" data-act="inspect ${i}" class="${c.view===i?'chosen':''}" aria-pressed="${c.view===i}">${I(c.seen.includes(i)&&c.view!==i?'ok':['note','monitor','list'][i],15)}${esc(name)}</button>`).join('')}</div>
    <div class="evidencePane"><div class="between"><strong>${esc(title)}</strong>${I('search',16)}</div><pre tabindex="0">${esc(body)}</pre></div>
    ${shift?`<label>Handoff for the next engineer<textarea id="handoff" rows="4" maxlength="1500" placeholder="Impact, evidence, change, verification and follow-up…">${esc(d.note)}</textarea></label><small>Required to close. Review your note against the debrief.</small>`:`<details><summary>${I('lamp',16)} Concept guide</summary><p>${md(q.lesson[0].slice(q.lesson[0].indexOf('|')+1))}</p>${reference(q)}</details>
    ${noteBox(q)}`}
  </section>
  <section class="panel consolePane"><div class="between"><h3>Stage a change</h3><span class="tag ${ready?'success':''}">${ready?'Checks passed':'Test environment'}</span></div>
   ${shift?'':coachPanel(q,d)}
   ${l.fix.map((row,i)=>`<fieldset class="choiceRow"><legend>${i+1}. ${esc(row[0])}</legend><div>${c.order[i].map(j=>`<button type="button" data-act="setControl ${i} ${j}" class="choice ${c.choice[i]===j?'chosen':''}" aria-pressed="${c.choice[i]===j}">${I(c.choice[i]===j?'ok':'circle',16)}${esc(options(row,j))}</button>`).join('')}</div></fieldset>`).join('')}
   ${!ready?`<div class="actions"><button class="primary" data-act="trial" ${complete?'':'disabled'}>${I('play',15,true)} Test change</button>${btn('clearStaged','Clear choices','textbtn')}</div>`:''}
   ${prepared&&errors.length?`<div class="impact" role="status" tabindex="-1"><strong>Test failed · changes rolled back</strong>${errors.map(x=>'<p>'+md(x)+'</p>').join('')}${shift?'':coachRetry(true)}</div>`:''}
   ${ready?`<div class="verification" tabindex="-1"><div class="eyebrow success">${I('ok',16)} Staging checks passed</div><h3>How will you verify recovery?</h3>
   ${c.verification.map(j=>`<button type="button" data-act="verifyChoice ${j}" class="choice ${c.test===j?'chosen':''}" aria-pressed="${c.test===j}">${I(c.test===j?'ok':'circle',16)}${esc(l.verify[j])}</button>`).join('')}
   <button data-act="run" class="primary" ${c.test===-1?'disabled':''}>${I('check',17)} Verify and close</button>
   <div id="results" role="status">${feedback?'<p class="error">'+esc(feedback)+'</p>'+(shift?'':coachRetry(true)):''}</div></div>`:''}
   ${c.runs.length?`<details><summary>Test log · ${c.runs.length}</summary>${c.runs.slice().reverse().map(plan=>'<p>'+I(plan.every(x=>x===0)?'ok':'review',14)+' '+plan.map((j,i)=>esc(options(l.fix[i],j))).join(' · ')+'</p>').join('')}</details>`:''}
  </section></div>`
}
function updateCase(c,op,a,b){
 if(op==='inspect'){c.view=Number(a);if(!c.seen.includes(c.view))c.seen.push(c.view)}
 if(op==='setControl'&&c.choice[+a]!==+b){c.choice[+a]=+b;c.ready=false;c.test=-1}
 if(op==='clearStaged'){c.choice.fill(-1);c.test=-1;c.ready=false}
 if(op==='trial'){
   if(c.choice.includes(-1))return
   c.runs.push(c.choice.slice());c.runs=c.runs.slice(-12)
   c.ready=c.choice.every(x=>x===0)
 }
 if(op==='verifyChoice')c.test=+a
}
function caseAction(q,op,a,b){
 const c=db.drafts[q.id].incident,wasReady=c.ready
 updateCase(c,op,a,b)
 if(op!=='inspect')labResult=null
 if(c.ready!==wasReady||op==='clearStaged')resetHelp()
 save();refreshLab(q)
 if(op==='trial')coachGoto($('.verification,.impact'))
 else $$('[data-act]',$('#lab')).find(e=>e.dataset.act===[op,a,b].filter(x=>x!==undefined).join(' '))?.focus({preventScroll:true})
}
