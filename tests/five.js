{
 const original=db
 db=empty()
 const old={...db,version:4}
 for(const k of ['start','mobile','phones','entry'])delete old[k]
 assert.deepEqual(parseBackup(JSON.stringify(old)),db)
 for(const k of ['start','mobile','phones']){
   for(const bad of [null,[],{unlisted:true}]){
     assert.throws(()=>parseBackup(JSON.stringify({...db,[k]:bad})))
   }
 }
 assert.throws(()=>parseBackup(JSON.stringify({...db,entry:'missing'})))
 assert.equal(nav().split('class="navitem ').length-1,12)
 for(const k of ['start','mobile','phones']){
   const items=k==='start'?startSteps:k==='mobile'?mobileLessons:phoneCases
   for(const t of items){
     assert(t.id&&t.title&&t.title!=='undefined')
     db[k][t.id]=true
   }
   roundtrip()
   assert.throws(()=>parseBackup(JSON.stringify({...db,[k]:{[items[0].id]:1}})))
 }
 db.name='PersonalName'
 db.notes[quests[0].id]='PrivateNote'
 db.plan.entries[1]={text:'SensitiveText',signed:true}
 const brief=studySnapshot()
 for(const s of ['PersonalName','PrivateNote','SensitiveText','undefined','[object Object]'])assert(!brief.includes(s))
 assert(brief.includes('36 of 36 completed.')&&brief.includes('12 of 12 completed.'))
 assert(wordResults('mdm').includes('Mobile device management'))
 assert(!wordResults('<script>').includes('<script>'))
 assert(wordBank.length>=200)
 assert(home().includes('Welcome, PersonalName'))
 db=original
 console.log('Passed study summary privacy, progress validation, v4 upgrade and '+wordBank.length+' term lookup entries.')
}
