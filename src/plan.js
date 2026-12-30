// Eight 13-week rotations. The two visits per difficulty partition
// the actual track rather than duplicating quests between weeks.
// Each foundation project spans two paths, revisited in the second rotation.
const foundationPairs=[
 ['fleet-handoff','systems','scripting'],['split-access','network','identity'],
 ['receipt-ledger','api','data'],['release-rehearsal','support','delivery'],
 ['region-drill','cloud','design'],['assistant-evaluation','mcp','ai']
]
function weekData(index){
 const block=Math.floor(index/13),slot=index%13,id=sequence[slot],t=byTrack.get(id)
 if(!t)return {block,index,title:cycles[block][1],prompt:cycles[block][2],list:[]}
 const tier=Math.floor(block/2)+1,inTier=t.list.filter(q=>q.stage===tier)
 const middle=Math.ceil(inTier.length/2),list=block%2?inTier.slice(middle):inTier.slice(0,middle)
 const pair=foundationPairs.find(row=>row.includes(id))
 const p=block<2?projects.find(x=>x.id===pair[0]):projects.find(x=>x.path===id&&x.milestones.length===6)
 const milestone=block<2?(2*block+pair.indexOf(id)-1):block-2
 return {index,block,t,title:t.title,prompt:fieldAssignments[id][block],list,p,milestone}
}
function validatePlan(d){
 d.plan??={active:0,entries:{}}
 const v=d.plan
 if(!Number.isInteger(v.active)||v.active<0||v.active>=104||!v.entries||typeof v.entries!=='object'||Array.isArray(v.entries))throw Error('Plan format')
 for(const [i,r] of Object.entries(v.entries)){
   if(!/^\d{1,3}$/.test(i)||String(+i)!==i||+i>=104||!r||typeof r.text!=='string'||r.text.length>5000||typeof r.signed!=='boolean')throw Error('Week entry')
 }
}
const weeksDone=()=>Object.values(db.plan.entries).filter(v=>v.signed).length
function planView(){
 const active=db.plan.active,w=weekData(active),entry=db.plan.entries[active],total=weeksDone(),n=w.list.filter(q=>db.done[q.id]).length
 return `<div class="between"><h1>Two-year plan</h1><span class="tag">${total} / 104 weeks</span></div>${bar(total,104)}
 <p>Eight rotations, at your pace. Each week pairs a quest set with a practical build. Week 13 of each rotation connects the paths.</p>
 <div class="planGrid">
 <section class="panel rotations"><div class="eyebrow">${I('calendar',16)} Study calendar</div>
 ${cycles.map(([title],i)=>`<div class="between"><strong>${i+1}. ${title}</strong><small>${stages[Math.floor(i/2)+1]}</small></div><div class="weekGrid">${seq(13,j=>{
    const k=i*13+j,data=weekData(k)
    return btn('selectWeek '+k,db.plan.entries[k]?.signed?I('check',16):k+1,'weekBtn '+(db.plan.entries[k]?.signed?'recorded ':'')+(active===k?'chosen':''),'Week '+(k+1)+' · '+data.title)
 }).join('')}</div>`).join('')}
 </section>
 <section class="panel planContent"><div class="between"><div class="eyebrow">Week ${active+1} · Year ${active<52?1:2}</div><div class="flex">${active?btn('selectWeek '+(active-1),I('back',17),'iconbtn','Previous week'):''}${active<103?btn('selectWeek '+(active+1),I('arrow',17),'iconbtn','Next week'):''}</div></div>
 <h2>${esc(w.title)}</h2><p class="weeklyPrompt">${esc(w.prompt)}</p>
 ${w.t?`<div class="between"><h3>Quest set</h3><small>${n} / ${w.list.length} complete</small></div>
 <div class="weekRows">${w.list.map(q=>questRow(q)).join('')}</div>
 ${goBtn('studio/'+w.t.id,I('activity',17)+'Open '+studios.find(x=>x.track===w.t.id).name,'textbtn accent')}
 ${w.p?`<div class="hint"><small>Project milestone ${w.milestone+1} · ${esc(w.p.title)}</small><strong>${esc(w.p.milestones[w.milestone].title)}</strong><div>${goBtn('project/'+w.p.id+'/'+w.milestone,'Open milestone '+I('arrow',15),'textbtn accent')}</div></div>`:''}`:`<div class="actions">${goBtn('projects','Review portfolio') }${goBtn('review','Recall practice')}</div>`}
 <label>Weekly evidence<textarea maxlength="5000" id="weekNote" rows="5" placeholder="What did you build? What failed, what changed, and how did you verify it?">${esc(entry?.text||'')}</textarea></label>
 <small>Self-assessed. Record your work here and keep your files locally. You can mark any week complete once you have evidence.</small>
 <div class="actions">${btn('weekDone',I('check',17)+(entry?.signed?'Reopen week':'Complete week'),entry?.signed?'soft':'primary')}${btn('journal',I('download',16)+'Journal','textbtn')}</div>
 </section></div>`
}
function planAction(op,a){
 const k=db.plan.active
 if(op==='selectWeek'){
   db.plan.active=Number(a);save();render(true)
   if(window.innerWidth<880)$('.planContent').scrollIntoView({block:'start'})
   return
 }
 if(op==='journal'){
   let out=['# TechQuest · Study journal',weeksDone()+' of 104 weeks completed']
   for(let i=0;i<104;i++){
     const row=db.plan.entries[i]
     if(!row?.text)continue
     const w=weekData(i)
     out.push('## Week '+(i+1)+' · '+w.title+(row.signed?' · Complete':''),w.prompt,row.text.split('\n').map(t=>'    '+t).join('\n'))
   }
   download('TechQuest-journal-'+day()+'.md',out.join('\n\n'),'text/markdown');return
 }
 if(op==='weekDone'){
   const row=db.plan.entries[k]
   if(!row?.text.trim()){toast('Add a note about your work first.');$('#weekNote').focus();return}
   row.signed=!row.signed
   if(row.signed&&k<103)db.plan.active=k+1
   save();render();toast(row.signed?'Week '+(k+1)+' completed':'Week reopened')
 }
}
function quickLaunch(){
 const i=db.plan.active,w=weekData(i)
 return `<div class="launchGrid">${goBtn('plan',I('calendar',22)+`<div class="grow"><small>Two-year plan · Week ${i+1}</small><strong>${esc(w.title)}</strong></div>`+I('right',16),'launchCard')}
 ${goBtn('console',I('terminal',22)+'<div class="grow"><small>Virtual machines</small><strong>Shell workshop</strong></div>'+I('right',16),'launchCard')}
 ${goBtn('studio/'+(w.t?.id||'network'),I('activity',22)+`<div class="grow"><small>Featured simulator</small><strong>${esc(studios.find(x=>x.track===(w.t?.id||'network')).name)}</strong></div>`+I('right',16),'launchCard')}</div>`
}
