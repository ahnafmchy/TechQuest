// The assistant is a local collection of tips. No requests or sensors.
function companion(){
 return `<span aria-hidden="true" class="bot"><svg viewBox="0 0 64 64" fill="none">
 <g stroke="#202534" stroke-width="2.1" stroke-linejoin="round">
 <path d="M32 17V9" stroke="#95a1cb" stroke-width="4"/>
 <circle class="beacon" cx="32" cy="8" r="4.5" fill="#ffc676"/>
 <path fill="#8c9ac3" d="M17 33h30l-4 20-7 5h-8l-7-5Z"/>
 <path fill="#f6f7ff" d="M18 40h28l-5 12-6 3h-6l-6-3Z"/>
 <rect x="2" y="24" width="60" height="15" rx="6" fill="#ff9759"/>
 <rect x="7" y="13" width="50" height="32" rx="13" fill="#bdc9ef"/>
 <rect x="8" y="12" width="48" height="30" rx="13" fill="#fcf8f5"/>
 <rect x="13" y="17" width="38" height="21" rx="9" fill="#13243a"/>
 <path d="M29 49h6" stroke="#ed8047" stroke-width="3" stroke-linecap="round"/></g>
 <g class="gaze"><g class="blink" fill="#77f5f1"><rect x="21" y="23" width="5" height="9" rx="2.5"/><rect x="38" y="23" width="5" height="9" rx="2.5"/></g><path d="M29 30q3 4 6 0" stroke="#a4fff6" stroke-width="1.7" stroke-linecap="round"/></g>
 <path d="M18 32h4m20 0h4" stroke="#ff966d" stroke-width="2"/></svg></span>`
}
function glimmers(n){
 return '<div class="glints" aria-hidden="true">'+seq(n,i=>`<i style="left:${(i*37+9)%96}%;top:${(i*29+17)%96}%;--lag:-${(i*13)%9}s;--dur:${7+i%5}s"></i>`).join('')+'</div>'
}
function creditsDialog(){
 const links=Object.entries(creditData.profiles).map(([label,url],n)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="social">${I(['code','pair','grid'][n],19)}<span class="grow">${esc(label)}</span>${I('open',16)}</a>`).join('')
 pop('Creator & credits',`<div class="signature">${glimmers(8)}${companion()}<div class="eyebrow">Created by</div><h3>${esc(creditData.creator)}</h3></div><p>TechQuest is a place to take things apart, make mistakes and learn how to put them back together. You can keep learning offline, at your own pace.</p>
 <div class="profileLinks">${links}</div>
 <small>These links open online in a new tab. Your learner profile stays on this device.</small><hr>
 <small>TechQuest 5.0 · DM Sans, SIL Open Font License. Original illustrations and course material developed with AI assistance. References belong to their respective authors.</small>`)
}
function helpPanel(){
 const q=byId.get(arg),t=byTrack.get(arg)||q?.t
 const support={
   start:'Follow the robot and try the controls in the practice window. Hint gives you a clue. Show me highlights what to press. Repeat any step as often as you like.',
   mobile:'Pick a topic and try the three clues in the example. Read the explanation, then try the decision. You can retry without losing points.',
   phones:'Read the request, look for evidence and try the controls on the simulated device. Follow the hint if you get stuck. The ticket is safe to reset.',
   home:'New to IT? Choose Start here. For a topic you know, choose Study first to see an example. Start quest when you’re ready to work on the problem. You can leave and come back.',
   learn:'Tap a picture to follow the example. Explain the final step out loud, then open Check your understanding. Mark as read saves your reading progress.',
   quest:'Start with a small hint. You can ask for a stronger clue and choose whether to see the answer. Your work stays in place.',
   vm:'Read the inbox and event log first. Try one change in Settings or Files and test it. A failed check tells you what still needs work.',
   studio:'Change one thing and watch the model. Look at which checks turn green. Undo lets you try a different approach.',
   chapter:'Read the example, explore the highlighted parts of the screenshot, then open the practice task. Each step has its own check mark.',
   books:'Pick a subject. Read the guide in order, or select Explore for a screenshot walkthrough. Each guide ends with a practice task.',
   console:'Files and Shell share a disk. Try `pwd`, then `ls`. Use the Up arrow for history or Tab to complete a path. Type `help` for more commands.',
   project:'Open a milestone, download its inputs and build in your own folder. Record evidence for each check. The checklist is self-assessed.',
   shift:'Check deadlines and customer impact. Acknowledge the highest priority ticket, gather evidence and test one fix. Save a handoff before closing.',
   review:'Finish a quest to add its review card. Say the answer before you reveal it. Choose Again to see the card later this session.',
   plan:'Choose a week, study its lessons and try the assignment. Record what you tested before signing off. You can jump to any week.'
 }
 const choices=[]
 if(route==='phones'&&phoneCases.some(t=>t.id===arg)){
   if(!phoneMemory[arg]?.done)choices.push(['phone-tip','lamp','Show the next step'])
   choices.push(['go mobile/'+arg,'book','Read the lesson'],['go phones','list','Browse mobile tickets'])
 }
 if(route==='start'){
   const step=startSteps.find(s=>s.id===startCursor)
   if(step&&startRun(step.id).phase<step.phases.length)choices.push(['starterHint','lamp',startRun(step.id).hint?'Show me what to press':'Give me a hint'])
 }
 if(route==='mobile'){
   const l=mobileLessons.find(s=>s.id===arg)
   if(l&&!mobileState(l).hint)choices.push(['lessonHint','lamp','Show a hint for this decision'])
   choices.push(l?['go phones/'+l.ticket,'phone','Open the related ticket']:['go phones','phone','Find a ticket to practice'])
 }
 if(route!=='start')choices.push(['go start','compass','Walk through the basics'])
 choices.push(['words','book','Explain an unfamiliar term'])
 if(route==='quest'&&q&&db.drafts[q.id])choices.push(['book-hint','lamp','Show a hint for this step'],['go learn/'+arg,'book','Return to the lesson'])
 if(route==='vm'&&vmTask(arg))choices.push(['book-vmhint','lamp','Show ticket hint'],['go learn/'+vmTask(arg).quest,'book','Read the related lesson'])
 if(route==='studio'&&t&&!db.studios[arg]?.won)choices.push(['book-simhint','lamp','Show simulator hint'])
 if(t&&route!=='chapter')choices.push(['go chapter/'+t.id+'/tour','target','Explore the lab screenshot'])
 if(route==='console'||(q?.lab.type==='terminal'&&route==='quest'))choices.push(['shellHelp','terminal','Shell commands'])
 if(!t&&!['mobile','phones','start'].includes(route)){
   const focus=homeFocus()
   choices.push(['go '+(focus?.to||'learn/'+nextQuest().id),'book','Continue my lesson'])
 }
 choices.push(['go books','list','Browse the field guides'],['search','search','Find a topic'],['go settings','settings','Text size, motion & backups'])
 pop('Need a hand?',`<div class="helpIntro">${companion()}<p>${md(support[route]||'Choose a topic or search for a command. The lessons have short examples. The field guides explain how the ideas fit together.')}</p></div><div class="helpChoices">${choices.map(([op,icon,txt])=>btn(op,I(icon,19)+'<span class="grow">'+txt+'</span>'+I('right',16),'qrow')).join('')}</div>`)
}
function connectMotion(){
 if(typeof window.matchMedia!=='function'||typeof window.requestAnimationFrame!=='function')return
 const media=window.matchMedia('(prefers-reduced-motion: reduce)')
 let last=null,frame=0,active=null,fade,face=null
 const calm=()=>db.calm||media.matches||document.hidden
 function clear(){
   active?.classList.remove('tracking')
   active=null;last=null
   face?.style.removeProperty('--look-x');face?.style.removeProperty('--look-y');face=null
 }
 function paint(){
   frame=0
   if(!last||calm()){clear();return}
   const {x,y,card}=last
   // Only the tiny face follows global movement. Other light stays on the hovered surface.
   const xUnit=(x/window.innerWidth-.5)*2,yUnit=(y/window.innerHeight-.5)*2
   if(!face?.isConnected||modal.open!==!!face.closest('dialog'))face=$(modal.open?'dialog .bot':'.assist .bot,.academyArt .bot')
   face?.style.setProperty('--look-x',(xUnit*3.7).toFixed(2)+'px')
   face?.style.setProperty('--look-y',(yUnit*2.6).toFixed(2)+'px')
   if(active!==card){active?.classList.remove('tracking');active=card}
   if(card?.isConnected){
     const r=card.getBoundingClientRect()
     card.style.setProperty('--spot-x',Math.round(x-r.left)+'px')
     card.style.setProperty('--spot-y',Math.round(y-r.top)+'px')
     card.style.setProperty('--drift-x',(((x-r.left)/r.width-.5)*15).toFixed(1)+'px')
     card.style.setProperty('--drift-y',(((y-r.top)/r.height-.5)*9).toFixed(1)+'px')
     card.classList.add('tracking')
   }
 }
 function react(e){
   if(calm()||!e.isPrimary)return
   const card=e.target.closest('.pathCard,.station,.bookCover,.academyArt,.hero,.launchCard,.chapterHero,.signature,.joinPick,.pcPoster,.phoneStage,.phoneCard,.mobHero,.startStage')
   last={x:e.clientX,y:e.clientY,card}
   if(!frame)frame=window.requestAnimationFrame(paint)
   clearTimeout(fade)
   if(e.pointerType!=='mouse')fade=setTimeout(clear,920)
 }
 document.addEventListener('pointermove',react,{passive:true})
 document.addEventListener('pointerdown',e=>{
   react(e)
   if(calm()||!e.isPrimary||e.button!==0||!e.target.closest('button,.academyArt,.chapterHero,.hero,.pcPoster,summary,.social,.navitem,.startStage,.mobHero'))return
   const glow=document.createElement('i')
   glow.setAttribute('aria-hidden','true');glow.className='touchLight'
   glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px'
   document.body.appendChild(glow);setTimeout(()=>glow.remove(),620)
 },{passive:true})
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget)clear()})
 window.addEventListener('blur',clear)
 document.addEventListener('visibilitychange',clear)
 media.addEventListener?.('change',clear)
}

