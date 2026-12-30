// A short hands-on tour. Only the six completed steps are saved.
const startSteps=[
 {
 id:'parts',title:'Meet your computer',label:'Computer basics',icon:'monitor',
 intro:'You’ll learn how a computer works, then help a coworker open a form that won’t load. Take your time. These controls only change the practice computer.',
 terms:[['Hardware','The physical pieces of a device. A phone screen and a laptop keyboard are both hardware.'],['Software','Instructions a device follows. Apps and operating systems are two kinds of software.'],['Operating system (OS)','Software that runs a device and connects apps to hardware. Examples include Windows, Linux, macOS, Android and iOS.']],
 phases:[
 ['device','Start by selecting the object you can physically touch.','Look for the computer with a keyboard.','The laptop is hardware. Its keyboard sends signals when you press a key.'],
 ['system','Which layer manages the keyboard for your apps?','The operating system sits between hardware and apps.','The operating system receives each key press and sends it to the app you’re using.'],
 ['app','Select the app to see how the word “Hello” appears.','Look for the note with a pencil.','A note app shows the letters. Hardware, the operating system and an app just worked together.']]
 },{
 id:'folders',title:'Find a file',label:'Files & folders',icon:'folder',
 intro:'A file holds something you want to keep, like a note or photo. A folder groups files together. Let’s find a note saved on this computer.',
 terms:[['Path','Directions to a file. In Documents / Guides / Welcome.txt, open Documents, then Guides, then Welcome.txt.'],['Extension','The ending of a file name. A .txt file usually contains plain text.'],['Local','Stored on this device. A local copy may still open when the network is down.']],
 phases:[
 ['docs','Open Documents in the practice window.','Look for a folder icon and the folder name.','Documents is a folder. It contains another folder called Guides.'],
 ['guides','Find the folder inside Documents called Guides.','Follow the next part of the path, Documents / Guides.','The row at the top shows where you are. This trail is called a path.'],
 ['welcome','Open Welcome.txt and read the note.','The .txt ending usually means a text file.','You followed a path all the way to a file. The note lives on this computer, so you can read it offline.']]
 },{
 id:'network',title:'Follow a connection',label:'Going online',icon:'pair',
 intro:'A network lets devices exchange information. This laptop can reach a shared calendar on another computer, called a server. Wi-Fi is its only connection.',
 terms:[['Wi-Fi','A wireless link to a nearby network. Being linked doesn’t guarantee that a site or server works.'],['Access point','The device that connects wireless devices to a network. The middle symbol in the picture represents one.'],['Server','A computer or program that responds to requests from other devices.'],['Offline','Disconnected. In this exercise, there’s no cable or mobile data to use instead of Wi-Fi.']],
 phases:[
 ['local','With Wi-Fi off, try opening your local note.','The note is on your laptop. Look for Welcome.txt.','The local note opened. It was already stored on the laptop.'],
 ['calendar','Try opening the shared calendar while offline.','The calendar lives on the server. Try it even though the link is broken.','The calendar can’t load. This app needs a fresh copy from the server.'],
 ['connect','Turn on Wi-Fi to rejoin the saved network.','Use the switch under the connection diagram.','You joined the saved network. The laptop can now try to reach the server.'],
 ['retry','Test the calendar again to see if the server answers.','Select Shared calendar again. The Wi-Fi symbol alone can’t tell you whether it works.','The server returned today’s events. Opening the calendar gives better evidence than just seeing a Wi-Fi symbol.']]
 },{
 id:'intake',title:'Take your first ticket',label:'Ask for clues',icon:'help',
 intro:'A ticket is a request for help. A coworker named Jo is stuck. Ask what they see, find out who else is affected and get permission before making a change.',
 terms:[['Symptom','What someone notices, such as a blank page. Finding the cause takes more investigation.'],['Scope','How many people, devices or tasks seem to be affected.'],['Impact','What the problem is preventing someone from doing and when they need it fixed.']],
 phases:[
 ['symptom','Start by asking Jo what happens.','Ask for the exact message without requesting any private information.','“Offline” is a clue. We still need to learn whether the problem affects the whole team.'],
 ['scope','Find out how far the issue spreads.','Ask whether another person can open the same form.','A coworker can open the form. A problem on Jo’s laptop is more likely, so start there.'],
 ['consent','Ask Jo before changing any settings.','Explain which connection you want to inspect and what you might change.','You agreed on a limited task. Stay within that permission and avoid anything that might erase data.']]
 },{
 id:'repair',title:'Restore the connection',label:'Make a small fix',icon:'settings',
 intro:'Jo gave you permission to check the laptop and reconnect it. A teammate can open the travel form. Let’s test it on Jo’s laptop, make one change and test again.',
 terms:[['Reproduce','Try the same action and see whether you get the same result.'],['Saved network','A network the laptop already knows. Here the laptop is set to join the office Wi-Fi automatically.'],['Verify','Repeat the original task after the change. A connected icon by itself is only part of the evidence.']],
 phases:[
 ['form','Try the travel form to see what Jo sees.','Select the form in the Team files window.','You reproduced the “Offline” message. Next, check which connection the laptop is using.'],
 ['settings','Open Settings to inspect the connection.','Look for the gear in the top row of the practice window.','The laptop has no wired connection. Check its wireless settings next.'],
 ['wifi','Inspect the Wi-Fi settings.','Choose the row labeled Wi-Fi. Leave the display settings alone.','Wi-Fi is off. Office is already saved, so one small change may be enough.'],
 ['toggle','Turn Wi-Fi on.','Use the switch beside Wi-Fi. The Office network will join automatically.','The laptop joined Office. Let’s check whether the form works now.'],
 ['files','Go back to Team files.','Choose the folder at the top of the practice computer.','The connection is back. The form hasn’t been tested yet.'],
 ['reopen','Open the same travel form again.','Select Travel form, just as you did before the change.','The form opened on Jo’s laptop. Before closing the ticket, check whether Jo can use it too.']]
 },{
 id:'close',title:'Close the loop',label:'Confirm & record',icon:'note',
 intro:'Turning on Wi-Fi reconnected Jo’s laptop and the travel form opened. Ask Jo to confirm, then leave a short record of what happened for the next person.',
 terms:[['Confirmation','The person who needed help checks that their original task works again.'],['Resolution note','A brief record of the symptom, the change and the verified result. Leave out private information.'],['Escalate','Ask another team to help if the issue remains or the next step is outside your permissions. Share the evidence you already collected.']],
 phases:[
 ['ask','Ask Jo to test the original task.','Ask Jo to open the form without sharing any sensitive details.','Jo can use the form. Now add a note that another technician can understand.'],
 ['observed','Record the symptom you actually observed.','Stick to what the laptop displayed. You have no evidence that the server failed.','A clear symptom helps the next person recognize this problem.'],
 ['changed','Record the exact change.','What did you turn on? No password was needed.','A specific note makes the fix repeatable.'],
 ['confirmed','Record the result Jo confirmed.','Choose evidence about the original task, beyond just the connection icon.','You documented the problem, the change and a successful test.'],
 ['close','Review your note, then close the practice ticket.','The ticket is ready. The final button closes this simulation only.','You helped Jo finish a task and left a useful record. That’s a complete support ticket.']]
 }]
