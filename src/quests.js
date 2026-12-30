// Lab sessions are data only. A terminal never evaluates commands.
let labResult=null,showHint=false,showAnswer=false,win=null,cardSession=null,guideMode='all',guideQuery='',guideTrack='',guideStage=''
const starButton=id=>btn('star '+id,I('save',19,db.stars.includes(id)),'iconbtn '+(db.stars.includes(id)?'accent':''),db.stars.includes(id)?'Remove bookmark':'Bookmark lesson')
const noteBox=q=>`<details class="notes" ${db.notes[q.id]?'open':''}><summary>${I('note',17)} My notes</summary><textarea data-note="${q.id}" aria-label="Personal notes" rows="4" maxlength="8000" placeholder="Key insight, a command to remember, or a question...">${esc(db.notes[q.id]||'')}</textarea><small>Saved with your progress. Keep secrets out of your notes.</small></details>`
const reference=q=>q.ref?`<a class="ref" target="_blank" rel="noopener noreferrer" href="${esc(q.ref[1])}">${I('open',15)} ${esc(q.ref[0])} (online)</a>`:''
const lesson=q=>q.lesson.map(s=>{const i=s.indexOf('|');return '<h3>'+md(s.slice(0,i))+'</h3><p>'+md(s.slice(i+1))+'</p>'}).join('')
const exhibit=q=>q.evidence?'<div class="eyebrow muted">Evidence</div><pre tabindex="0">'+esc(q.evidence)+'</pre>':''
function questView(q){
  if(win?.id===q.id)return victory(q)
  const d=draftFor(q)
  db.drafts[q.id]=d
  if(!db.done[q.id])db.current=q.id
  save()
  if(q.lab.type==='case')return learnCrumb(q)+`<div class="between">${back('path/'+q.t.id,q.t.title)}${starButton(q.id)}</div>
    <div class="heading"><div class="flex sub"><span class="tag">${stages[q.stage]}</span>${esc(q.topic)} · ${q.minutes} min <span class="gold">${db.done[q.id]?'Completed':'+'+q.xp+' XP'}</span></div><h1>${esc(q.title)}</h1></div><div id="lab">${caseMarkup(q,d)}</div>`
  return learnCrumb(q)+`<div class="between">${back('path/'+q.t.id,q.t.title)}${starButton(q.id)}</div>
  <div class="heading"><div class="flex sub"><span class="tag">${stages[q.stage]}</span><span>${esc(q.topic)}</span><span>·</span><span>${q.minutes} min</span><span class="gold">${db.done[q.id]?'Completed':'+'+q.xp+' XP'}</span></div><h1>${esc(q.title)}</h1></div>
  <div class="questGrid"><section class="panel lesson"><div class="eyebrow">${I('flag',15)} Briefing</div><p class="brief">${md(q.brief)}</p>
  <details class="learn" ${db.read[q.id]||db.done[q.id]?'':'open'}><summary>${I('book',17)} Learn the concepts</summary>${lesson(q)}${reference(q)}</details>${noteBox(q)}</section>
  <section id="lab" class="panel">${labMarkup(q,d)}</section></div>`
}
function hintFor(l,d){
  if(l.type==='case')return l.inspect[0][1]
  if(l.type==='terminal')return l.steps[d.history.length][3]
  if(l.type==='edit')return l.checks.filter(x=>!x[1].test(d.code)).map(x=>x[2]).join('\n')||'Check the patch.'
  if(l.type==='fields')return l.fields.map((x,i)=>(i+1)+'. '+x[2]).join('\n')
  return l.hint
}
function solutionFor(l,d){
  switch(l.type){
    case 'case':return d.incident.ready?l.verify[0]:l.fix.map(row=>row[0]+' → '+row[1]).join('\n')
    case 'terminal':return l.steps[d.history.length][1][0]
    case 'json':return pretty(l.solution)
    case 'edit':return l.solution
    case 'order':return l.items.map((s,i)=>(i+1)+'. '+s).join('\n')
    case 'match':return l.pairs.map(p=>p.join(' → ')).join('\n')
    case 'fields':return l.fields.map(x=>x[0]+' → '+x[1][0]).join('\n')
  }
}
function terminalLog(l,d){
  if(d.shell)return shellOutput(d.shell)
  return d.history.map((cmd,i)=>`<div class="cmdline"><b>$</b> ${esc(cmd)}</div><pre>${esc(l.steps[i][2])}</pre>`).join('')
}
function labMarkup(q,d){
  if(q.lab.type==='case')return caseMarkup(q,d)
  const l=q.lab,k=l.type,term=k==='terminal'
  const step=term&&l.steps[d.history.length]
  let part=''
  if(term){
    part=termWidget(vSh.ensure(q,d),d.input)
  }else if(k==='edit'||k==='json'){
    part=`<div class="terminal"><div class="termbar">${I('code',16)} ${esc(l.lang||'JSON')}</div><textarea spellcheck="false" autocomplete="off" autocapitalize="off" id="code" aria-label="Lab editor" maxlength="10000" rows="${Math.max(6,Math.min(19,d.code.split('\n').length+2))}">${esc(d.code)}</textarea></div>
    <small>${k==='edit'?'Guided patch · pattern checks only. Code is never executed.':'Exact values, types and array order. Object key order is flexible.'}</small>`
    if(k==='edit')part+='<ul class="rules">'+l.checks.map(x=>'<li>'+md(x[0])+'</li>').join('')+'</ul>'
  }else if(k==='order'){
    part=d.order.map((v,i)=>`<div class="move" data-at="${i}"><span class="num">${i+1}</span><div class="grow">${md(l.items[v])}</div>${i?btn('move '+i+' -1',I('up',16),'iconbtn','Move step '+(i+1)+' up'):''}${i<d.order.length-1?btn('move '+i+' 1',I('down',16),'iconbtn','Move step '+(i+1)+' down'):''}</div>`).join('')
  }else if(k==='match'){
    part=l.pairs.map(([a],i)=>`<label>${md(a)}<select data-value="${i}"><option value="">Select match</option>${d.order.map(j=>`<option value="${j}" ${d.values[i]===String(j)?'selected':''}>${esc(l.pairs[j][1])}</option>`).join('')}</select></label>`).join('')
  }else if(k==='fields'){
    part=l.fields.map(([a],i)=>`<label>${md(a)}<input autocomplete="off" autocapitalize="off" spellcheck="false" data-value="${i}" maxlength="600" value="${esc(d.values[i])}"></label>`).join('')
  }
  return `<div class="between"><div class="eyebrow">${I(symbols[k],16)} ${types[k]} lab</div><div class="flex">${term?'<small>Step '+(d.history.length+1)+' / '+l.steps.length+'</small>':''}${btn('restart',I('review',16),'iconbtn','Restart lab')}</div></div>
  ${term?bar(d.history.length,l.steps.length):''}${exhibit(q)}
  <p class="task">${md(term?step[0]:l.goal)}</p>${coachPanel(q,d)}${part}
  <div aria-live="polite" id="results">${questFeedback(q,d)}</div>
  <div class="actions">${btn('run',I(term?'play':'check',16,term)+(term?'Run command':'Check work'),'primary')}${coachRetry()}</div>`
}
function questFeedback(q,d){
  if(!labResult)return ''
  if(q.lab.type==='terminal'){
    if(labResult.advanced)return '<p class="success">'+I('ok',16)+' Step '+d.history.length+' complete. Your next task is above the terminal.</p>'
    if(labResult.code)return '<p class="error">The command returned an error. Review the output or open a hint for this step.</p>'
    if(labResult.code===0)return '<small>The command ran. You’re still on step '+(d.history.length+1)+'.</small>'
    return '<small>Enter a command to try this step.</small>'
  }
  if(q.lab.type==='json'){
    const issue=coachJSON(d.code,q.lab.solution)
    if(issue)return '<p class="error">'+I('lamp',16)+' '+esc(issue.title)+'</p><p>'+esc(issue.nudge)+'</p>'
  }
  if(labResult.message)return '<p class="error">'+esc(labResult.message)+'</p>'
  if(!labResult.checks?.length)return ''
  const checks=labResult.checks,passed=checks.filter(([ok])=>ok).length
  return '<div class="checks"><strong>'+passed+' of '+checks.length+' checks passed</strong>'+checks.map(([ok,label])=>`<div class="${ok?'success':'error'}">${I(ok?'ok':'close',16)}<div><b>${ok?'Pass':'Check'}</b> · ${md(label)}</div></div>`).join('')+'</div>'
}
function refreshLab(q,focus=false){
  const host=$('#lab')
  const expanded=$$('details[open]',host).map(el=>$('summary',el).textContent)
  host.innerHTML=labMarkup(q,db.drafts[q.id])
  if(expanded.length)for(const el of $$('details',host))if(expanded.includes($('summary',el).textContent))el.open=true
  if($('#output'))$('#output').scrollTop=$('#output').scrollHeight
  if(focus){
    const dest=$('#cmd')||$('#results')
    dest.tabIndex=dest.id==='cmd'?0:-1
    dest.focus({preventScroll:true})
    dest.scrollIntoView({block:'nearest'})
  }
}
function resetHelp(){labResult=null;showHint=showClue=showAnswer=false}
function runQuest(q){
  const d=db.drafts[q.id],r=evaluateLab(q.lab,d)
  if(r.passed){
    const before=profile(),old=badges(),history=d.history.slice()
    const {first,next}=complete(q)
    win={id:q.id,first,next,history,shell:d.shell,levelUp:profile().level>before.level,medals:badges().filter((b,i)=>b[3]&&!old[i][3])}
    render();return
  }
  if(r.advanced)resetHelp()
  labResult=r;save();refreshLab(q,true)
}
function victory(q){
  return `<div class="narrow"><div class="panel victory"><div class="medal">${I('trophy',38)}</div><div class="eyebrow">${win.first?'Quest complete':'Replay complete'}</div>
  <h1>${esc(q.title)}</h1><div class="flex rewards">${win.first?'<strong class="gold">'+xpIcon()+' +'+q.xp+' XP</strong>':''}${win.levelUp?'<strong class="success">Level '+profile().level+' reached</strong>':''}${win.medals.map(b=>'<span class="tag">'+I('award',16)+b[1]+'</span>').join('')}</div>
  <div class="read">${q.lab.type==='case'?'<h3>Verified repair</h3><ul class="rules">'+q.lab.fix.map(row=>'<li><b>'+esc(row[0])+'</b> · '+esc(row[1])+'</li>').join('')+'</ul><p>'+esc(q.lab.verify[0])+'</p>':''}<h3>Debrief</h3><p>${md(q.debrief)}</p>
  ${q.lab.type==='terminal'?'<details open><summary>Terminal transcript</summary><div class="terminal transcript">'+terminalLog(q.lab,win)+'</div></details>':''}
  <details><summary>Check your understanding</summary><p>${md(q.recall[0])}</p><details><summary>Show answer</summary><p>${md(q.recall[1])}</p></details></details>
  ${noteBox(q)}${win.first?'<small>Added to Review. Your first scheduled recall is tomorrow.</small>':''}</div>
  <div class="actions">${win.next?goBtn('learn/'+win.next.id,'Next lesson'+I('arrow',17),'primary'):goBtn('progress','See progress','primary')}${goBtn('path/'+q.t.id,'View path')}${btn('replay','Replay','textbtn')}</div></div></div>`
}
function article(q){
  return `<div class="narrow">${back('guide','Study library')}<section class="panel lesson article">
  <div class="between"><div class="eyebrow">${esc(q.topic)} · ${stages[q.stage]}</div>${starButton(q.id)}</div>
  <h1>${esc(q.title)}</h1>${goBtn('learn/'+q.id,I('book',17)+'Open illustrated lesson','soft')}${lesson(q)}<h3>In the field</h3><p>${md(q.debrief)}</p>${reference(q)}${noteBox(q)}
  <div class="actions">${goBtn('quest/'+q.id,'Open quest'+I('arrow',17),'primary')}${goBtn('path/'+q.t.id,'View path')}</div>
  </section></div>`
}
function searchScore(q,terms){
  const title=[q.topic,q.title,lessonCards[q.id][0],lessonCards[q.id][3]].join(' ').toLowerCase(),body=(q.search+' '+(db.notes[q.id]||'')).toLowerCase()
  let score=1
  for(let w of terms){if(title.includes(w))score+=10;else if(body.includes(w))score++;else return 0}
  return score
}
function findQuests(s,items=quests){
  const terms=s.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return items.map(q=>[q,searchScore(q,terms)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])
}
function guideResults(){
  const qs=findQuests(guideQuery,quests.filter(q=>(!guideTrack||q.t.id===guideTrack)&&(!guideStage||q.stage===Number(guideStage))&&(guideMode==='all'||guideMode==='terms'||(guideMode==='saved'?db.stars.includes(q.id):db.notes[q.id]?.trim()))))
  if(guideMode==='terms'&&qs.length){
    const cards=qs.sort((a,b)=>lessonCards[a.id][3].localeCompare(lessonCards[b.id][3]))
    return '<small>'+cards.length+' term cards</small><div class="termList">'+cards.map(q=>goBtn('learn/'+q.id,'<small>'+esc(q.topic)+'</small><strong>'+esc(lessonCards[q.id][3])+'</strong><span>'+md(lessonCards[q.id][4])+'</span>','panel')).join('')+'</div>'
  }
  return '<small>'+qs.length+' entries</small>'+(qs.length?'<div class="panel rows">'+qs.map(q=>questRow(q,true)).join('')+'</div>':blank('No entries here','Change your filters, bookmark a lesson, or add a note.'))
}
function guide(){
  return heading('Study library','Search lessons, key terms and your own notes. Open an entry to see the full explanation.')+
  `<div class="filters"><input type="search" id="guideQuery" maxlength="120" aria-label="Search study library" placeholder="Search lessons and notes" value="${esc(guideQuery)}">
  <select id="guideTrack" aria-label="Learning path"><option value="">All paths</option>${tracks.map(t=>`<option value="${t.id}" ${guideTrack===t.id?'selected':''}>${t.title}</option>`).join('')}</select>
  <select id="guideStage" aria-label="Difficulty"><option value="">All levels</option>${stages.slice(1).map((s,i)=>`<option value="${i+1}" ${Number(guideStage)===i+1?'selected':''}>${s}</option>`).join('')}</select>
  </div><div class="tabs">${['all','terms','saved','notes'].map((k,i)=>btn('filter '+k,['All entries','Key terms','Bookmarks','My notes'][i],guideMode===k?'on':'')).join('')}</div><div id="guideResults">${guideResults()}</div>`
}
function reviewView(){
  const all=quests.filter(q=>db.review[q.id]).sort((a,b)=>db.review[a.id].due.localeCompare(db.review[b.id].due)),n=due().length
  return heading('Review','Recall a solution before you turn the card over. Your ratings schedule the next review.')+
  (all.length?`<div class="panel reviewIntro"><div class="eyebrow">${I('layers',17)} Spaced repetition</div><h2>${n} due today · ${all.length} total</h2>
  <p>A new card is due tomorrow. Subsequent reviews are spaced 2 to 60 days apart. Early successes keep the same due date. “Again” brings a card back in this session. First recall and due reviews earn 10 XP each, once per card per day.</p>
  <div class="actions">${n?btn('study due','Study due cards','primary'):''}${btn('study all','Practice all',n?'soft':'primary')}</div></div>
  ${section('Review schedule')}<div class="panel rows">${all.map(q=>btn('study '+q.id,'<div class="grow"><strong>'+esc(q.title)+'</strong><small>'+esc(q.topic)+' · Box '+db.review[q.id].box+'</small></div><small>'+(db.review[q.id].due<=day()?'Due now':db.review[q.id].due)+'</small>'+I('right',16),'qrow')).join('')}</div>`:blank('Build your review deck','Each completed quest adds one card. Practice right away or come back tomorrow.',goBtn('learn/'+nextQuest().id,'Start a lesson','primary')))
}
function study(which){
  const queue=shuffle(which==='all'?quests.filter(q=>db.review[q.id]):which==='due'?due():[byId.get(which)])
  if(!queue.length)return
  cardSession={queue,n:queue.length,flipped:false,xp:0}
  go('cards')
}
function cards(){
  const s=cardSession,q=s?.queue[0]
  if(!s)return reviewView()
  if(!q)return blank('Session complete',s.n+' cards reviewed · +'+s.xp+' XP',goBtn('review','Back to review','primary'))
  let b=db.review[q.id].box
  const early=db.review[q.id].due>day()||db.review[q.id].last===day()
  return `<div class="narrow">${back('review','End session')}<div class="panel flashcard"><div class="between"><span class="eyebrow">${esc(q.topic)}</span><small>${s.queue.length} left</small></div>${bar(s.n-s.queue.length,s.n)}
  <h2>${md(q.recall[0])}</h2>
  ${s.flipped?`<div class="answer">${md(q.recall[1])}</div><div class="actions">${btn('grade again','Again')}${btn('grade good',early?'Good':'Good · '+[2,4,8,16,30,60,60][b]+'d','primary')}${btn('grade easy',early?'Easy':'Easy · '+[4,8,16,30,60,60,60][b]+'d')}</div>`:btn('flip','Reveal answer','primary')}</div></div>`
}
