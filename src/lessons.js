// Hand-drawn teaching symbols. Labels, text alternatives and notes are plain HTML.
const lessonCards={},diagramSteps={}
const drawings={
 phone:'<rect fill="S" x="14" y="3" width="36" height="58" rx="8"/><rect fill="A" x="17" y="5" width="30" height="53" rx="6"/><path stroke="S" stroke-width="3" d="M27 9h10M29 54h6"/><path d="m22 31 7 7 13-14" stroke="W" stroke-width="4" fill="none"/>',
 pc:'<path fill="S" d="M27 43h10l2 10 8 2v4H17v-4l8-2z"/><rect fill="A" x="4" y="7" width="56" height="39" rx="5"/><rect fill="N" x="9" y="12" width="46" height="27" rx="2"/><path stroke="L" d="M15 19h12m-12 5h24m-24 5h18"/><circle fill="W" stroke="none" cx="32" cy="42.5" r="1.5"/>',
 folder:'<path fill="S" d="M4 15q0-4 4-4h16l7 7h24q4 0 4 5v27H4Z"/><path fill="W" d="m10 43 3-22 37-5 3 28Z"/><path fill="A" d="M3 54V25h54q5 0 4 5l-5 23Z"/><path stroke="L" d="M11 31h25"/>',
 file:'<path fill="W" d="M13 4h26l13 13v42H13z"/><path fill="A" d="M38 4v15h14"/><path fill="none" stroke="S" d="M21 27h22M21 34h22M21 41h13M21 49h15"/>',
 terminal:'<rect fill="S" x="3" y="10" width="58" height="46" rx="6"/><rect fill="N" x="3" y="7" width="58" height="46" rx="5"/><path fill="A" d="M3 19v-7q0-5 6-5h46q6 0 6 6v6Z"/><path stroke="L" stroke-width="4" fill="none" d="m16 28 8 7-8 7m15 0h12"/><path d="M10 13h1m5 0h1m5 0h1"/>',
 server:[6,24,42].map(y=>`<rect x="7" y="${y}" width="50" height="16" rx="4" fill="A"/><rect x="13" y="${y+5}" width="16" height="6" rx="2" fill="S"/><circle cx="47" cy="${y+8}" r="3" fill="L"/>`).join(''),
 chip:'<path stroke="W" stroke-width="4" d="M18 5v54M32 5v54M46 5v54M5 18h54M5 32h54M5 46h54"/><rect fill="A" x="11" y="11" width="42" height="42" rx="6"/><rect fill="S" x="20" y="20" width="24" height="24" rx="3"/><path stroke="W" d="M26 33v-7h7"/>',
 globe:'<circle fill="A" cx="32" cy="32" r="26"/><g fill="none" stroke="S"><ellipse cx="32" cy="32" rx="12" ry="26"/><path d="M6 32h52M11 17q21 8 42 0M11 47q21-8 42 0M32 6v52"/></g><path stroke="W" d="M15 17q5-6 12-7"/>',
 router:'<path d="M11 35 7 14m46 21 4-21" stroke="W" stroke-width="4"/><path d="M18 16q14-14 28 0M24 22q8-8 16 0M31 28h2" fill="none" stroke="A" stroke-width="4"/><rect x="5" y="34" width="54" height="20" rx="5" fill="S"/><path fill="A" d="M6 42h52v7q0 6-6 6H12q-6 0-6-6Z"/><path d="M14 48h2m5 0h2m5 0h2m11 0h8"/>',
 cloud:'<path d="M16 52a13 13 0 0 1-3-26 18 18 0 0 1 35 1 13 13 0 0 1 1 26Z" fill="A"/><path d="M18 26q5-13 17-10" fill="none" stroke="W" stroke-width="4"/><path d="M10 45q5 4 13 3h26" fill="none" stroke="S"/>',
 lock:'<rect fill="W" x="16" y="5" width="32" height="43" rx="16"/><rect fill="N" x="23" y="12" width="18" height="32" rx="9"/><rect fill="A" x="9" y="25" width="46" height="34" rx="5"/><path stroke="W" d="M16 31h17"/><path fill="N" d="M30 44a5 5 0 1 1 4 0v7h-4Z"/>',
 key:'<path fill="A" fill-rule="evenodd" d="M31 26a16 16 0 1 1 8 8l-6 6v8h-9v7h-9v5H4V49Zm9-9a5 5 0 1 0 10 0 5 5 0 1 0-10 0"/><path stroke="W" d="m11 49 19-19"/>',
 user:'<path fill="A" d="M9 56q1-20 23-20t23 20Z"/><circle fill="W" cx="32" cy="23" r="15"/><path fill="S" d="M17 23Q15 6 31 6q18 0 16 18L34 16q-5 6-17 7Z"/><path d="M26 26v2m12-2v2"/><path stroke="L" d="M20 47q4-5 11-5"/>',
 team:[ [16,26],[48,26],[32,17] ].map(([x,y],i)=>`<path fill="${i===2?'A':'S'}" d="M${x-14} 54q0-${52-y} 14-${46-y} 14 0 14 ${46-y}Z"/><circle cx="${x}" cy="${y}" r="10" fill="W"/>`).join(''),
 app:'<rect fill="W" x="4" y="9" width="56" height="46" rx="5"/><path fill="A" d="M4 21v-7q0-5 6-5h44q6 0 6 5v7Z"/><path d="M11 15h1m5 0h1m5 0h1"/><rect x="11" y="28" width="15" height="20" rx="2" fill="A"/><path d="M33 30h18m-18 7h18m-18 7h12" stroke="S"/>',
 database:[34,20,6].map(y=>`<path fill="A" d="M10 ${y+7}v14a22 7 0 0 0 44 0v-14z"/><ellipse cx="32" cy="${y+7}" rx="22" ry="7" fill="L"/><path stroke="W" d="M16 ${y+15}v5"/>`).join(''),
 list:'<rect fill="A" x="10" y="9" width="44" height="51" rx="4"/><path fill="W" d="M16 15h32v38H16z"/><rect fill="S" x="23" y="5" width="18" height="12" rx="3"/><path stroke="S" d="M31 27h10M31 36h10M31 45h10M22 27h1m-1 9h1m-1 9h1"/>',
 clock:'<circle cx="32" cy="33" r="27" fill="A"/><circle cx="32" cy="33" r="21" fill="W"/><path d="M32 18v15l11 6" stroke-width="4" fill="none"/><circle cx="32" cy="33" r="3" fill="S"/>',
 chart:'<path fill="S" d="M7 38h11v18H7zM26 26h11v30H26zM45 14h11v42H45z"/><path fill="A" stroke="none" d="M9 40h7v6H9zM28 28h7v15h-7zM47 16h7v21h-7z"/><path d="M6 56h53M7 25 25 9h9" stroke="W"/>',
 code:'<rect x="3" y="10" width="58" height="44" fill="N" rx="7"/><path fill="none" stroke="A" stroke-width="5" d="m18 23-9 9 9 9m28-18 9 9-9 9"/><path stroke="W" stroke-width="5" d="M38 18 26 46"/>',
 package:'<path fill="A" d="m6 18 26-13 26 13v29L32 60 6 47Z"/><path fill="S" d="m32 32 26-14v29L32 60Z"/><path fill="L" d="M6 18 32 5l26 13-26 14z"/><path fill="W" d="m16 13 25 14v10l7-4V23L23 9Z"/>',
 alert:'<path fill="A" d="M28 9q4-6 8 0l25 43q2 5-4 5H7q-6 0-4-5Z"/><path d="M32 23v14m0 10v1" stroke-width="6"/>',
 check:'<circle fill="A" cx="32" cy="32" r="26"/><path stroke="N" stroke-width="9" fill="none" d="m17 32 10 10 20-22"/><path stroke="W" stroke-width="4" fill="none" d="m17 32 10 10 20-22"/>',
 tool:'<path fill="A" d="M31 24Q28 5 47 5l-9 11 10 10 11-10q0 18-19 17L17 57Q7 63 4 51Z"/><circle cx="13" cy="51" r="3" fill="W"/><path stroke="W" d="m17 43 14-14"/>',
 mail:'<rect x="4" y="12" width="56" height="40" fill="A" rx="5"/><path d="m6 16 26 20 26-20" fill="L"/><path d="M6 49 24 31m34 18L40 31"/>',
 robot:'<path d="M32 15V7" stroke="W"/><circle cx="32" cy="6" r="4" fill="A"/><rect width="60" height="18" x="2" y="27" fill="S" rx="6"/><rect x="8" y="13" width="48" height="42" rx="10" fill="W"/><rect x="14" y="22" width="36" height="23" rx="7" fill="N"/><path stroke="A" stroke-width="5" d="M24 31v5m16-5v5"/>',
 search:'<path stroke="A" stroke-width="10" d="m41 41 15 15"/><circle cx="26" cy="26" r="21" fill="S"/><circle cx="26" cy="26" r="15" fill="A"/><path stroke="W" stroke-width="4" fill="none" d="M16 25q1-7 7-8"/>',
 network:'<path d="M32 14v23H14v11m18-11h18v11" fill="none" stroke="W" stroke-width="4"/><rect x="20" y="6" width="24" height="20" rx="5" fill="A"/><rect x="3" y="43" width="22" height="15" rx="4" fill="L"/><rect x="39" y="43" width="22" height="15" rx="4" fill="L"/>',
 bell:'<circle fill="W" cx="32" cy="51" r="9"/><path fill="A" d="M8 50v-5q7-4 7-18 0-13 13-16V6h8v5q13 3 13 16 0 14 7 18v5Z"/><path d="M21 30q0-9 7-12" stroke="W" fill="none"/>',
 tag:'<path fill="A" d="M5 30 6 6l25-1 29 30-24 24Z"/><circle cx="18" cy="18" r="5" fill="W"/><path stroke="W" d="M27 28 42 43"/>',
 shield:'<path d="M32 4 56 13v14q0 19-24 33Q8 46 8 27V13Z" fill="A"/><path fill="S" d="m32 9 19 7v11q0 16-19 26Z" stroke="none"/><path stroke="W" fill="none" stroke-width="5" d="m21 30 8 8 14-16"/>'
}
function glyph(key,scheme=0){
 const [A,S,L]=[['#70c6ff','#3864ba','#b2eeff'],['#ffc15f','#cc6338','#ffe59b'],['#6be2bf','#209786','#bbf5dc'],['#b698fb','#6b56cb','#dccfff'],['#ff8b8d','#bc4b74','#ffc7c5']][scheme]
 const palette={A,S,L,W:'#f4f7ff',N:'#192138'}
 return `<svg aria-hidden="true" viewBox="0 0 64 64" class="glyph" stroke="#10152c" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${drawings[key].replace(/"([ASLWN])"/g,(_,k)=>'"'+palette[k]+'"')}</svg>`
}


