// Coaching reads the same draft that will be graded. It must never run a
// command, make a choice for the learner, or unlock an answer on its own.
let showClue=false
const shellNudges={
 'disk-space':['A filesystem can hold many folders. Start with the filesystem total before measuring individual folders.','Compare the rows directly below home. The total for home already includes those rows.','Keep the same depth and units. Change only the starting folder so you can see the next layer.'],
 'print-queue':['The display label and the short service name can differ. Use the name in the service record.','Read the status you just found. Which action restores a stopped service without changing its startup policy?','Silence from a command can mean it succeeded. Repeat the original observation to find out.'],
 'systemd-dropin':['Look at the definition on disk and any overrides that supply a new command line.','The manager may still hold its old copy. Refresh the definitions before touching the running process.','Reloading definitions left the old process alive. Which service action replaces it?','Look for a new process and the intended argument. A green status alone would miss an old path.'],
 'inode-pressure':['The first measurement is about bytes. Point your capacity check at the folder where the write failed.','Small files can exhaust the filesystem’s supply of file records while there is room for more bytes.','A one-level count of file records can isolate the busiest subfolder. Keep other mounts out of the count.'],
 'compare-dns':['Target the office resolver by address. Save both the returned address and the time left on its answer.','Keep the name and record type fixed. Ask the authoritative server itself for the answer it serves.','Return to the resolver you tried first. Compare its address with the one from the authoritative server.'],
 'trace-handoff':['Follow the identifier on the receipt. Search for the entire field so unrelated numbers stay out of the results.','The first matching line names the next service. Reuse the same trace field in that service’s file.','The next line points to the storage layer. Look for the original decision before the error returned upstream.'],
 'secret-inventory':['The declared version is one column. Compare that column exactly so similarly named releases stay out.','A declaration describes the plan. Reuse the same test on the inventory of workloads that actually ran.','Look in the post-change sample. This time check for the replacement version.','Seeing a replacement does not prove every old copy is gone. Test the earlier version against the new sample.'],
 'bash-path':['Print one marked value per argument. The number of marks tells you how the shell split the path.','Keep the format. Put the variable expansion between double quotes so it reaches the command as one argument.','Count lines in the file. Keep the filename as one argument just as you did in the previous step.'],
 'ps-services':['Start with the whole service list. Each object has a name, a display label and a status.','Pass those objects to a filter. Use a property comparison so you keep only objects with the requested state.','Use the short name in the filtered output to request just that service.'],
 'api-read':['Inspect the response headers as well as the body. Start with the ticket address given in the brief.','Find the link to the team in the first response. Keep the original site and replace the path.'],
 'git-index':['Read the short status in columns. A file can have one change ready to commit and a second one still in progress.','Compare your working files against the index to isolate edits made after staging.','Now compare the index against the last commit. That patch is what the next ordinary commit would include.'],
 'docker-local':['Read the port mapping from the laptop toward the app. Include the local interface, host port and container port.','Send the request from the laptop. Use the published host port to reach the health path.','Find the ID returned at startup. Target that exact running instance so the image stays available.'],
 'git-inverse':['Find the short ID next to the message for the drill. Keep the other changes in place.','Read the patch belonging to that ID before you decide what belongs in the inverse.','Create a new commit that undoes the chosen change and keeps the shared history intact.','Compare the latest two commits in chronological order to inspect only the inverse.'],
 's3-key':['Start with a prefix listing. Names are case-sensitive, and the prefix is part of the object key.','Use the complete key returned by the listing. You can inspect metadata without retrieving the body.'],
 'terraform-first-plan':['Prepare the working directory before asking Terraform to check its configuration.','Check for configuration errors before generating a change proposal.','Capture the proposal in a file so a reviewer sees exactly what was planned.','Read the file you just saved. Review does not require applying the changes.'],
 'sql-transfer':['Open a transaction so you can undo the exercise as a unit.','Both sessions must request the rows in a consistent order. Lock them for update. The next clue shows the statement.','Run the supplied transfer routine inside this transaction. Keep the source and destination in the given order.','Both a commit and a rollback can preserve a total. This drill must also restore each original balance.','After undoing the exercise, use one aggregate over all teams to verify the total.']
}
// Start each code repair with a thought experiment about the failing rule.
const patchNudges={
 'event-window':['Which log records changes to a Windows background service? Check the location before narrowing the event.','A service installation and an unexpected exit have different IDs. Find the one that would explain this interruption.','Put the two timestamps on a timeline. Can the query reach the reported exit while moving forward?'],
 'proxy-boundary':['Try the bare domain, a real child and a near match like othercorp.example. A suffix alone can accidentally accept all three.','Imagine the proxy is offline. Read the alternatives in the returned string and predict where the browser would connect.'],
 'log-allowlist':['Review each key as if a support ticket were about to be shared. Which ones contribute to timing, status and correlation?','Try an event with one approved field missing and one new private field. The output should include neither.'],
 'python-queue':['Think about a ticket aged 42 minutes with ID 17. Which number should appear in the report?','Trace a ticket that has waited exactly 30 minutes through the filter.'],
 'python-counter':['Each event already has a route. Can Counter consume those names as they arrive, one at a time?','Test the filter mentally with 499, 500, 599 and 600. Only the middle two belong.'],
 'bash-pipefail':['A pipeline normally reports the final program’s status. What needs to change before either command starts?','Every new command replaces the previous exit status. Check what the script does immediately after the pipeline.'],
 'ps-catch':['Square brackets belong to the filename in this exercise. Choose the parameter that treats them as ordinary text.','A command can report an error and still continue. The catch block needs an error that stops normal execution.','Compare the status seen by the parent process on success and failure. Can it tell the two apart?'],
 'python-subprocess':['Imagine a path containing three spaces. The checker should still receive that entire path as one argument.','Returning from a process and returning successfully are different events. Ask the wrapper to surface a failed status.','Decide how long the caller can afford to wait. Apply that limit to the child process.'],
 'python-replay':['Run the same event twice in your head. On the second delivery the key already exists. What should happen to the stored row?','The checkpoint is at 20. An old event at 14 arrives. Which position should the next worker see?','The same table can track more than one stream. Check the scope of the write.'],
 'api-projection':['An old and a new snapshot describe one ticket. Which field stays the same across those updates?','If you store only the state, the next comparison will rely on an outdated revision.','Compare the incoming revision with the stored one as part of the write. Imagine an exact replay too.'],
 'mcp-stdio':['A client tries to parse every line it receives on standard output. Which stream can carry human-readable diagnostics?','Count the lines made by pretty printing. The receiving process reads one complete message at a time and may be waiting on a buffer.'],
 'ai-loop':['With one slot left, compare a batch of one call and a batch of two. Test the total before dispatching either.','Imagine an error halfway through the batch. Which accounting step must already have happened?'],
 'ci-promotion':['If the build finishes first, which job could still be deciding whether the artifact is safe to ship?','The runner chooses the machine. A different setting selects the release rules and approvals.','Suppose another image gets tagged while the tests run. Identify the output tied to this build.','A later step already reads the chosen image. Keep that part of the contract in place.'],
 'tf-moved':['You are describing a rename of an existing object. Keep the block that tells Terraform about an address change.','Compare the state listing with the new configuration. Start the mapping with the existing address.','Trace the rename forward from the state address to the new configuration.'],
 'sql-queue':['The reader needs to see both the ticket and when it entered the queue.','Compare the stored values in the evidence with the condition that selects rows.','Two tickets arrive in the same second. Which field will make their order repeatable?','Sort the full set of qualifying rows first. Then return just the requested number.'],
 'sql-outer':['An unmatched agent still has one output row, but the ticket side is empty. Count a field that exists only on a matched ticket.','Which table needs to keep every row even when the other table has no match?','A condition in WHERE can remove a row that the outer join just preserved. Try moving it into the match condition.','Read a status directly from the data. Check the case of each letter.'],
 'sql-having':['A ticket can have three tags. Count the ticket once even if it appears in three rows.','Filter out closed tickets before calculating one total per queue.','Compare a queue with two distinct tickets to one with exactly three. The threshold should count the same thing as the displayed total.'],
 'sql-window':['Two devices should each have a first-place event. Restart the ranking for each group.','Sort by time first. Ask which event should win if two timestamps agree.','Once each device has a first-place event, which rows does the outer query need to keep?'],
 'sql-index':['Begin with the field shared by every row on one tenant’s page. This keeps a tenant’s entries together.','Walk through two tickets with the same opening time. The index should support the tie-breaker too.'],
 'promql-tail':['A percentile from ten samples deserves different weight than one from ten thousand. Combine bucket traffic first.','Which labels distinguish one service from another and one latency bucket from the next?','Instances restart independently. Correct for counter resets on each series before combining their traffic.']
}
function coachJSON(text,expected){
  const kind=v=>v===null?'null':Array.isArray(v)?'array':typeof v
  let actual
  try{actual=JSON.parse(text)}catch(e){
    const place=e.message.match(/line\s+(\d+)\s+column\s+(\d+)/i)
    const at=place?' near line '+place[1]+', column '+place[2]:''
    return {title:'Fix the JSON syntax'+at,nudge:'Check the punctuation just before the error. Use double quotes around keys and strings. Separate entries with a comma and leave the final entry without one.',line:place?Number(place[1]):0}
  }
  // Follow the expected document rather than recursing through arbitrary input.
  function difference(a,b,path){
    if(a===b)return
    if(kind(a)!==kind(b))return {title:'Check the type at '+path,nudge:'The current type is '+kind(a)+'. The expected type is '+kind(b)+'. '+({boolean:'Use true or false without quotation marks.',number:'A number in quotes becomes text.',string:'Put double quotes around text.',array:'Wrap the items in square brackets.',object:'Wrap the key and value pairs in curly braces.',null:'Use null without quotation marks.'})[kind(b)]}
    if(Array.isArray(b)){
      if(a.length!==b.length)return {title:'Check the list at '+path,nudge:'There should be '+b.length+' '+(b.length===1?'item':'items')+' here. Check the list length and keep the requested order.'}
      for(let i=0;i<b.length;i++){
        const issue=difference(a[i],b[i],path+'['+i+']')
        if(issue)return issue
      }
    }else if(b!==null&&typeof b==='object'){
      for(const key of Object.keys(b)){
        if(!Object.hasOwn(a,key))return {title:'A key is missing at '+path,nudge:'Look for “'+key+'” at this level. Check capitalization and nesting first.'}
      }
      if(Object.keys(a).length>Object.keys(b).length)return {title:'Extra key at '+path,nudge:'Compare the keys here with those requested. Leaving an unwanted key set to null still sends it.'}
      for(const key of Object.keys(b)){
        const issue=difference(a[key],b[key],path+'.'+key)
        if(issue)return issue
      }
    }else return {title:'Revisit '+path,nudge:'The type is right. Compare the value with the evidence.'+(typeof b==='string'?' Look for differences in spelling, spaces or case.':typeof b==='number'?' Check units and rounding.':'')}
  }
  return difference(actual,expected,'$')
}
function fieldShape(value){
  const v=String(value)
  if(/^\d+$/.test(v))return 'Write a whole number. You can leave off the units.'
  if(/^\d+\.\d+$/.test(v))return 'Enter a decimal number. Check the requested precision.'
  if(/^\d{2}:\d{2}(:\d{2})?$/.test(v))return 'Use '+(v.length===8?'HH:MM:SS':'HH:MM')+' in 24-hour time.'
  if(/^\d+(\.\d+){3}$/.test(v))return 'Write four decimal numbers separated by dots.'
  if(v.startsWith('/'))return 'Give the full path starting with a slash.'
  if(v.startsWith('https://'))return 'Give the full address including the scheme.'
  if(v.length===1)return 'Enter a single character.'
  return 'Use the exact label or format requested.'
}
function coachCase(l,d,card,result){
  const c=d.incident,first=c.choice.indexOf(-1),unseen=l.inspect.findIndex((_,i)=>!c.seen.includes(i))
  const last=c.runs.at(-1),failure=last?.findIndex((v,i)=>v>0&&c.choice[i]===v)??-1
  const term=card[3]+' · '+card[4]
  if(c.ready)return {
    title:result?.message?'That check left a gap':'Prove the change worked',
    nudge:result?.message?'A successful test of one component can leave the original problem in place. Pick a check that would catch that.':'What would the affected person need to do successfully? Check the original task and everything the brief says to preserve.',
    clue:card[1],target:'.verification button',cta:'Review the checks'
  }
  if(failure>=0)return {
    title:'Revisit “'+l.fix[failure][0]+'”',
    nudge:l.fix[failure][last[failure]+1][1],
    clue:card[1],target:'[data-act^="setControl '+failure+' "]',cta:'Review this choice'
  }
  if(unseen>=0)return {
    title:'Read “'+l.inspect[unseen][0]+'” next',
    nudge:'Compare that evidence with “'+l.inspect[c.view][0]+'”. Find one detail that would rule out a choice for “'+l.fix[Math.max(first,0)][0]+'”.',
    clue:term,inspect:unseen,cta:'Open the evidence'
  }
  if(first>=0)return {
    title:'Start with “'+l.fix[first][0]+'”',nudge:term,
    clue:card[1],target:'[data-act^="setControl '+first+' "]',cta:'Review the options'
  }
  return {
    title:'Predict the result',nudge:'You have a choice in every row. Predict what will change and what should stay the same, then test the change in the simulator.',
    clue:card[1],target:'[data-act="trial"]',cta:'Go to test'
  }
}
function coachPlan(q,d,result=labResult){
  const l=q.lab,card=lessonCards[q.id],type=l.type
  if(type==='case')return coachCase(l,d,card,result)
  if(type==='terminal'){
    const i=d.history.length,step=l.steps[i]
    if(!step)return null
    const changed=d.shell&&d.shell.cwd!==d.shell.home&&['trace-handoff','secret-inventory'].includes(q.id)
    return {
      title:changed?'Return to the starting folder':result?.code?'Check the last command':'Step '+(i+1)+' of '+l.steps.length,
      nudge:changed?'The files for this task are in your home folder. Run `cd ~` to return there.':shellNudges[q.id]?.[i]||card[1],
      clue:step[3],target:'#cmd',cta:'Try a command'
    }
  }
  let title,nudge,clue=l.hint,target='#code',cta='Go to editor',line
  if(type==='edit'){
    const i=l.checks.findIndex(([,pattern])=>!pattern.test(d.code))
    if(i>=0){
      const rule=l.checks[i]
      title=rule[0]
      nudge=patchNudges[q.id]?.[i]||card[1]
      clue=rule[2]
    }
  }
  if(type==='json'){
    const issue=coachJSON(d.code,l.solution)
    if(issue){
      ;({title,nudge,line}=issue)
      if(!title.includes('syntax'))nudge+=' The $ sign marks the start of the document.'+(title.includes('[')?' List positions start at zero.':'')
    }
  }
  if(type==='fields'||type==='match'){
    const fields=type==='fields',rows=fields?l.fields:l.pairs
    const duplicate=fields?-1:d.values.findIndex((v,i)=>v!==''&&d.values.indexOf(v)<i)
    const i=duplicate>=0?duplicate:rows.findIndex((row,j)=>fields?!row[1].some(v=>norm(String(v)).toLowerCase()===norm(d.values[j]).toLowerCase()):d.values[j]!==String(j))
    if(i>=0){
      title='Row '+(i+1)+' · '+rows[i][0]
      target='[data-value="'+i+'"]'
      cta='Go to row '+(i+1)
      if(fields){
        nudge=(d.values[i].trim()?'Recheck this answer against the evidence. ':'')+fieldShape(rows[i][1][0])
        clue=rows[i][2]
      }else nudge=duplicate>=0?'This option is also in row '+(1+d.values.indexOf(d.values[i]))+'. Each option belongs to just one row. Compare the two descriptions.':'Each option belongs to one row. Look for the detail that makes this row different from the others.'
    }
  }
  if(type==='order'){
    const i=d.order.findIndex((v,i)=>v!==i)
    if(i>=0){
      title='Focus on position '+(i+1)
      nudge=(i?'The steps above it are in the right order. ':'')+'Ask what needs to happen before this step can work. Use the arrows to bring an earlier action up from below.'
      target='.move[data-at="'+i+'"] button'
      cta='Go to position '+(i+1)
    }
  }
  return title?{title,nudge,clue,target,cta,line}:{title:'Ready to check',nudge:'Your draft matches the exercise checks. Explain why your changes work, then submit it.',target:'[data-act="run"]',cta:'Go to check'}
}