const startParts=[
 ['device','Laptop','Hardware','The laptop is the physical device. Now look for the software that manages it.'],
 ['system','System','Operating system','The operating system is software. It manages the parts you can touch.'],
 ['app','Notes','Application','Notes is an app, a program for a specific job. The operating system handles the hardware for it.']]
const startMessages=[
 ['What happens when you open the form?','It says “Offline.” I need it for a trip this afternoon.'],
 ['Can a teammate open the same form?','Yes, it opens on Lee’s laptop. My local notes open too.'],
 ['May I check your connection and reconnect to Office if needed?','Yes, please check the laptop and reconnect it.'],
 ['Can you open the travel form now?','Yes. I can fill it in and save it again. Thank you!']]
const startNote=[
 ['Symptom','Travel form showed “Offline” on one laptop.'],
 ['Change','Enabled Wi-Fi. Laptop rejoined Office.'],
 ['Result','Jo confirmed the form opened and saved.']]
let startRuns={},startCursor='',startInteracting=false
function startResetAll(){startRuns={};startCursor=''}
function startNext(){return startSteps.find(s=>!db.start[s.id])?.id||'finish'}
function startRun(id){return startRuns[id]??={phase:db.start[id]?startSteps.find(s=>s.id===id).phases.length:0,hint:0,warning:'',earned:false}}
function startChange(step,key){
 const run=startRun(step.id),phase=run.phase,task=step.phases[phase]
 if(!task)return
 run.warning=''
 if(key==='hint'){run.hint=Math.min(2,run.hint+1);return}
 if(key==='hide'){run.hint=0;return}
 if(key==='up'&&step.id==='folders'&&phase){run.phase--;run.hint=0;return}
 const available=startOptions(step,phase).find(o=>o[0]===key)
 if(!available)return
 if(key!==task[0]){
  run.warning=available[2]||'That’s a useful option. Try the suggested action first so you can compare the results.'
  run.hint=Math.max(1,run.hint)
  return
 }
 run.phase++;run.hint=0
 if(run.phase===step.phases.length&&!db.start[step.id]){
  run.earned=true
  db.start[step.id]=true
  award(15,'labs')
 }
}
function startOptions(step,n){
 switch(step.id){
 case 'parts':return startParts.map(([key,label,sub,feedback])=>[key,label,feedback])
 case 'folders':return [
  [['docs','Documents'],['pictures','Pictures','Pictures holds photos. We’re following the path to a text note in Documents.']],
  [['draft','Draft.txt','Draft.txt opens a different file. The note we need is inside a folder.'],['guides','Guides']],
  [['welcome','Welcome.txt'],['map','Map.png','Map.png is a picture of the office. Look for a file ending in .txt.']]
 ][n]||[]
 case 'network':return [
  ['local','Welcome.txt','That note is stored here. The shared calendar needs the server.'],
  [n>2?'retry':'calendar','Shared calendar',n===0?'The calendar needs a connection. First, check what’s available here on the laptop.':'The calendar still can’t reach the server. Reconnect first.'],
  ['connect','Wi-Fi','Keep the connection as it is for this test so we can compare what opens.']]
 case 'intake':return [
  [['restart','Restart your laptop first.','A restart might interrupt Jo’s work. Learn what Jo sees before changing anything.'],['symptom',startMessages[0][0]]],
  [['scope',startMessages[1][0]],['guess','The server must be down.','It could be a connection issue on this one laptop. Compare with a teammate before you draw a conclusion.']],
  [['secret','Can you send me your password?','Never ask for someone’s password. Ask permission to look at the connection instead.'],['consent',startMessages[2][0]]]
 ][n]||[]
 case 'repair':return [
  ['files','Team files',n===3?'The laptop is still offline. Make the agreed change before going back to the form.':'You’ll come back to the file after checking the connection.'],
  ['settings','Settings',n===0?'Check the original symptom first. Then you can compare the result after your change.':'You checked the settings already. Test the original task next.'],
  ...([0,1,5].includes(n)?[[n===5?'reopen':'form','Travel form','Still offline. Let’s find out why in Settings.']]:n===2?
   [['wifi','Wi-Fi'],['display','Display','Display controls screen brightness and size. Check the wireless connection instead.']]:
   [['toggle','Wi-Fi','Office is already connected. Go back and try opening the form.']])]
 case 'close':return [
  [['ask',startMessages[3][0]],['done','It works for me. I’ll close this.','A successful test on your side is promising. Check with Jo before closing.']],
  [['outage','The server went down.','A teammate could open the form. We saw an offline message on one machine.'],['observed',startNote[0][1]]],
  [['changed',startNote[1][1]],['vague','Fixed the network.','A future technician needs to know exactly what changed and where.']],
  [['icon','The Wi-Fi icon turned on.','The icon alone can’t tell us if Jo could finish the task.'],['confirmed',startNote[2][1]]],
  [['close','Close practice ticket']]
 ][n]||[]
 }
}

