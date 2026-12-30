// A learner can choose the introductory or mobile route independently of the 12-path plan.
function homeFocus(){
 const count=Object.keys(db.start).length
 if(db.entry==='start'&&count<startSteps.length)return {
   lead:'We’ll take this one step at a time. You can ask for a hint at any point.',
   topic:'Start here',icon:'compass',title:startSteps.find(s=>!db.start[s.id]).title,
   state:count+' of '+startSteps.length+' steps complete',to:'start',cta:count?'Continue':'Begin together',alt:'paths',more:'All topics'
 }
 if(db.entry==='mobile'){
   const ordered=mobileLessons.filter(l=>l.stage>=db.levelStart).concat(mobileLessons)
   const next=ordered.find(l=>!db.mobile[l.id])
   const ticket=phoneCases.find(t=>!db.phones[t.id])
   if(next||ticket)return {
     lead:'Read a short example, then try the controls on a simulated device.',
     topic:next?'Mobile academy':'Mobile tickets',icon:'phone',title:(next||ticket).title,
     state:next?Object.keys(db.mobile).length+' of 36 lessons complete':Object.keys(db.phones).length+' of 12 tickets solved',
     to:next?'mobile/'+next.id:'phones/'+ticket.id,cta:next?'Study first':'Open ticket',alt:'mobile',more:'All mobile topics'
   }
 }
 return null
}
function focusHero(f){
 return `<section class="hero focusHero ${f.icon==='phone'?'phoneArt':''}">${glimmers(12)}
 <div class="heroCopy"><div class="eyebrow">${I(f.icon,17)} ${f.topic}</div>
 <h2 class="${f.title.length>34?'long':''}">${esc(f.title)}</h2>
 <div class="flex meta">${I('flag',17)} ${esc(f.state)}</div>
 <div class="actions">${goBtn(f.to,f.cta+I('arrow',18),'primary')}${goBtn(f.alt,f.more,'soft')}</div></div></section>`
}
function smallMobileLink(tickets=false){
 return goBtn(tickets?'phones':'mobile',glyph('phone',3)+'<div class="grow"><strong>'+(tickets?'Mobile support tickets':'Mobile academy')+'</strong><small>'+(tickets?'Try 12 simulated phone and management cases':'Learn Android, iOS and device management')+'</small></div>'+I('right',16),'launchCard portal')
}
function beginnerLinks(){
 return '<div class="extraRoutes">'+goBtn('start',glyph('pc',2)+'<div class="grow"><strong>Start here</strong><small>New to IT? Try six guided steps.</small></div>'+I('right',16),'launchCard portal')+smallMobileLink()+'</div>'
}
// Keep output independent of any free text in the profile or files on the virtual disk.
function studySnapshot(){
 const lines=['# My TechQuest learning summary','',day()+' · '+total()+' XP · '+weeksDone()+' of 104 study weeks signed off.',
 '','These are practice records. Ask me to demonstrate a skill before assuming I can use it independently.',
 '','## Core learning paths']
 for(const t of tracks){
   const solved=t.list.filter(q=>db.done[q.id]),read=t.list.filter(q=>db.read[q.id])
   lines.push('','### '+t.title,read.length+' lessons marked as read · '+solved.length+' of '+t.list.length+' quests solved · '+guideCount(t.id)+' of 3 guide sections complete.')
   for(const q of solved)lines.push('- '+q.title+' ('+stages[q.stage]+', '+(db.usedHelp.includes(q.id)?'solution viewed':'practice')+')')
   const n=nextIn(t)
   if(n)lines.push('Next available quest · '+n.title)
 }
 const section=(name,items,check)=>{
   lines.push('','## '+name)
   const done=items.filter(check)
   lines.push(done.length+' of '+items.length+' completed.',...done.map(t=>'- '+t.title))
 }
 section('Guided steps',startSteps,s=>db.start[s.id])
 section('Mobile lessons',mobileLessons,s=>db.mobile[s.id])
 section('Mobile tickets',phoneCases,s=>db.phones[s.id])
 section('Desktop tickets',virtualTickets,s=>db.vms[s.id]?.done)
 section('Portfolio projects (self-assessed)',projects,s=>db.portfolio[s.id]?.completed)
 lines.push('','## Next session')
 const f=homeFocus()
 if(f)lines.push('- Continue '+f.topic+' · '+f.title)
 if(doneCount()<quests.length)lines.push('- Core path · '+nextQuest().title)
 const cards=due()
 if(cards.length)lines.push('- Review first · '+cards.slice(0,5).map(q=>q.title).join(', '))
 lines.push('Give me one short example, then a new situation. Let me try it before giving a hint. Ask me to explain how to check the result.')
 return lines.join('\n')+'\n'
}
const plainTerms=[
 ['Ticket','A record of someone’s request. Write down what happened, who needs help and what you have tried.'],
 ['App','A program for a particular job, such as sending mail or opening a map.'],
 ['Device','A physical computer, tablet or phone. The ones you see here are simulations.'],
 ['Operating system (OS)','The software that runs the device. It connects apps to the screen, files and other hardware.'],
 ['Account','The identity you use to sign in. One person might use separate work and personal accounts.'],
 ['Permission','What an account or app is allowed to do. Reading a file and changing it are two different permissions.'],
 ['Admin','An administrator has extra permissions. Check who owns the system and which actions are approved before using them.'],
 ['File and folder','A file stores something like a photo or note. A folder groups files and other folders.'],
 ['Path','An address for a file or folder on a device. In /docs/readme.txt, the file readme.txt is inside docs.'],
 ['Backup','A separate copy you can restore if the original goes missing. Try restoring to a safe location before relying on it.'],
 ['Storage and memory','Storage keeps files after shutdown. Memory (RAM) holds the work programs use while running.'],
 ['Server and client','A client asks for something and a server responds. Your browser requests a page from a web server.'],
 ['Wi-Fi and internet','Wi-Fi connects a device to a nearby network. That network may still have no working route to the internet.'],
 ['IP address','A network address used to send data to an interface, like 192.0.2.7. A device may have several.'],
 ['DNS','The Domain Name System can look up addresses for names like example.com. Being able to look up a name does not prove a site works.'],
 ['Port','A number that helps a network connection reach a service. For example, HTTPS usually uses port 443.'],
 ['VPN','A virtual private network can carry traffic through a protected connection to another network. A connected VPN can still have a missing route.'],
 ['Terminal and shell','The terminal is the window where you type. The shell reads your commands. Try pwd in a Unix-like shell to see your current folder.'],
 ['Command','A typed instruction. In the practice shell, ls lists the contents of a folder and ls -a includes hidden entries.'],
 ['Log','A record of events. Compare the time a problem started with the time of the first relevant message.'],
 ['Setting and configuration','A setting chooses how something behaves. A configuration is a group of settings, sometimes saved in a file.'],
 ['Cache','A local copy used to speed up a task. If a preview looks old, check whether the cached copy is out of date.'],
 ['Sync','A way to bring two copies up to date. An offline change can take time to appear on other devices.'],
 ['MDM','Mobile device management helps an organization apply work settings and apps. The controls available depend on enrollment and ownership.'],
 ['Enrollment','Connecting a device or work area to management. Check whether it belongs to a person or an organization first.'],
 ['Policy','A rule, such as requiring a passcode for work access. Check which devices the rule applies to.'],
 ['Profile','A group of settings or a separate work area. On Android, a work profile separates managed apps from personal ones.'],
 ['Verification','A repeatable check that the original problem is gone. If mail failed to send, send a test and check it arrived.'],
 ['Rollback','Return to a previous known state after a change fails. Record the old values before you change anything.'],
 ['Escalation','Ask the right person or team for help. Share the impact, evidence and checks already completed.']
]
let wordBank
function wordResults(input){
 if(!wordBank){
   const unique=new Map()
   for(const [name,text] of plainTerms.concat(quests.map(q=>lessonCards[q.id].slice(3,5)))){
     const key=name.toLowerCase()
     if(!unique.has(key))unique.set(key,{name,text,key})
   }
   wordBank=[...unique.values()]
 }
 const q=input.toLowerCase().trim()
 const terms=wordBank.filter(v=>v.key.includes(q)||v.text.toLowerCase().includes(q))
 if(q)terms.sort((a,b)=>Number(b.key.startsWith(q))-Number(a.key.startsWith(q))||Number(b.key.includes(q))-Number(a.key.includes(q)))
 return '<small>'+terms.length+' explanations · '+(q?'Closest matches first':'Start with the basics')+'</small>'+terms.slice(0,30).map(t=>'<article><h3>'+esc(t.name)+'</h3><p>'+md(t.text)+'</p></article>').join('')+(terms.length>30?'<p>Type a few letters to narrow the list.</p>':terms.length?'':'<p>Try a shorter word, like “mail” or “app”.</p>')
}
function explainWords(){
 pop('In plain language','<p>Look up a term, then close this window to keep working.</p><input type="search" aria-label="Look up a term" id="wordQuery" maxlength="90" placeholder="Try Wi-Fi, DNS or MDM"><div id="wordMatches">'+wordResults('')+'</div>')
 $('#wordQuery').focus()
}