let sceneStep=0,topicFilter='',topicLevel=0,topicId=''
function homeShortcuts(){
 const groups=[
  ['desktops','pc',0,'Virtual desktops','Fix a computer'],
  db.entry==='mobile'?['phones','phone',1,'Mobile tickets','Practice a fix']:['mobile','phone',1,'Mobile academy','Android, iOS & MDM'],
  ['books','list',2,'Field guides','Read & explore']
 ]
 return '<div class="launchGrid homePicks">'+groups.map(([id,key,c,title,sub])=>goBtn(id,glyph(key,c)+'<div class="grow"><strong>'+title+'</strong><small>'+sub+'</small></div>'+I('right',16),'launchCard')).join('')+'</div>'
}
function learnCrumb(q){
 return goBtn('learn/'+q.id,I('book',17)+'Back to lesson','textbtn accent lessonReturn')
}
function pathView(t){
 if(t.id!==topicId){topicFilter='';topicLevel=0;topicId=t.id}
 const pinned=db.featured.includes(t.id),n=count(t),related=studios.find(s=>s.track===t.id),start=nextIn(t)||t.list[0]
 return back('paths','Learning paths')+`<div class="pathHead panel">${tile(t)}<div class="grow"><div class="between"><h1>${esc(t.title)}</h1>${btn('pin '+t.id,I('pin',18,pinned),'iconbtn '+(pinned?'accent':''),pinned?'Unpin from Home':'Pin to Home')}</div>
 <p>${esc(t.desc)}</p><small>${t.list.filter(q=>db.read[q.id]).length} lessons read · ${n} of ${t.list.length} quests solved</small>${bar(n,t.list.length,t.color)}
 <div class="actions">${goBtn('learn/'+start.id,I('book',17)+(n?'Continue learning':'Start learning'),'primary')}${goBtn('studio/'+t.id,I('activity',17)+related.name,'soft')}${goBtn('chapter/'+t.id,I('book',17)+'Field guide','textbtn accent')}</div></div></div>
 <div class="between topicsTop"><h2>Lessons</h2><input id="topicSearch" aria-label="Find a topic in this path" type="search" placeholder="Find a topic" value="${esc(topicFilter)}"></div>
 <div class="tabs topicTabs">${['All levels',...stages.slice(1)].map((s,i)=>btn('edu-level '+i,s,topicLevel===i?'on':'')).join('')}</div>
 <div id="topicRows">${topicRows(t)}</div>`
}
function topicRows(t){
 const filtered=findQuests(topicFilter,t.list.filter(q=>!topicLevel||q.stage===topicLevel))
 if(!filtered.length)return blank('No matching topics','Try a different word or level.',btn('edu-clear','Clear filters'))
 return [1,2,3,4].map(n=>{
   const set=filtered.filter(q=>q.stage===n)
   if(!set.length)return ''
   return section(stages[n],'<small>'+set.length+' lessons</small>')+'<div class="panel rows">'+set.map(q=>{
    const read=!!db.read[q.id],done=!!db.done[q.id]
    return `<div class="topicItem">
    ${goBtn('learn/'+q.id,`<span class="lessonNum ${read?'seen':''}">${read?I('check',17):String(q.index+1).padStart(2,'0')}</span><div class="grow"><small>${esc(q.topic)}</small><strong>${esc(lessonCards[q.id]?.[0]||q.title)}</strong></div><span class="studyLink">${read?'Review':'Study'} ${I('right',15)}</span>`,'openRead')}
    ${goBtn('quest/'+q.id,I(done?'ok':symbols[q.lab.type],16)+(done?'Replay':db.drafts[q.id]?'Resume':'Quest'),'soft quickQuest')}
    </div>`
   }).join('')+'</div>'
 }).join('')
}
function showScene(q){
 const seqs=diagramSteps[q.id]
 const step=seqs[sceneStep]
 return `<div class="between"><span class="eyebrow">${I('play',15,true)} Walkthrough</span><small>Step ${sceneStep+1} of 3</small></div>
 <div class="stageMap">${seqs.map(([key,label,description],i)=>`<button type="button" aria-label="Step ${i+1} · ${esc(label)}" aria-pressed="${i===sceneStep}" class="station ${i===sceneStep?'now':''}" data-act="edu-scene ${i}"><div>${glyph(key,[0,1,2][i])}</div><span>${esc(label)}</span></button>`).join('<span class="wire">'+I('arrow',21)+'</span>')}</div>
 <div class="explainScene">
 ${btn('edu-scene '+((sceneStep+2)%3),I('back',17),'iconbtn','Previous step')}
 <div class="grow" aria-live="polite"><strong>${esc(step[1])}</strong><p>${md(step[2])}</p></div>
 ${btn('edu-scene '+((sceneStep+1)%3),I(sceneStep===2?'review':'arrow',18),'iconbtn',sceneStep===2?'Restart walkthrough':'Next step')}</div>`
}
function learnView(q){
 const card=lessonCards[q.id],t=q.t,read=db.read[q.id],done=db.done[q.id]
 const [goal,plain,sample,term,meaning]=card
 if(!done&&db.current!==q.id){db.current=q.id;save()}
 const neighbor=t.list[q.index+1],previous=t.list[q.index-1]
 const challenge=done?'Replay quest':db.drafts[q.id]?'Resume quest':'Start quest'
 const attached=virtualTickets.find(v=>v.quest===q.id)
 const title=esc(goal)
 return `<div class="between">${back('path/'+t.id,t.title)}${starButton(q.id)}</div>
 <div class="readingGrid">
 <article class="readingBody">
 <div class="flex lessonMeta"><span class="eyebrow">${I('book',17)} Lesson ${q.index+1} / ${t.list.length}</span><span class="tag">${stages[q.stage]}</span><span class="muted">${esc(q.topic)}</span></div>
 <h1>${title}</h1><p class="standfirst">${md(plain)}</p>
 <div class="pocketTerm"><div><strong>${esc(term)}</strong><p>${md(meaning)}</p></div>${goBtn('quest/'+q.id,challenge+I('arrow',16),'textbtn accent')}</div>
 <section class="walkthrough" id="walkthrough">${showScene(q)}</section>
 <h2>Worked example</h2><p>${md(sample)}</p>
 ${btn('words',I('help',16)+'Explain unfamiliar words','textbtn accent wordLink')}${guideJump(t)}
 <details class="lesson moreLesson"><summary>${I('layers',18)} Go deeper</summary>${(q.lab.type==='case'?q.lesson.slice(0,1):q.lesson).map(s=>{const i=s.indexOf('|');return '<h3>'+md(s.slice(0,i))+'</h3><p>'+md(s.slice(i+1))+'</p>'}).join('')}</details>
 <details class="studyCheck"><summary>${I('lamp',18)} Check your understanding</summary><p>${md(q.recall[0])}</p><details><summary>See the explanation</summary><p>${md(q.recall[1])}</p></details></details>
 ${noteBox(q)}
 <div class="actions readActions">${btn('edu-read '+q.id,I(read?'ok':'check',18)+(read?'Marked as read':'Mark as read'),read?'soft success':'soft')}${goBtn('quest/'+q.id,challenge+I('arrow',17),'primary')}</div>
 <div class="sourceLine">${reference(q)}</div>
 <div class="between nextRead">${previous?goBtn('learn/'+previous.id,I('back',15)+'Previous','textbtn'):'<span></span>'}${neighbor?goBtn('learn/'+neighbor.id,'Next lesson'+I('arrow',15),'textbtn accent'):goBtn('path/'+t.id,'Back to path','textbtn')}</div>
 </article>
 <aside class="readingSide"><section class="panel previewQuest">${tile(t)}<div><div class="eyebrow">${I('flag',15)} Your quest</div><h2>${esc(q.title)}</h2>
 <small>${types[q.lab.type]} · ${q.minutes} min · ${done?'Complete':'+'+q.xp+' XP'}</small>
 ${goBtn('quest/'+q.id,challenge+I('arrow',17),'primary')}</div></section>
 <section class="panel glossary"><div class="eyebrow">${I('book',16)} Key term</div><h3>${esc(term)}</h3><p>${md(meaning)}</p>${btn('edu-terms', 'Browse key terms '+I('arrow',15),'textbtn')}</section>
 ${attached?goBtn('vm/'+attached.id,glyph('pc',0)+'<div class="grow"><small>Try a virtual desktop</small><strong>'+esc(attached.title)+'</strong></div>'+I('right',16),'launchCard'):''}
 </aside>
 </div>`
}
function learnAction(op,a){
 if(op==='edu-scene'){
   sceneStep=+a
   const tgt=$('#walkthrough')
   tgt.innerHTML=showScene(byId.get(arg))
   $('.station.now',tgt)?.focus({preventScroll:true});return
 }
 if(op==='edu-read'){
   if(db.read[a])delete db.read[a];else db.read[a]=day()
   save();render(true);toast(db.read[a]?'Lesson marked as read':'Reading mark cleared');return
 }
 if(op==='edu-terms'){guideMode='terms';guideTrack='';guideQuery='';guideStage='';go('guide');return}
 if(op==='edu-level'||op==='edu-clear'){
   if(op==='edu-clear')topicFilter=''
   topicLevel=Number(a)||0;render(true);return
 }
}

