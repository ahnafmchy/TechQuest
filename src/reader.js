// A field guide connects a long-form explanation, a real lab screenshot
// and a transfer exercise. The three progress bits never award quest XP.
let bookQuery='',bookStop=0
const bookScreens={
 systems:[[1,25,53,45],[1,71,53,24],[58,29,41,18]],
 network:[[1,15,52,48],[58,14,41,52],[18,53,35,10]],
 scripting:[[2,13,52,61],[1,75,53,24],[58,15,41,32]],
 api:[[1,8,53,39],[2,47,51,16],[1,63,53,15]],
 identity:[[1,49,53,19],[1,15,53,34],[58,8,40,51]],
 support:[[1,8,53,44],[58,7,41,59],[58,71,41,17]],
 data:[[1,18,52,57],[1,75,52,20],[57,29,42,14]],
 delivery:[[1,25,53,45],[1,70,53,24],[58,8,41,23]],
 cloud:[[1,15,53,26],[1,43,53,21],[58,8,41,44]],
 mcp:[[1,8,53,10],[1,18,53,15],[78,30,21,22]],
 ai:[[1,24,53,72],[58,16,41,11],[58,27,41,14]],
 design:[[1,15,53,36],[1,57,53,28],[58,21,41,36]]
}
const bookTabs=['Read','Explore','Practice']
const bookRoute=(id,n)=>'chapter/'+id+['','/tour','/practice'][n]
const guideCount=id=>[1,2,4].filter(bit=>db.chapters[id]&bit).length
const guideJump=t=>goBtn('chapter/'+t.id,glyph('list',2)+'<div class="grow"><small>Field guide · Read & explore</small><strong>'+esc(fieldbook[t.id].title)+'</strong></div>'+I('right',18),'launchCard fieldJump')
function matchingBooks(query){
 const terms=query.trim().toLowerCase().split(/\s+/)
 return tracks.filter(t=>{
   const f=fieldbook[t.id]
   const text=[t.title,f.title,f.intro,...f.sections.flat(),...f.tour.flat(),f.tryIt].join(' ').toLowerCase()
   return terms.every(x=>text.includes(x))
 })
}
function bookGrid(){
 const matches=matchingBooks(bookQuery)
 return matches.length?'<div class="shelves">'+matches.map(t=>{
   const f=fieldbook[t.id],n=guideCount(t.id)
   const next=[1,2,4].findIndex(b=>!(db.chapters[t.id]&b))
   const mins=Math.ceil(f.sections.flat().join(' ').split(/\s+/).length/170)
   return goBtn(bookRoute(t.id,Math.max(0,next)),tile(t)+'<div class="bookCopy"><small style="color:'+t.color+'">'+esc(t.title)+'</small><h2>'+esc(f.title)+'</h2><div class="between"><span>'+(n===3?'Complete':n?'Continue · '+n+' of 3':'Read · '+mins+' min')+'</span>'+I(n===3?'ok':'arrow',18)+'</div></div>','panel bookCover')
 }).join('')+'</div>':blank('No guides found','Try a shorter phrase or search the lesson library.',btn('book-clear','Clear search'))
}
function bookShelf(){
 const count=tracks.filter(t=>guideCount(t.id)===3).length
 return heading('Field guides','Follow a real problem from the first clue to a working solution. Each guide includes a short read, a screenshot tour and a practice task.')+
 `${smallMobileLink(false)}<div class="between shelfTools"><small>${I('book',17)} ${count} of 12 complete</small><input type="search" maxlength="100" aria-label="Search field guides" id="findBook" placeholder="Search field guides" value="${esc(bookQuery)}"></div><div id="shelf">${bookGrid()}</div>`
}
function guideStageFor(hash){
 const tab=hash.split('/')[2];return tab==='tour'?1:tab==='practice'?2:0
}
function bookPhoto(t,zoom=false){
 const f=fieldbook[t.id],[x,y,w,h]=bookScreens[t.id][bookStop]
 const name=studios.find(s=>s.track===t.id).name
 const picture=`<img src="${labPhotos[t.id]}" alt="${esc(name)} simulator in its starting state. ${esc(f.tour[bookStop].join('. '))}"><span class="spotFrame" aria-hidden="true" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></span>`
 return zoom?'<div class="panPhoto" tabindex="0"><div class="bookPhoto">'+picture+'</div></div>':btn('book-zoom',picture,'bookPhoto','Enlarge lab screenshot')
}
function screenTour(t){
 return `<div class="tourPanel"><div class="tourPhoto">${bookPhoto(t)}<div class="between"><small>Example round · Your values may differ</small>${btn('book-zoom',I('search',15)+'Enlarge','textbtn')}</div></div>
 ${tourNotes(t)}</div>`
}
function tourNotes(t){
 const f=fieldbook[t.id],stop=f.tour[bookStop]
 return `<section class="tourNotes"><div class="eyebrow">${I('target',17)} Look closer</div>
 <div class="tourChoices">${f.tour.map(([heading],n)=>`<button aria-pressed="${bookStop===n}" data-act="book-spot ${n}"><b>${n+1}</b>${esc(heading)}</button>`).join('')}</div>
 <div class="tourBlurb" aria-live="polite"><strong>${esc(stop[0])}</strong><p>${md(stop[1])}</p></div>
 ${bookStop<2?btn('book-spot '+(bookStop+1),'Next detail'+I('arrow',16),'soft'):btn('book-finish 1','Try it yourself'+I('arrow',16),'primary')}</section>`
}
function guideRead(t){
 const f=fieldbook[t.id]
 return `<div class="guideReading"><article class="chapterCopy">${f.sections.map(([title,copy],i)=>`<section id="passage${i}" tabindex="-1"><h2>${esc(title)}</h2><p>${md(copy)}</p></section>`).join('')}
 <a href="${esc(f.source[1])}" class="moreSource" target="_blank" rel="noopener noreferrer">${I('open',16)} ${esc(f.source[0])} (online)</a>
 <div class="actions">${btn('book-finish 0',(db.chapters[t.id]&1?'Explore the lab':'Finish reading & explore')+I('arrow',16),'primary')}</div></article>
 <aside class="chapterIndex panel"><div class="eyebrow">In this guide</div>${f.sections.map(([title],n)=>btn('book-jump '+n,`<span>${n+1}</span>${esc(title)}`,'chapterNav')).join('')}
 ${goBtn(bookRoute(t.id,1),'<img alt="" loading="lazy" src="'+labPhotos[t.id]+'"><div>'+I('target',17)+' Explore the screenshot</div>','miniPhoto')}</aside></div>`
}
function guidePractice(t){
 const f=fieldbook[t.id],st=studios.find(x=>x.track===t.id)
 return `<div class="practiceSpread"><div>
 <section class="panel labPrompt"><div class="eyebrow">${I('terminal',17)} Hands-on task</div><h2>${esc(st.name)}</h2><p>${md(f.tryIt)}</p>
 <div class="actions">${goBtn('studio/'+t.id,(db.studios[t.id]?.moves.length?'Resume lab':'Open lab')+I('arrow',16),'primary')}${goBtn(bookRoute(t.id,1),'Review screenshot','textbtn')}</div>
 <small>Use Guided tour in the lab, then select Practice to return. A verified round earns 60 XP.</small></section>
 <section class="panel transfer"><h2>What would you do?</h2><p>${md(f.check[0])}</p><details><summary>Compare your answer</summary><p>${md(f.check[1])}</p>
 ${btn('book-finish 2',I('ok',16)+(db.chapters[t.id]&4?'Reviewed · All guides':'Mark self-check reviewed'),'soft')}</details></section></div>
 <aside><h2>Related lessons</h2><p>Try these in order or jump ahead.</p>${f.follow.map(id=>{const q=byId.get(id);return goBtn('learn/'+id,`<div class="grow"><small>${stages[q.stage]} · ${esc(q.topic)}</small><strong>${esc(lessonCards[id][0])}</strong></div>${I('right',18)}`,'launchCard')}).join('')}</aside></div>`
}
function chapterPage(t,hash=location.hash){
 const f=fieldbook[t.id],i=guideStageFor(hash)
 return `<div class="between chapterBack">${back('books','Field guides')}${goBtn('path/'+t.id,esc(t.title)+I('right',16),'textbtn')}</div>
 <section class="chapterHero panel"><div><div class="eyebrow" style="color:${t.color}">${I('book',16)} Field guide ${String(sequence.indexOf(t.id)+1).padStart(2,'0')}</div><h1>${esc(f.title)}</h1>${i?'':'<p>'+md(f.intro)+'</p>'}</div>${tile(t)}</section>
 <div class="readerTabs">${bookTabs.map((label,n)=>`<button data-act="go ${bookRoute(t.id,n)}" ${n===i?'aria-current="step"':''}><span>${(db.chapters[t.id]&(1<<n))?I('check',15):n+1}</span>${label}</button>`).join('')}</div>
 ${i===1?'<div id="tourPane">'+screenTour(t)+'</div>':i===2?guidePractice(t):guideRead(t)}`
}
function bookAction(op,a){
 if(op==='book-hint'&&route==='quest'){modal.close();handle('hint retry');return}
 if(op==='book-vmhint'&&route==='vm'){
   modal.close()
   if(!db.vms[arg]?.hint)handle('pc-hint')
   $('.pcHint')?.scrollIntoView({block:'center'});return
 }
 if(op==='book-simhint'&&route==='studio'){
   modal.close()
   if(!db.studios[arg]?.hint)handle('simhint')
   $('.simControl .hint')?.scrollIntoView({block:'center'});return
 }
 if(op==='book-clear'){bookQuery='';render(true);$('#findBook')?.focus();return}
 const t=byTrack.get(arg)
 if(!t||route!=='chapter')return
 const i=Number(a)
 if(op==='book-jump'){
   const el=$('#passage'+i)
   el?.focus({preventScroll:true});el?.scrollIntoView({block:'start'});return
 }
 if(op==='book-zoom'){
   const [title,desc]=fieldbook[t.id].tour[bookStop]
   pop(esc(title),'<p>'+md(desc)+'</p>'+bookPhoto(t,true)+'<small class="panHint">Scroll across the picture to inspect it at full size.</small>')
   modal.classList?.add('wideView')
   const pan=$('.panPhoto')
   if(pan){
     const [x,y,w,h]=bookScreens[t.id][bookStop]
     pan.scrollLeft=pan.scrollWidth*(x+w/2)/100-pan.clientWidth/2
     pan.scrollTop=pan.scrollHeight*(y+h/2)/100-pan.clientHeight/2
   }
   return
 }
 if(op==='book-spot'&&[0,1,2].includes(i)){
   bookStop=i
   const host=$('#tourPane')
   const panel=host.querySelector('.tourNotes'),outline=host.querySelector('.spotFrame')
   if(panel&&outline){
     const [x,y,w,h]=bookScreens[t.id][i]
     Object.assign(outline.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})
     const tmp=document.createElement('div')
     tmp.innerHTML=tourNotes(t)
     panel.replaceWith(tmp.firstElementChild)
     const lab=studios.find(st=>st.track===t.id).name
     host.querySelector('img').alt=lab+' simulator in its starting state. '+fieldbook[t.id].tour[i].join('. ')
   }else host.innerHTML=screenTour(t)
   $('[data-act="book-spot '+i+'"]')?.focus({preventScroll:true})
   return
 }
 if(op==='book-finish'&&[0,1,2].includes(i)){
   db.chapters[t.id]=(db.chapters[t.id]||0)|(1<<i);save()
   go(i<2?bookRoute(t.id,i+1):'books')
   if(i===2)toast(guideCount(t.id)===3?'Field guide complete':'Self-check reviewed')
 }
}
