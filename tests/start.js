// Exercise each control against the same state and markup used by the UI.
{
 const old=db
 db=empty()
 startResetAll()
 assert.equal(startSteps.length,6)
 assert(startView('finish').includes(startSteps[0].title))
 assert(!startView('<script>').includes('<script>'))
 let actions=0
 for(const step of startSteps){
   assert.equal(startNext(),step.id)
   assert(startView('').includes(step.title))
   const r=startRun(step.id)
   for(const [i,[key,prompt,clue]] of step.phases.entries()){
     actions++
     assert.equal(r.phase,i)
     const fresh=startView(step.id)
     assert(!fresh.includes('undefined'))
     assert(fresh.includes(esc(prompt)))
     assert(fresh.includes('data-act="start-do '+step.id+' '+key+'"'))
     startChange(step,'hint')
     assert(startView(step.id).includes(esc(clue)))
     startChange(step,'hint')
     const targets=startView(step.id).match(/<button [^>]*startTarget[^>]*>/g)
     assert.equal(targets.length,1)
     assert(!targets[0].includes('disabled'))
     assert(targets[0].includes('data-act="start-do '+step.id+' '+key+'"'))
     startChange(step,'hide')
     assert.equal(r.hint,0)
     for(const [wrong] of startOptions(step,i).filter(row=>row[0]!==key)){
       startChange(step,wrong)
       assert(r.warning)
       assert.equal(r.phase,i)
       assert(!db.start[step.id])
     }
     startChange(step,key)
     assert(!r.warning)
     assert.equal(r.phase,i+1)
     if(i===1&&step.id==='folders'){
       startChange(step,'up')
       assert.equal(r.phase,1)
       startChange(step,key)
     }
   }
   assert(startView(step.id).includes('Step complete'))
   assert(db.start[step.id])
   roundtrip()
   const xp=total()
   startRuns[step.id]={phase:0,hint:0,warning:'',earned:false}
   for(const [key] of step.phases)startChange(step,key)
   assert.equal(total(),xp)
   assert(!startView(step.id).includes('+15 XP'))
 }
 assert.equal(actions,24)
 assert.equal(total(),90)
 assert.equal(todayStats().labs,6)
 assert(startView('finish').includes('You helped Jo'))
 startResetAll()
 assert(startView('').includes('You helped Jo'))
 assert(startView('repair').includes('Step complete'))
 startResetAll()
 db=old
 console.log('Passed six beginner activities, 24 guided actions, wrong turns, hint targets, route recovery and one-time XP.')
}
