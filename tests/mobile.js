// Every mobile case has a unique title, three evidence states and one accepted decision.
{
 const saved=db
 mobileResetAll()
 db=empty()
 assert.equal(mobileLessons.length,36)
 assert.equal(Object.keys(phonePhotos).length,12)
 for(const c of phoneCases)assert(phonePhotos[c.id].startsWith('data:image/jpeg;base64,/9j/'))
 assert.equal(new Set(mobileLessons.map(l=>l.id)).size,36)
 assert.equal(new Set(mobileLessons.map(l=>l.title)).size,36)
 assert.equal(mobileSearch('   '),'')
 assert(mobileView('unknown').includes('Mobile academy'))
 assert(!mobileView('constructor').includes('undefined'))
 const positions=new Set()
 for(const key of Object.keys(mobileTracks)){
   const listed=mobileView(key)
   assert.equal(mobileLessons.filter(l=>l.track===key).length,12)
   assert(mobileSearch(key).includes('mobile/'+key))
   for(let i=1;i<=12;i++){
     const id=key+i,l=mobileLessons.find(item=>item.id===id)
     assert.equal(l.track,key)
     assert(listed.includes(esc(l.title)))
     assert(!listed.includes('undefined'))
     assert.equal(l.clues.length,3)
     assert(l.answers.every(a=>a.length===3&&a[1].length>12))
     assert.equal(l.answers.filter(a=>a[2]).length,1)
     assert(phoneCases.some(c=>c.id===l.ticket))
     if(i<=4)assert.equal(l.ticket,id)
     assert(/^https:\/\//.test(mobileRefs[l.ref]))
     assert(mobileSearch(l.title).includes('mobile/'+id))
     for(const [step,clue] of l.clues.entries()){
       assert.equal(clue.length,3)
       mobileState(l).step=step
       const markup=mobileView(id)
       assert(!markup.includes('undefined'))
       assert(markup.includes(esc(clue[2])))
       assert(markup.includes('go phones/'+l.ticket))
       assert(markup.includes(esc(mobileRefs[l.ref])))
       assert.equal(markup.includes('mobile-photo '+l.id),!!phonePhotos[l.ticket])
     }
     if(i===12)assert(mobileWorksheet(l).includes('Acceptance test'))
     const win=l.answers.findIndex(a=>a[2])
     positions.add(win)
     for(const lose of [0,1,2].filter(n=>n!==win)){
       assert.equal(mobileAnswer(l,lose),0)
       assert.equal(db.mobile[id],undefined)
       assert(mobileCheck(l).includes(esc(l.answers[lose][1])))
     }
     assert.equal(mobileAnswer(l,win),25)
     assert.equal(db.mobile[id],true)
     assert(mobileCheck(l).includes(esc(l.answers[win][1])))
     assert.equal(mobileAnswer(l,win),0)
     roundtrip()
   }
 }
 assert.equal(positions.size,3)
 assert.equal(total(),900)
 assert(mobileView('').includes('36 of 36'))
 db.mobile.android1='true'
 assert.throws(()=>parseBackup(JSON.stringify(db)))
 db=saved;mobileResetAll()
 assert.equal(mobileState(mobileLessons[0]).pick,-1)
 mobileResetAll()
 console.log('Passed 36 mobile cases, 108 clue views, ticket cross-links, unique awards, 3 project worksheets and completion backups.')
}