function coachSummary(q,d){
  const l=q.lab
  switch(l.type){
    case 'case':{
      const c=d.incident
      return c.ready?'Choose a recovery test':c.choice.includes(-1)?'Choose one per row':'Ready to test'
    }
    case 'json':case 'edit':return 'Ctrl or ⌘ + Enter to check'
    case 'fields':return 'Use the evidence'
    case 'match':return 'Use each option once'
    case 'order':return 'Use the arrows to reorder'
    case 'terminal':return 'Try `help` for commands'
  }
}
function coachGuidance(q,d){
  const plan=coachPlan(q,d)
  if(!plan)return ''
  const expert=q.stage===4&&!db.done[q.id]&&!db.usedHelp.includes(q.id)
  return `<div class="coachCopy">
    <strong>${md(plan.title)}</strong><p>${md(plan.nudge)}</p>
    ${showClue&&plan.clue?'<div class="coachClue"><b>Another clue</b><p>'+md(plan.clue)+'</p></div>':''}
    <div class="coachLinks">${btn('coachFocus',esc(plan.cta)+I('arrow',16),'textbtn coachJump')}
    ${plan.clue&&!showClue?btn('clue',I('lamp',16)+'Another clue','textbtn'):''}
    ${showClue&&(plan.clue||showAnswer)?btn('reveal',showAnswer?'Hide solution':'Show solution','textbtn accent'):''}</div>
    ${showClue&&plan.clue&&!showAnswer&&expert?'<small>Hints keep this quest eligible for the Solo run badge. Showing the solution rules it out.</small>':''}
    ${showClue&&showAnswer?'<div class="coachAnswer" tabindex="-1"><strong>'+(q.lab.type==='terminal'?'One command for this step':'One solution')+'</strong><pre tabindex="0">'+esc(solutionFor(q.lab,d))+'</pre><small>Try it yourself, then explain what changed.</small></div>':''}
    </div>`
}
function coachPanel(q,d){
  return `<section class="coachPanel" aria-label="Quest help">
    <div class="coachBar"><button type="button" data-act="hint" aria-controls="coachDetails" aria-expanded="${showHint}">${avatar(crewNames.indexOf('Robot'))}${showHint?'Hide hints':'Need a hint?'}${I(showHint?'up':'down',14)}</button>
      ${showHint?goBtn('learn/'+q.id,I('book',16)+'Review lesson','textbtn'):'<small>'+md(coachSummary(q,d))+'</small>'}
    </div>
    <div id="coachDetails" ${showHint?'':'hidden'}>${showHint?coachGuidance(q,d):''}</div>
    </section>`
}
function refreshCoaching(q,d){
  if(!showHint)return
  const host=$('#coachDetails')
  if(!host)return
  const content=coachGuidance(q,d)
  if(host._copy!==content){host.innerHTML=content;host._copy=content}
}
function coachGoto(el){
  if(!el)return
  el.focus({preventScroll:true})
  el.scrollIntoView({block:'nearest'})
}
function coachAction(q,op,a,b){
  const d=db.drafts[q.id]
  if(op==='coachFocus'){
    const plan=coachPlan(q,d)
    if(!plan)return
    if(plan.inspect!==undefined){
      caseAction(q,'inspect',String(plan.inspect))
      coachGoto($('.evidencePane pre'))
      return
    }
    const el=$(plan.target,$('#lab'))
    coachGoto(el)
    if(plan.line&&el?.id==='code'&&plan.line<=d.code.split('\n').length){
      const start=d.code.split('\n').slice(0,plan.line-1).reduce((pos,line)=>pos+line.length+1,0)
      el.setSelectionRange(start,start+d.code.split('\n')[plan.line-1].length)
      el.scrollTop=Math.max(0,plan.line-3)*parseFloat(getComputedStyle(el).lineHeight)
    }
    return
  }
  if(op==='move'){
    const x=Number(a),y=x+Number(b),arr=d.order
    if(q.lab.type!=='order'||!Number.isInteger(x)||x<0||x>=arr.length||!Number.isInteger(y)||y<0||y>=arr.length||!(Math.abs(y-x)===1))return
    ;[arr[x],arr[y]]=[arr[y],arr[x]]
    save();labResult=null;refreshLab(q)
    // Follow the same item in the same direction until it reaches the edge.
    coachGoto($('[data-act="move '+y+' '+b+'"]')||$$('.move')[y]?.querySelector('button'))
    return
  }
  if(op==='hint'){
    if(a==='retry'&&showHint){
      coachGoto($('.coachBar button'));$('.coachPanel')?.scrollIntoView({block:'nearest'});return
    }
    showHint=!showHint
    showClue=showAnswer=false
  }
  if(op==='clue')showClue=true
  if(op==='reveal'){
    showAnswer=!showAnswer
    if(showAnswer&&!db.done[q.id]&&!db.usedHelp.includes(q.id)){
      db.usedHelp.push(q.id);save()
    }
  }
  // Only the help panel changes. Leave the cursor, code, log, open evidence
  // and text selection alone when a hint is requested.
  const host=$('.coachPanel')
  if(!host)return
  host.outerHTML=coachPanel(q,d)
  const next=op==='hint'?'hint':'reveal'
  $('[data-act="'+next+'"]')?.focus({preventScroll:true})
  const focus=showAnswer?$('.coachAnswer'):$('.coachPanel')
  focus?.scrollIntoView({block:'nearest'})
}

function coachRetry(failed=false){
  if(!failed&&(!labResult||labResult.advanced||labResult.code===0))return ''
  return btn('hint retry',I('lamp',16)+'Help with this step','textbtn coachRetry')
}
