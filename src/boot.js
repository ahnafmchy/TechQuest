const modal=$('#modal')
let timer
function toast(msg){clearTimeout(timer);$('#toast').textContent=msg;timer=setTimeout(()=>$('#toast').textContent='',3500)}
function pop(title,html){
  modal.classList?.remove('wideView')
  modal.innerHTML=`<div class="between"><h2>${title}</h2>${btn('close',I('close'),'iconbtn','Close dialog')}</div>`+html
  modal.setAttribute('aria-label',title)
  if(!modal.open)modal.showModal()
  else $('button',modal)?.focus({preventScroll:true})
  modal.scrollTop=0
}
function confirmAction(title,note,action,label){
  pop(title,`<p>${note}</p><div class="actions">${btn('close','Cancel')}${btn(action,label,'primary')}</div>`)
}
function globalResults(query){
  const list=findQuests(query).slice(0,25)
  const paths=tracks.filter(t=>t.title.toLowerCase().includes(query.toLowerCase().trim())).slice(0,query?5:0)
  const guides=matchingBooks(query).slice(0,query.trim()?3:0)
  let results=guides.map(t=>goBtn('chapter/'+t.id,I('book')+'<div class="grow"><strong>'+esc(fieldbook[t.id].title)+'</strong><small>'+esc(t.title)+' · Field guide</small></div>','qrow')).join('')+paths.map(t=>goBtn('path/'+t.id,I('map')+t.title,'qrow')).join('')
  const text=query.toLowerCase().trim()
  if(text&&['start here','beginner','first steps','new','basics','help','fundamentals'].some(k=>k.includes(text)))results=goBtn('start',I('compass')+'Start here · First six steps','qrow')+results
  results+=mobileSearch(query)
  if(text)results+=phoneCases.filter(t=>(t.id+' '+t.title+' '+t.goal+' phone ticket').toLowerCase().includes(text)).slice(0,4).map(t=>goBtn('phones/'+t.id,I('phone')+esc(t.title)+' · Ticket','qrow')).join('')
  results+=list.map(q=>questRow(q)).join('')
  $('#resultsList').innerHTML=results||'<p>No results. Try a protocol, command or platform.</p>'
}
function search(){
  pop('Search TechQuest','<input type="search" id="find" maxlength="120" placeholder="Try DNS, Python or SCIM" aria-label="Search quests and paths"><div id="resultsList"></div>')
  globalResults('');$('#find').focus()
}
function settings(){
  return `<div class="narrow">${heading('Settings')}
   <section class="panel setting"><div class="between"><h2>Profile</h2>${btn('join-edit','Change starting path','textbtn accent')}</div><div class="flex profileAvatars">${crewOrder.map(i=>btn('avatar '+i,avatar(i),db.avatar===i?'picked':'','Choose '+crewNames[i]+' avatar')).join('')}</div>
   <label>Display name<input id="name" maxlength="30" value="${esc(db.name)}"></label>
   <label>Daily goal<select id="goal">${[50,100,150,250].map(n=>`<option ${n===db.goal?'selected':''} value="${n}">${n} XP</option>`).join('')}</select></label>
   <label class="flex"><input id="calm" type="checkbox" ${db.calm?'checked':''}>Reduce motion</label>
   <label class="flex"><input id="big" type="checkbox" ${db.big?'checked':''}>Larger lesson text</label>
   ${btn('profile','Save settings','primary')}</section>
   <section class="panel setting"><h2>Local data</h2><p>Progress, drafts and notes live in this browser profile. Each browser, website and downloaded copy can have separate saves. Export a backup before moving it, changing browsers or clearing browsing data. Private browsing may discard progress.</p>
   <p>Backups are plain JSON. Keep copies somewhere private. Importing replaces this profile after confirmation.</p>
   <div class="actions">${btn('export',I('download',16)+'Export progress','primary')}${btn('import','Import backup')}${btn('reset','Reset progress','textbtn error')}</div>
   <hr><h3>Learning summary</h3><p>Take a Markdown list of completed topics and next steps to a new tutor. This leaves out your name, notes and drafts. Only a JSON backup can restore your progress.</p>
   ${btn('snapshot',I('download',16)+'Save learning summary','soft')}
   <input type="file" id="backup" accept=".json,application/json" hidden></section>
   <section class="panel setting"><div class="between"><h2>About TechQuest</h2>${btn('credits','Creator & credits','textbtn accent')}</div><p>Version 5.0 · ${tracks.length} paths · ${quests.length} quests · 36 mobile lessons · 12 mobile tickets. No account, background requests, telemetry or AI subscription. References open online only when you choose them.</p>
   <p>Terminals run a virtual filesystem with a subset of shell commands. Infrastructure services and incident responses are simulated. Guided code patches use text checks. JSON labs compare parsed values. Practice in an isolated test environment before touching production.</p>
   <small>Search with Ctrl or ⌘ + K. Press Escape to close a dialog. DM Sans is bundled under the SIL Open Font License.</small></section></div>`
}
function download(name,content,type='application/json'){
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}))
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function exportProgress(){download('TechQuest-'+day()+'.json',JSON.stringify(db))}
async function importProgress(file){
  if(!file)return
  try{
    if(file.size>24000000)throw Error()
    pending=parseBackup(await file.text())
    confirmAction('Replace this profile?',esc(pending.name)+' · '+Object.keys(pending.done).length+' completed quests. This will replace the current profile, including notes and drafts.','restore','Import backup')
  }catch(e){pending=null;toast('Could not read a valid TechQuest backup. Your data is unchanged.')}
}
function render(keep=false){
  const scroll=window.scrollY
  const q=byId.get(arg),t=byTrack.get(arg)
  document.body.classList.toggle('calm',db.calm)
  document.body.classList.toggle('large',db.big)
  if(!db.welcomed||setup){
    $('#shell').innerHTML=welcome()
    if(!storageOk)warnStorage()
    document.title='Welcome · TechQuest'
    if(!keep){$('#content').focus({preventScroll:true});window.scrollTo(0,0)}
    return
  }
  const pages={home,paths,start:()=>startView(arg),mobile:()=>mobileView(arg),phones:()=>phoneView(arg),books:bookShelf,chapter:()=>t?chapterPage(t):bookShelf(),learn:()=>q?learnView(q):paths(),desktops:desktopLibrary,vm:()=>workstation(arg),shift:shiftView,plan:planView,console:deskView,studio:studioView,projects:projectList,project:()=>projectView(arg,Number(location.hash.split('/')[2])),path:()=>t?pathView(t):paths(),quest:()=>q?questView(q):paths(),article:()=>q?article(q):guide(),progress,guide,review:reviewView,cards,settings,labs:labList,lab:()=>sandbox(arg)}
  const page=Object.hasOwn(pages,route)?pages[route]():home()
  $('#shell').innerHTML=nav()+`<div id="page">${topbar()}<main id="content" tabindex="-1"><button id="storage" data-act="export" hidden></button>${page}</main></div>`
  if(!storageOk)warnStorage()
  if($('#output'))$('#output').scrollTop=$('#output').scrollHeight
  document.title=(route==='home'?'Home':document.querySelector('main h1')?.textContent||'Engineering academy')+' · TechQuest'
  if(!keep)$('#content').focus({preventScroll:true})
  window.scrollTo(0,keep?scroll:0)
  if(!keep&&route==='project'&&/^#project\/[a-z0-9-]+\/\d+$/.test(location.hash))$('.milestone[open]')?.scrollIntoView({block:'start'})
}
function routeChange(){
  flushSave()
  document.body.classList.remove('menu')
  if(modal.open)modal.close()
  const [to,id='']=location.hash.slice(1).split('/')
  if(route==='vm')vmWindowReset();route=to||'home';arg=id;bookStop=0;sceneStep=0;win=null;resetHelp()
  render()
}
function go(dest){
  document.body.classList.remove('menu')
  if(modal.open)modal.close()
  if(location.hash==='#'+dest)routeChange();else location.hash=dest
}
function handle(action,target){
  const [op,a,b]=action.split(' '),q=byId.get(arg)
  if(op==='starterHint'){modal.close();return startAction('start-do',startCursor,'hint')}
  if(op==='lessonHint'){modal.close();return mobileAction('mobile-hint',arg)}
  if(op.startsWith('start-'))return startAction(op,a,b,target)
  if(op.startsWith('mobile-'))return mobileAction(op,a,b,target)
  if(op.startsWith('phone-'))return phoneAction(op,a,b,target)
  if(op==='snapshot')return download('TechQuest-study-'+day()+'.md',studySnapshot(),'text/markdown')
  if(op==='words')return explainWords()
  if(op.startsWith('join-'))return joinAction(op,a)
  if(op.startsWith('edu-'))return learnAction(op,a,b)
  if(op==='credits'){document.body.classList.remove('menu');return creditsDialog()}
  if(op==='compass')return helpPanel()
  if(op==='motion'){db.calm=!db.calm;save();render(true);$('[data-act="motion"]')?.focus({preventScroll:true});return}
  if(op.startsWith('book-'))return bookAction(op,a,b)
  if(route==='quest'&&q&&db.drafts[arg]&&['hint','clue','reveal','move','coachFocus'].includes(op))return coachAction(q,op,a,b)
  if(route==='vm'&&op.startsWith('desk-'))return deskAction(op,a)
  if(route==='vm'&&(op.startsWith('pc-')||op==='run'))return computerAction(op,a,b)
  if(route==='shift'&&(shiftActions.includes(op)||['shiftStart','ackTicket','resetShift','pickTicket','run','discardShift','shiftExport'].includes(op)))return shiftAction(op,a,b)
  if(['weekDone','selectWeek','journal'].includes(op))return planAction(op,a)
  if(route==='studio'&&op.startsWith('sim'))return studioAction(op,a)
  if(route==='console'&&(op==='run'||op.startsWith('desk-')))return deskAction(op,a)
  if(['inspect','setControl','trial','verifyChoice','clearStaged'].includes(op))return caseAction(q,op,a,b)
  switch(op){
    case 'labTab':labTab=a;render(true);break
    case 'menu':document.body.classList.add('menu');$('#sidebar .mobile').focus();break
    case 'hideMenu':document.body.classList.remove('menu');$('header .mobile').focus();break
    case 'go':go(a);break
    case 'shellHelp':terminalHelp();break
    case 'search':search();break
    case 'close':modal.close();break
    case 'export':exportProgress();break
    case 'original':download('TechQuest-recovery-'+day()+'.txt',previous,'text/plain');break
    case 'import':$('#backup').click();break
    case 'reset':confirmAction('Reset this TechQuest 5 profile?','This clears the current progress, notes and drafts. Earlier versions and exported backups stay unchanged. Export a backup first if you want to keep this profile.','wipe','Reset profile');break
    case 'wipe':case 'restore':{
      if(blocked){modal.close();toast('Save conflict. Export first and reload before replacing your data.');break}
      const old=db,wasUnreadable=unreadable;unreadable=false
      db=op==='wipe'?empty():pending
      save()
      if(!storageOk){db=old;unreadable=wasUnreadable;warnStorage();modal.close();toast('Unable to write to storage. No changes applied.');break}
      returningLearner=db.welcomed
      startResetAll();mobileResetAll();phoneResetAll()
      pending=null;setup=null;cardSession=null;go('home');toast(op==='wipe'?'Profile reset':'Backup restored');break
    }
    case 'profile':{
      db.name=$('#name').value.trim()||db.name;db.goal=Number($('#goal').value)
      db.calm=$('#calm').checked;db.big=$('#big').checked;db.avatar=Number($('.picked').dataset.act.split(' ')[1]);save();render(true);toast(storageOk?'Settings saved':'Settings applied to this session');break
    }
    case 'avatar':$('.picked').classList.remove('picked');target.classList.add('picked');break
    case 'star':{
      db.stars=db.stars.includes(a)?db.stars.filter(x=>x!==a):[...db.stars,a]
      save();target.outerHTML=starButton(a);toast(db.stars.includes(a)?'Saved to Study library':'Bookmark removed');break
    }
    case 'pin':db.featured=db.featured.includes(a)?db.featured.filter(x=>x!==a):[a,...db.featured].slice(0,3);save();render(true);toast(db.featured.includes(a)?'Pinned to Home':'Path unpinned');break
    case 'filter':guideMode=a;render(true);break
    case 'run':if(q&&db.drafts[arg])runQuest(q);break
    case 'restart':confirmAction('Restart lab?','This discards the current attempt. Your notes and past completions stay intact.','clearLab','Restart');break
    case 'clearLab':delete db.drafts[q.id];win=null;resetHelp();modal.close();render(true);break
    case 'replay':win=null;resetHelp();render();break
    case 'study':study(a);break
    case 'flip':cardSession.flipped=true;render(true);$('[data-act="grade good"]').focus();break
    case 'grade':{
      const s=cardSession
      if(!s?.flipped||!s.queue.length)return
      const card=s.queue.shift()
      s.xp+=gradeCard(card,a);if(a==='again')s.queue.push(card)
      s.flipped=false;render();break
    }
    default:if(route==='project')projectAction(op,a);else practiceAction(op,a,b,target)
  }
}
document.addEventListener('click',e=>{
  if(e.target.closest('.skip')){e.preventDefault();$('#content').focus();return}
  if(e.target.closest('nav a')){document.body.classList.remove('menu');if(e.target.closest('nav a').hash===location.hash)$('#content').focus()}
  const target=e.target.closest('[data-act]')
  if(target&&!target.disabled)handle(target.dataset.act,target)
})
document.addEventListener('input',e=>{
  const el=e.target,id=el.id
  if(id==='wordQuery'){$('#wordMatches').innerHTML=wordResults(el.value);return}
  if(route==='vm'&&el.dataset.pick){
    const key=el.dataset.pick
    computerAction(key==='snapshot'?'pc-snapshot':'pc-set',key==='snapshot'?el.value:key,el.value)
    $('[data-pick="'+key+'"]')?.focus({preventScroll:true});return
  }
  if(route==='vm'&&id==='cmd'){db.vms[arg].input=el.value;scheduleSave();return}
  if(id==='joinName'&&setup){setup.name=el.value;$('#nameHint').textContent='';return}
  if(id==='topicSearch'){topicFilter=el.value;$('#topicRows').innerHTML=topicRows(byTrack.get(arg));return}
  if(route==='shift'&&id==='handoff'){db.shift.tickets[db.shift.focus].note=el.value;scheduleSave();return}
  if(route==='console'&&id==='cmd'){activeDesk().input=el.value;scheduleSave();return}
  if(route==='console'&&id==='orderPick'){activeDesk().order=+el.value;save();render(true);return}
  if(id==='weekNote'){const r=db.plan.entries[db.plan.active]??={text:'',signed:false};r.text=el.value;if(!r.text.trim())r.signed=false;scheduleSave();return}
  if(id==='findBook'){bookQuery=el.value;$('#shelf').innerHTML=bookGrid();return}
  if(id==='find'){globalResults(el.value);return}
  if(id==='guideQuery'||id==='guideStage'||id==='guideTrack'){
    guideQuery=$('#guideQuery').value;guideTrack=$('#guideTrack').value;guideStage=$('#guideStage').value;$('#guideResults').innerHTML=guideResults();return
  }
  if(el.dataset.note){db.notes[el.dataset.note]=el.value;scheduleSave();return}
  if(route==='project'){projectInput(el);return}
  if(route==='quest'&&db.drafts[arg]){
    const d=db.drafts[arg]
    if(id==='cmd')d.input=el.value
    else if(id==='code')d.code=el.value
    else if(el.dataset.value!==undefined)d.values[Number(el.dataset.value)]=el.value
    else return
    labResult=null;if($('#results'))$('#results').innerHTML=''
    refreshCoaching(byId.get(arg),d)
    scheduleSave()
  }else if(route==='lab')practiceInput(el)
})
document.addEventListener('change',e=>{if(e.target.id==='backup'){importProgress(e.target.files[0]);e.target.value=''}})
document.addEventListener('keydown',e=>{
  if(e.isComposing)return
  if(setup&&!modal.open){
    if(e.key==='Enter'&&e.target.id==='joinName'){e.preventDefault();joinAction('join-next')}
    return
  }
  if(e.key==='Escape'){document.body.classList.remove('menu');return}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search();return}
  const termDraft=route==='vm'?db.vms[arg]:route==='console'?activeDesk():db.drafts[arg]
  if(e.target.id==='cmd'&&termDraft?.shell){
    if(e.key==='Tab'&&!e.shiftKey&&e.target.value){
      const completed=vSh.completeWord(termDraft.shell,e.target.value)
      if(completed!==e.target.value){e.preventDefault();e.target.value=termDraft.input=completed;scheduleSave();return}
    }
    if(e.ctrlKey&&e.key.toLowerCase()==='l'){
      e.preventDefault();termDraft.shell.log=[];$('#output').innerHTML='';scheduleSave();return
    }
  }
  if(e.target.id==='cmd'&&['ArrowUp','ArrowDown'].includes(e.key)&&termDraft){
    const d=termDraft,el=e.target,h=d.shell?.hist||d.history
    let i=Number(el.dataset.history??h.length)
    if(i===h.length)el.dataset.saved=el.value
    i=Math.min(h.length,Math.max(0,i+(e.key==='ArrowUp'?-1:1)))
    el.dataset.history=i;el.value=d.input=h[i]??el.dataset.saved
    e.preventDefault();el.setSelectionRange(el.value.length,el.value.length);scheduleSave();return
  }
  if(e.key!=='Enter'||e.repeat)return
  if(modal.open){if(e.target.id==='find'){$('#resultsList button')?.click();e.preventDefault()}return}
  if(e.target.id==='cmd'||(e.target.id==='code'&&(e.metaKey||e.ctrlKey))){e.preventDefault();handle('run')}
})
document.addEventListener('pointerdown',e=>{
  if(route!=='vm'||pcWindow.max||!e.target.closest('#vmDrag')||e.target.closest('button')||e.button!==0)return
  const el=$('#vmWindow'),area=el.parentElement,limitX=Math.max(0,(area.clientWidth-el.offsetWidth)/2),limitY=Math.max(0,(area.clientHeight-el.offsetHeight)/2)
  dragPC={el,x:e.clientX-pcWindow.x,y:e.clientY-pcWindow.y,limitX,limitY,id:e.pointerId}
  el.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
  if(!dragPC||e.pointerId!==dragPC.id)return
  const {el,x,y,limitX,limitY}=dragPC
  pcWindow.x=Math.min(limitX,Math.max(-limitX,e.clientX-x));pcWindow.y=Math.min(limitY,Math.max(-limitY,e.clientY-y))
  el.style.setProperty('--px',pcWindow.x+'px');el.style.setProperty('--py',pcWindow.y+'px')
})
document.addEventListener('pointerup',()=>dragPC=null)
document.addEventListener('pointercancel',()=>dragPC=null)
window.addEventListener('resize',()=>{if(route==='vm'&&$('#vmWindow')){pcWindow.x=pcWindow.y=0;$('#vmWindow').style.setProperty('--px','0px');$('#vmWindow').style.setProperty('--py','0px')}})
window.addEventListener('pagehide',flushSave)
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushSave()})
window.addEventListener('hashchange',routeChange)
window.addEventListener('storage',e=>{if((e.key===KEY||e.key===null)&&e.newValue!==previous){blocked=true;storageOk=false;warnStorage()}})
finalizeCourse()
tracks.sort((a,b)=>sequence.indexOf(a.id)-sequence.indexOf(b.id))
quests.sort((a,b)=>tracks.indexOf(a.t)-tracks.indexOf(b.t)||a.index-b.index)
for(const q of quests)q.search=[...(lessonCards[q.id]||[]),q.t.title,q.topic,q.brief,q.lesson.join(' '),q.evidence,q.lab.inspect?.flat().join(' '),q.debrief,q.lab.goal,q.lab.lang,q.lab.shell,q.recall.join(' ')].join(' ')
loadProfile()
returningLearner=db.welcomed
routeChange()
connectMotion()