// Diagrams for the device layers and the local network.
function startDrawing(key){
 const art={
 device:`<rect x="14" y="9" width="76" height="52" rx="6" fill="#a7bddf"/><rect x="18" y="13" width="68" height="44" rx="3" fill="#1e2642"/><path fill="#62d4dc" d="M21 16h62v38H21z"/><path fill="#558dc7" d="M21 42l16-15 22 22 12-13 12 11v7H21z"/><path fill="#334f95" d="M21 48l12-10 9 7 10-9 14 12 7-6 10 6v6H21z"/><circle cx="67" cy="26" r="6" fill="#ffebac"/><path fill="#819bc9" d="M14 61h76l10 9H4z"/><path fill="#424f77" d="M20 62h64l4 4H16z"/><path fill="#e2efff" d="M4 70h96v3H4z"/><path fill="#94a1c0" d="M42 69h20v3H42z"/>`,
 system:`<rect x="22" y="11" width="66" height="49" rx="6" fill="#7069be"/><rect x="22" y="11" width="66" height="12" rx="5" fill="#c1baff"/><rect x="12" y="22" width="64" height="48" rx="6" fill="#9498f6"/><path fill="#dee2ff" d="M12 34h64v30q0 6-6 6H18q-6 0-6-6z"/><g fill="#474d82"><circle cx="20" cy="28" r="2"/><circle cx="27" cy="28" r="2"/><circle cx="34" cy="28" r="2"/></g><path stroke="#7668d3" stroke-width="4" stroke-linecap="round" d="M21 43h27M21 52h14M21 61h22"/><g transform="translate(52 34) scale(1.8)" fill="#6452b2" stroke="#ccc6ff" stroke-linejoin="round" stroke-width="1.1"><path fill-rule="evenodd" d="${icons.settings}"/></g>`,
 app:`<rect x="18" y="15" width="55" height="57" rx="5" fill="#ce7251"/><rect x="21" y="10" width="55" height="57" rx="5" fill="#ffedc6"/><path d="M21 27V15q0-5 5-5h45q5 0 5 5v12z" fill="#ffb755"/><path fill="none" stroke="#8b627a" stroke-width="5" stroke-linecap="round" d="M32 7v9M43 7v9M54 7v9M65 7v9"/><path stroke="#cc8b63" stroke-width="3" stroke-linecap="round" d="M30 35h33M30 44h27M30 53h20"/><g transform="rotate(35 75 42)"><path d="M68 18h14v40L75 70l-7-12z" fill="#ff924e"/><path d="M68 19h14v9H68z" fill="#ffced4"/><path d="M68 58h14l-7 12z" fill="#ffdcad"/><path d="M71 64h8l-4 6z" fill="#502d44"/><path d="M77 28h5v30h-5z" fill="#d15b41"/></g>`,
 access:`<path stroke="#a5baff" stroke-width="5" stroke-linecap="round" d="M22 34v22M82 34v22"/><rect x="12" y="47" width="80" height="21" rx="7" fill="#938ce3"/><rect x="12" y="47" width="80" height="14" rx="6" fill="#e0dfff"/><path d="M22 54h24" stroke="#7c82c6" stroke-width="3" stroke-linecap="round"/><circle cx="80" cy="54" r="3" fill="#058c79"/><path d="M27 18q25-20 50 0M35 27q17-14 34 0M43 36q9-8 18 0" stroke="#89f5da" stroke-width="5" fill="none" stroke-linecap="round"/>`,
 server:`<rect x="18" y="10" width="68" height="62" rx="6" fill="#6288b5"/>${[9,30,51].map(y=>`<rect x="18" y="${y}" width="68" height="17" rx="4" fill="#badaf4"/><circle cx="30" cy="${y+9}" r="3" fill="#09827b"/><path stroke="#527da5" stroke-width="4" stroke-linecap="round" d="M55 ${y+9}h19"/>`).join('')}`
 }
 return `<svg class="startDrawing" aria-hidden="true" viewBox="0 0 104 80">${art[key]}</svg>`
}
function startModel(step,run){
 const n=run.phase,task=step.phases[n],rows=startOptions(step,n)
 const press=(key,label,style='startOption',extra='')=>`<button type="button" class="${style}${run.hint===2&&key===task?.[0]?' startTarget':''}" data-act="start-do ${step.id} ${key}" ${extra}>${label}</button>`
 const choiceRows=()=>`<div class="startReplies">${rows.map(([key,label])=>press(key,I(n===4?'check':'arrow',17)+esc(label),step.id==='close'&&n===4?'primary':'startOption')).join('')}</div>`
 const sheet=text=>`<div class="startSheet">${I('note',24)}<div>${text}</div></div>`
 const wifi=on=>press(step.id==='network'?'connect':'toggle','<span>Wi-Fi</span><b>'+ (on?'On':'Off')+'</b><i></i>','startPower','role="switch" aria-checked="'+on+'"'+(on?' disabled':''))
 const file=(key,txt,type='note')=>press(key,I(type,24)+esc(txt),'startFile')
 let title='',content=''
 if(step.id==='parts'){
  title='Practice computer'
  content=`<div class="startParts">${startParts.map(([key,label,sub],i)=>press(key,`${startDrawing(key)}<b>${label}</b><span>${sub}</span>${i<n?'<em>'+I('check',16)+'</em>':''}`,'startPart',i<n?'disabled':'')).join('')}</div>${n===3?sheet('<b>Notes</b> &nbsp; <span class="startHello">Hello!</span>'):''}`
 }else if(step.id==='folders'){
  title='Files'
  content=`<div class="startPath">${press('up',I('up',16),'soft','aria-label="Up one folder" '+(n&&task?'':'disabled'))}${['Home','Documents','Guides'].slice(0,n+1).join(I('right',14))}</div>${task?'<div class="startFiles">'+rows.map(([key,label])=>file(key,label,label.includes('.')?'note':'folder')).join('')+'</div>':sheet('<b>Welcome.txt</b><p>This note is saved on your laptop. The team calendar lives on another computer. Next, we’ll try to open both.</p>')}`
 }else if(step.id==='network'){
  title='Network experiment'
  content=`<div class="startDiagram ${n>=3?'linked':''}">${[['device','Laptop'],['access','Wi-Fi'],['server','Server']].map(([key,name],i)=>`${i?'<span aria-hidden="true"></span>':''}<div>${startDrawing(key)}${name}</div>`).join('')}</div>
   <div class="startNetwork">${wifi(n>=3)}<span>${n>=3?'Connected to Office':'Offline'}</span></div>
   <div class="startFiles">${rows.slice(0,2).map(([key,label],i)=>task?file(key,label,i?'calendar':'note'):'').join('')}</div>
   ${n?sheet(['','<b>Welcome.txt</b> · Welcome to the team!','<b>Shared calendar</b> · Offline. Can’t load events.','<b>Shared calendar</b> · Ready to try again.','<b>Today</b> · Team lunch at noon.'][n]):''}`
 }else if(step.id==='intake'||step.id==='close'&&n===0){
  const asking=step.id==='intake'
  title='Support inbox · Ticket 014'
  const messages=startMessages.slice(0,n)
  const pair=([you,jo])=>`<div class="startChat"><b>You</b>${esc(you)}</div><div class="startChat fromJo"><b>Jo</b>${esc(jo)}</div>`
  content=`<div class="startChat fromJo"><b>Jo</b>${asking?'I can’t open the travel form on my laptop. Can you help?':'Thanks for reconnecting the laptop.'}</div>${messages.map(pair).join('')}${task?'<strong>Choose a reply</strong>'+choiceRows():''}`
 }else if(step.id==='repair'){
  title='Jo’s practice laptop'
  const files=n<2||n>4
  content=`<div class="startTools">${['Team files','Settings'].map((label,i)=>press(i?'settings':'files',I(i?'settings':'folder',18)+label,'startTab',!!i===!files?'aria-current="true" disabled':!task?'disabled':'')).join('')}</div><div class="startApp">
  ${files?(task?file(n===5?'reopen':'form','Travel form')+(n===1?'<p>Offline. Your laptop has no connection.</p>':''):sheet('<b>Travel form</b><p>Form loaded. Ready to fill in.</p>')):n===2?`<small>No wired connection</small>${press('wifi','Wi-Fi'+I('right',16))}${press('display','Display'+I('right',16))}`:
   `${wifi(n===4)}<p>Office · ${n===4?'Connected':'Saved network · Auto-join enabled'}</p>`}</div>`
 }else{
  title=task?'Resolution note · Ticket 014':'Closed · Ticket 014'
  content=`<div class="startChat fromJo"><b>Jo</b>${esc(startMessages[3][1])}</div>
  <div class="startRecord">${startNote.slice(0,n).map(([label,value],i)=>`<div><b>${label}</b>${i===n-1?'Choose a line below':esc(value)}</div>`).join('')}</div>${choiceRows()}`
 }
 return `<div class="startStage ${step.id==='parts'?'startScenic':''}"><div class="startBar">${I(step.icon,17)}${title}<i aria-hidden="true"></i></div><div class="startWorkspace">${content}</div></div>`
}

