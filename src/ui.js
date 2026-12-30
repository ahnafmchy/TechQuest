// Small inline icon set. UI components render from the local profile.
const icons={
 phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2Z M10 5h4M11 19h2',
 folder:'M3 5h7l2 3h9v12H3z',
 home:'M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16M15 5v16',
 terminal:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2z M6 9l3 3-3 3m6 0h5',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
 layers:'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
 review:'M3 10a9 9 0 1 1 1 7 M3 4v6h6 M12 7v5l3 2',
 chart:'M4 20V10m8 10V4m8 16v-7',
 award:'M12 16a7 7 0 1 1 .01 0M8 15l-1 7 5-3 5 3-1-7',
 trophy:'M6 3h12v5q0 7-6 7T6 8z M6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v5M7 21h10',
 settings:'M9 3l.5-1h5l.7 2.7 2.2 1.2 2.7-.6 2.1 4.2-2 1.9v2l2 1.8-2.4 3.9-2.7-.6-2 1.2-.7 2.3H9.6L9 19.7l-2.2-1.3-2.6.6L2 15l2-1.8v-2.4L2 9l2.3-4 2.6.7L9 4.6z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5 5',
 flag:'M5 22V4q3-2 7 0t8 0v10q-4 2-8 0t-7 0',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
 bolt:'M14 2L4 14h7l-1 8 10-12h-7z',
 flame:'M12 2c.5 5-4 6-4 10-1-1-1.5-2-2-4-6 10 1 14 6 14 9 0 11-11 0-20Z',
 right:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',up:'M5 15l7-7 7 7',arrow:'M3 12h18m-7-7 7 7-7 7',back:'M21 12H3m7-7-7 7 7 7',
 target:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 11v2',
 monitor:'M4 3h16q2 0 2 2v11H2V5q0-2 2-2 M12 16v5M8 21h8',
 check:'M4 12l5 5L20 6',circle:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
 ok:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 12l3 3 5-6',
 menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M19 5 5 19',star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 save:'M5 4q0-1 2-1h10q2 0 2 1v17l-7-5-7 5z',
 code:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',braces:'M9 3q-3 0-3 3v3q0 3-3 3 3 0 3 3v3q0 3 3 3M15 3q3 0 3 3v3q0 3 3 3-3 0-3 3v3q0 3-3 3',
 list:'M8 5h13M8 12h13M8 19h13 M3 5h.5M3 12h.5M3 19h.5',pair:'M2 7h18m-5-5 5 5-5 5M22 17H4m5 5-5-5 5-5',
 lamp:'M9 18c0-5-4-4-4-9a7 7 0 1 1 14 0c0 5-4 4-4 9zM10 21h4',note:'M4 3h16v13l-5 5H4z M15 21v-5h5M8 8h8M8 12h4',
 download:'M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6',open:'M14 3h7v7M21 3 10 14M18 14v7H3V6h7',
 play:'M6 4l13 8-13 8z',activity:'M2 12h5l3-8 4 16 3-8h5',calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18',
 compass:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M16 8l-2 6-6 2 2-6z',pin:'M8 3h8M9 3v6l-4 5h14l-4-5V3M12 14v8',
 sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',
 sword:'M4 20l7-7m-6-2 8 8m-5-5 10-11h3v4L11 17M3 19l2 2',
 help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3M12 17h.1'
}
function I(id,size=19,fill=false){return '<svg class="ic i-'+id+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" aria-hidden="true" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[id]+'"/></svg>'}
const xpIcon=()=>I('bolt',17,true)
const logo='<svg width="36" height="36" viewBox="0 0 32 32" aria-hidden="true"><path fill="#ff934e" d="M4 2h24v3h3v19h-3v3H18v3h-4v-3H4v-3H1V5h3z"/><path fill="#f76239" d="M1 20h30v4h-3v3H18v3h-4v-3H4v-3H1z"/><path fill="#17141b" d="M5 6h22v16H5z"/><path stroke="#ffc16a" fill="none" stroke-width="2.7" d="m9 10 4 4-4 4m6-1h7"/></svg>'
const chest=`<svg width="47" height="45" aria-hidden="true" viewBox="0 0 32 30" shape-rendering="crispEdges"><path fill="#ffc75b" d="M3 10h2V8h21v2h2v15H3zM8 0h1v2h2v1H9v2H8V3H6V2h2zm17 2h1v2h2v1h-2v2h-1V5h-2V4h2z"/><path fill="#b25c33" d="M4 11h23v13H4z"/><path fill="#6c3232" d="M4 18h23v5H4z"/><path fill="#ff9f37" d="M6 9h2v15H6zm17 0h2v15h-2zM3 15h25v2H3z"/><path fill="#ffe387" d="M6 9h2v6H6zm17 0h2v6h-2zM4 15h23v1H4zM13 14h5v5h-5z"/><path fill="#281b32" d="M15 16h1v2h-1z"/></svg>`
const btn=(action,label,cls='soft',tip='')=>`<button type="button" class="${cls}" data-act="${esc(action)}" ${tip?'title="'+esc(tip)+'" aria-label="'+esc(tip)+'"':''}>${label}</button>`
const goBtn=(to,label,cls='soft',tip='')=>btn('go '+to,label,cls,tip)
const bar=(n,d,color='var(--accent)')=>`<div class="bar" aria-hidden="true"><b style="background:${color};width:${Math.min(100,100*n/d)}%"></b></div>`
const back=(to,text)=>goBtn(to,I('back',16)+text,'textbtn muted')
const heading=(s,sub='')=>`<div class="heading"><h1>${s}</h1>${sub?'<p>'+sub+'</p>':''}</div>`
const section=(s,link='')=>`<div class="section"><h2>${s}</h2>${link}</div>`
const blank=(s,sub,link='')=>`<div class="panel empty">${I('compass',33)}<h2>${s}</h2><p>${sub}</p>${link}</div>`
function tile(t){return `<span class="tile"><span class="atlas atlas${t.pos<6?1:2}" style="left:-${100*(t.pos%2)}%;top:-${100*(Math.floor(t.pos/2)%3)}%"></span></span>`}
function nav(){
  let current=({phones:'mobile',shift:'labs',studio:'labs',console:'labs',vm:'desktops',learn:'paths',chapter:'books',path:'paths',quest:'paths',article:'guide',project:'projects',lab:'labs',cards:'review'})[route]||route
  const tabs=[['home','home','Home'],['start','compass','Start here'],['paths','map','Learning paths'],['mobile','phone','Mobile academy'],['books','book','Field guides'],['plan','calendar','Study plan'],['desktops','monitor','Virtual desktops'],['labs','terminal','Practice labs'],['projects','grid','Projects'],['review','layers','Review'],['guide','save','Study library'],['progress','trophy','Progress']]
  let st=todayStats()
  return `<aside id="sidebar"><div class="sideHead">${goBtn('home',logo+'TechQuest','brand')}${btn('hideMenu',I('close'),'iconbtn mobile','Close menu')}</div>
  <nav aria-label="Main">${tabs.map(([to,icon,label])=>`${to==='desktops'?'<small class="navLabel">Practice</small>':to==='review'?'<small class="navLabel">My learning</small>':''}<a href="#${to}" class="navitem ${current===to?'active':''}" ${current===to?'aria-current="page"':''}>${I(icon,21)}${label}${to==='review'&&due().length?'<span class="count">'+due().length+'</span>':''}</a>`).join('')}</nav>
  <div class="sideBottom">
   <button class="goal" aria-label="Daily goal · ${st.xp} of ${db.goal} XP" data-act="go progress"><div class="flex">${chest}<div><strong>Daily goal</strong><small>${st.xp} / ${db.goal} XP</small></div></div>${bar(st.xp,db.goal)}</button>
   <div class="sideLinks">${btn('go settings',I('settings',18)+'Settings','textbtn '+(route==='settings'?'accent':''))}${btn('credits','Credits','textbtn')}</div>
  </div></aside><button class="scrim" data-act="hideMenu" aria-label="Close navigation"></button>`
}
function topbar(){
  const p=profile()
  return `<header>${btn('menu',I('menu',23),'mobile iconbtn','Open navigation')}
  ${btn('search',I('search',18)+'<span>Search quests, topics...</span><kbd>'+(navigator.platform?.includes('Mac')?'⌘':'Ctrl')+' K</kbd>','searchbtn','Search TechQuest')}
  <div class="spacer"></div>${btn('compass',companion()+'<span>Help</span>','assist','Help and tips')}${goBtn('progress',I('flame',21,true)+p.streak+'<span>day'+(p.streak===1?'':'s')+'</span>','stat fire','Current streak in days')}
  ${goBtn('progress',xpIcon()+total().toLocaleString()+' XP','stat gold','Total experience')}
  <div class="vr"></div>
  ${goBtn('settings',avatar()+'<span><strong>'+esc(db.name)+'</strong><small>Level '+p.level+'</small></span>'+I('down',15),'user','Profile and settings')}</header>`
}
function pathCard(t,full=false){
  const n=count(t),l=t.list.length
  return goBtn('path/'+t.id,`${tile(t)}<div class="cardinner"><div class="between"><h3>${esc(t.title)}</h3>${I('right',17)}</div>
  ${full?'<p>'+esc(t.desc)+'</p>':''}<div class="between sub"><span>${n} / ${l} quests</span><span>${Math.round(n/l*100)}%</span></div>${bar(n,l,t.color)}</div>`,'pathCard')
}
function weekly(){
  const days=Array.from({length:7},(_,i)=>day(i-6))
  return `<div class="panel weekly"><div class="between"><h3>Weekly activity</h3>${I('calendar',18)}</div><div class="week">
  ${days.map((date,i)=>{const xp=db.days[date]?.xp||0;return `<div class="${i===6?'today':''}" title="${date} · ${xp} XP"><span class="ring" style="--pct:${Math.min(100,xp/db.goal*100)}%">${xp>=db.goal?I('check',15):''}</span><small>${new Date(date+'T12:00:00').toLocaleDateString('en-US',{weekday:'short'})}</small></div>`}).join('')}
  </div><small>${days.reduce((n,d)=>n+(db.days[d]?.xp||0),0)} XP earned in the last 7 days</small></div>`
}
function home(){
  const q=nextQuest(),st=todayStats()
  const featured=[...new Set([...db.featured,q.t.id,...sequence])].slice(0,3)
  const daily=[['sword','Complete a quest',st.quests>=1,'learn/'+q.id],['terminal','Solve a practice lab',st.labs>=1,'labs'],['layers','Review a flashcard',st.cards>=1,'review']]
  const focus=homeFocus()
  return `<div class="between welcomeLine"><div><h1>${returningLearner?'Welcome back':'Welcome'}, ${esc(db.name)}!</h1><p>${focus?esc(focus.lead):db.drafts[q.id]?'Your quest is saved. Pick up where you left off.':!doneCount()?'Start with a short lesson, then try the quest when you’re ready.':'Here’s your next step in '+esc(q.t.title)+'.'}</p></div>${goBtn('progress',I('trophy',18)+'Level '+profile().level,'soft')}</div>
  ${focus?focusHero(focus):`<section class="hero">${glimmers(10)}<div class="heroCopy"><div class="eyebrow">${I('book',16)} ${esc(q.t.title)} · ${stages[q.stage]}</div>
  <h2 class="${q.title.length>32?'long':''}">${esc(q.title)}</h2>
  <div class="flex meta"><span>${I('clock',15)} ${q.minutes} min quest</span><span class="gold">${xpIcon()} ${db.done[q.id]?'Completed':'+'+q.xp+' XP'}</span></div>
  <div class="actions">${goBtn((db.drafts[q.id]?'quest/':'learn/')+q.id,(db.drafts[q.id]?'Resume quest':db.read[q.id]?'Review lesson':'Study first')+' '+I('arrow',18),'primary')}${goBtn((db.drafts[q.id]?'learn/':'quest/')+q.id,db.drafts[q.id]?'Review lesson':db.done[q.id]?'Replay quest':'Start quest','soft')}</div></div></section>`}
  ${homeShortcuts()}
  ${section('Learning paths',goBtn('paths','View all '+tracks.length+I('arrow',17),'textbtn accent'))}
  <div class="pathgrid">${featured.map(id=>pathCard(byTrack.get(id))).join('')}</div>
  <div class="twocol bottomgrid"><div class="panel daily"><div class="between"><h3>Daily challenges</h3><span class="tag">${daily.filter(x=>x[2]).length} / 3</span></div>
  ${daily.map(([icon,label,done,to])=>goBtn(to,I(icon,18)+label+'<span class="spacer"></span>'+I(done?'ok':'circle',18),'dailyitem '+(done?'success':''))).join('')}</div>${weekly()}</div>`
}
function paths(){return heading('Learning paths','Choose a topic. Each path has 30 short lessons and quests, from beginner to expert.')+beginnerLinks()+`<div class="pathgrid">${tracks.map(t=>pathCard(t,true)).join('')}</div>`}
function questRow(q,guide=false){
  const done=db.done[q.id],partial=db.drafts[q.id]
  return goBtn((guide?'article/':'learn/')+q.id,`<span class="qicon ${done?'success':''}">${I(guide?'book':done?'check':symbols[q.lab.type],20)}</span><div class="grow"><strong>${esc(q.title)}</strong><small>${esc(q.topic)} · ${guide?esc(q.t.title):types[q.lab.type]+' · '+q.minutes+' min'}</small></div>
  ${db.stars.includes(q.id)?I('save',16,true):''}${guide?'':'<span class="qmark '+(done?'success':'')+'">'+(done?'Complete':partial?'In progress':db.read[q.id]?'Studied':'Study')+'</span>'}${I('right',17)}`,'qrow')
}
function badges(){
  const all=Object.keys(db.done).map(id=>byId.get(id))
  return [
   ['compass','First shift','Finish all six guided steps',Object.keys(db.start).length===startSteps.length],
   ['phone','In your pocket','Solve an Android and an iOS ticket',['android','ios'].every(k=>Object.keys(db.phones).some(id=>id.startsWith(k)))],
   ['sliders','Fleet operator','Pass all four MDM tickets',Object.keys(db.phones).filter(id=>id.startsWith('mdm')).length===4],
   ['book','Mobile specialist','Complete all 36 mobile lessons',Object.keys(db.mobile).length===36],
   ['flag','First response','Finish one quest',all.length>=1],
   ['terminal','At the prompt','Finish five terminal quests',all.filter(q=>q.lab.type==='terminal').length>=5],
   ['map','Explorer','Study four different paths',new Set(all.map(q=>q.t.id)).size>=4],
   ['flame','On a roll','Reach a three-day streak',Object.keys(db.days).some(d=>db.days[day(-1,d+'T12:00:00')]&&db.days[day(-2,d+'T12:00:00')])],
   ['activity','Incident lead','Restore a service in the simulator',db.labs.incident>0],
   ['book','Long-term memory','Reach review box four on a card',Object.values(db.review).some(v=>v.box>=4)],
   ['award','Specialist','Finish a full learning path',tracks.some(t=>count(t)===t.list.length)],
   ['sword','Solo run','Solve an expert quest without revealing the solution',all.some(q=>q.stage===4&&!db.usedHelp.includes(q.id))],
   ['grid','Portfolio','Document a capstone project',Object.values(db.portfolio).some(p=>p.completed)],
   ['code','Test pilot','Complete five code repair quests',all.filter(q=>q.lab.type==='edit').length>=5],
   ['compass','Lab explorer','Solve the five original practice labs',Object.keys(modes).every(id=>db.labs[id]>0)],
   ['activity','Lab director','Verify all twelve simulations',studios.every(st=>db.labs['sim-'+st.track]>0)],
   ['folder','File specialist','Verify all work orders on one machine',Object.values(db.machines).some(v=>v.done.length===workOrders.length)],
   ['target','Investigator','Resolve 30 field cases',all.filter(q=>q.lab.type==='case').length>=30],
   ['clock','On call','Complete a three-ticket shift',db.labs.shifts>0],
   ['calendar','Quarterly review','Document 13 study weeks',weeksDone()>=13],
   ['award','Full rotation','Document all 104 study weeks',weeksDone()===104],
   ['book','Bookworm','Mark 20 lessons as read',Object.keys(db.read).length>=20],
   ['monitor','Desktop technician','Resolve a virtual desktop ticket',Object.values(db.vms).some(x=>x.done)],
   ['list','Field researcher','Finish all three parts of a field guide',tracks.some(t=>guideCount(t.id)===3)],
   ['compass','Cross-platform','Solve a desktop ticket on each computer OS',Object.keys(machineInfo).every(os=>virtualTickets.some(t=>t.os===os&&db.vms[t.id]?.done))],
   ['trophy','TechQuest veteran','Complete every quest',all.length===quests.length]]
}
function progress(){
  const p=profile(),b=badges(),wins=Object.values(db.days).reduce((n,d)=>n+d.labs,0)
  return heading('Your progress')+`<div class="twocol"><div class="panel"><div class="flex profileLarge">${avatar()}<div><small>Level ${p.level}</small><h2>${p.rank}</h2></div></div><div class="between sub"><span>${p.xp} / ${p.target} XP</span><span>Level ${p.level+1}</span></div>${bar(p.xp,p.target)}<p>${doneCount()} quests · ${wins} practice completion${wins===1?'':'s'} · ${p.streak} day streak</p></div>${weekly()}</div>
  <div class="section"><h2>Study activity</h2></div><div class="launchGrid studySummary">
  ${[['paths','book',Object.keys(db.read).length,quests.length,'lessons read'],['books','list',tracks.filter(t=>guideCount(t.id)===3).length,tracks.length,'guides complete'],['desktops','monitor',Object.values(db.vms).filter(v=>v.done).length,virtualTickets.length,'desktop tickets'],['start','compass',Object.keys(db.start).length,startSteps.length,'guided steps'],['mobile','phone',Object.keys(db.mobile).length,mobileLessons.length,'mobile lessons'],['phones','sliders',Object.keys(db.phones).length,phoneCases.length,'mobile tickets']].map(([url,icon,n,max,name])=>goBtn(url,I(icon,22)+'<div class="grow"><strong>'+n+' / '+max+'</strong><small>'+name+'</small>'+bar(n,max)+'</div>'+I('right',17),'launchCard')).join('')}</div>
  ${section('Achievements','<small>'+b.filter(x=>x[3]).length+' / '+b.length+'</small>')}
  <div class="pathgrid">${b.map(([ic,title,desc,won])=>`<div class="panel badge ${won?'won':''}">${I(ic,26)}<div><strong>${title}</strong><small>${desc}</small></div>${won?I('ok',17):''}</div>`).join('')}</div>
  ${section('Path progress')}<div class="panel rows">${tracks.map(t=>goBtn('path/'+t.id,`<strong class="grow">${t.title}</strong>${bar(count(t),t.list.length,t.color)}<small>${count(t)} / ${t.list.length}</small>${I('right',16)}`,'qrow mini')).join('')}</div>`
}