function startRouteList(index){
 const n=startSteps.filter(s=>db.start[s.id]).length
 return `<div class="panel startIndex"><div class="between"><h2>Your first ticket</h2><strong>${n} / ${startSteps.length}</strong></div>${bar(n,startSteps.length,'var(--good)')}
 <div class="startStops">${startSteps.map((s,i)=>`<button data-act="go start/${s.id}" ${index===i?'aria-current="step"':''}><span>${i+1}</span>${s.label}${db.start[s.id]?I('ok',17)+'<span class="srOnly"> done</span>':''}</button>`).join('')}</div>
 <small>${n===startSteps.length?goBtn('start/finish',I('award',18)+'See your recap','textbtn accent'):'Each completed step earns 15 experience points (XP) once. Replay as often as you like.'}</small></div>`
}
function startFinish(){
 const opener=[['learn/'+byTrack.get('support').list[0].id,'book','Study a support lesson','Read the example first. Open a quest to try it yourself.'],['chapter/network/tour','pair','Explore a network','Follow a guided tour of the practice screen.'],['mobile','grid','Get to know phones','Start with Android or iOS. Try a simulated ticket when you’re ready.']]
 return `<div class="startGrid startCourse"><section><div class="panel startWrap">${glimmers(7)}${companion()}<div class="eyebrow">Start here · All six steps complete</div><h1>You helped Jo get back to work.</h1><p>You followed a file path, compared local and shared files and got a laptop back online. You checked the result with Jo and left a useful note.</p></div>
 <h2>Where to next?</h2><p>Pick one. You can always return to Start here from the menu.</p>
 ${opener.map(([to,ic,txt,sub])=>goBtn(to,I(ic,22)+'<span class="grow"><strong>'+txt+'</strong><small>'+sub+'</small></span>'+I('right',17),'qrow')).join('')}
 <p>When you try a quest, use the robot’s Help button to ask for a hint. Go to Settings for larger text, less motion or a backup of your progress.</p></section>
 <aside>${startRouteList(-1)}</aside></div>`
}
function startView(id=''){
 const requested=startSteps.some(s=>s.id===id)||id==='finish'
 if(requested)startCursor=id
 else if(!startInteracting||!startCursor)startCursor=startNext()
 if(startCursor==='finish'){
  if(startNext()==='finish')return startFinish()
  startCursor=startNext()
 }
 const i=startSteps.findIndex(s=>s.id===startCursor),s=startSteps[i],r=startRun(s.id),n=r.phase
 const task=s.phases[n],prev=s.phases[n-1]
 const next=startSteps[i+1]?.id||startNext()
 const helpText=r.hint===2?'Follow the highlighted button.':r.hint?task?.[2]:''
 const feedback=r.warning||prev?.[3]||''
 return `<div class="startCourse">
 <div class="startGrid"><section>
 <div class="between"><div class="eyebrow">${I('compass',17)}Start here · Step ${i+1} of 6</div>${n||r.hint?btn('start-replay '+s.id,I('review',16)+(task?'Restart step':'Replay'),'textbtn'):''}</div>
 <h1>${s.title}</h1><p class="startIntro">${s.intro}</p>
 <div class="startPrompt ${task?'':'startWon'}" id="startPrompt" tabindex="-1" role="group" aria-label="${esc([feedback,task?.[1],helpText].filter(Boolean).join(' '))}">
 ${companion()}<div class="grow">${task?`${feedback?'<p class="'+(r.warning?'startWarning':'')+'">'+esc(feedback)+'</p>':''}<strong>${esc(task[1])}</strong>${helpText?'<p class="startHint">'+esc(helpText)+'</p>':''}`:`<strong>${I('ok',18)} Step complete${r.earned?' · +15 XP':''}</strong><p>${esc(feedback)}</p>${goBtn('start/'+next,(next==='finish'?'See your recap':i===startSteps.length-1?'Continue learning':'Next step')+I('arrow',17),'primary')}`}</div>
 ${task?btn('start-do '+s.id+' '+(r.hint===2?'hide':'hint'),I('lamp',17)+['Hint','Show me','Hide'][r.hint],'startHintBtn'):''}
 </div>
 ${startModel(s,r)}
 <div class="startFoot">${I('monitor',17)}<small>${task?'This is a simulation. If you’re unsure, use Hint and then Show me.':'You can replay the step or choose another one from the list.'}</small></div>
 </section>
 <aside>${startRouteList(i)}
 <details class="panel startGlossary" open><summary>Words in this step</summary><dl>${s.terms.map(([word,meaning])=>`<dt>${word}</dt><dd>${meaning}</dd>`).join('')}</dl></details>
 <details class="panel startGlossary"><summary>How do I use TechQuest?</summary><p>Start with a lesson in Learning paths. Each quest is a small task that lets you use what you’ve learned. Use Help if you get stuck. Your completed steps stay in this browser when local storage is available.</p>${goBtn('settings','Text, motion & backups'+I('right',15),'textbtn accent')}</details></aside>
 </div></div>`
}
function startAction(op,a,b){
 const step=startSteps.find(s=>s.id===a)
 if(!step||a!==startCursor)return
 if(op==='start-replay')startRuns[a]={phase:0,hint:0,warning:'',earned:false}
 else if(op==='start-do')startChange(step,b)
 else return
 const open=$$('.startGlossary').map(el=>el.open)
 startInteracting=true
 try{render(true)}finally{startInteracting=false}
 $$('.startGlossary').forEach((el,i)=>{el.open=open[i]})
 const focus=startRun(a).hint===2?$('.startTarget'):$('#startPrompt')
 focus?.focus({preventScroll:true})
 focus?.scrollIntoView?.({block:'nearest'})
}
