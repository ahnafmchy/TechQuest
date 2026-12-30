// Exercise every reachable screen and every legal combination of settings.
// The coach must also be able to rescue an attempt after any detour.
{
 const previousDb=db
 db=empty()
 phoneResetAll()
 const tickets=phoneView('')
 assert.equal(phoneCases.length,12)
 assert.equal(new Set(phoneCases.map(c=>c.id)).size,phoneCases.length)
 assert(!tickets.includes('undefined'))
 const copy=s=>JSON.parse(JSON.stringify(s))
 let visited=0
 for(const c of phoneCases){
  assert(tickets.includes('go phones/'+c.id))
  assert(mobileLessons.some(l=>l.id===c.id))
  assert(phoneView(c.id).includes('go mobile/'+c.id))
  const xp=total()
  const state=phoneState(c.id)
  assert(!phoneStep(c,state,'apply receipt'))
  const queue=[copy(state)],seen=new Set()
  while(queue.length){
   const s=queue.pop()
   const key=s.path.join(':')+'|'+Object.entries(s.flags).filter(([,v])=>v).sort().join(';')
   if(seen.has(key))continue
   seen.add(key)
   assert(seen.size<500)
   const screen=phoneScreen(c,s)
   const actions=screen.rows.map(r=>r.action)
   if(s.path.length>1)actions.push('back')
   for(const a of new Set(actions)){
    const d=copy(s)
    assert(phoneStep(c,d,a),c.id+' '+a)
    if(a.startsWith('stop ')){
     assert(d.feedback)
     assert.deepEqual(d.flags,s.flags)
     continue
    }
    queue.push(d)
   }
   const answer=phoneCheck(c,s.flags)
   assert(typeof answer==='string')
   const live=copy(s)
   if(answer){
    assert(phoneStep(c,live,'test'))
    assert(!live.done&&live.feedback)
   }
   live.level=2
   for(let i=0;i<20&&!live.done;i++){
    const panel=phoneScreen(c,live)
    const next=phoneNext(c,live,panel)
    const device=phoneDevice(c,live,panel,next)
    assert(!device.includes('undefined'))
    if(next.action!=='test'){
     assert(device.includes('phoneSpot'))
     assert(device.includes('data-act="phone-'+next.action+'"'))
    }else break
    assert(phoneStep(c,live,next.action))
   }
   assert.equal(phoneCheck(c,live.flags),'',c.id+' '+key)
  }
  visited+=seen.size
  for(let attempt=1;attempt<=2;attempt++){
   delete phoneMemory[c.id]
   const d=phoneState(c.id)
   phoneStep(c,d,'test')
   assert(!d.done&&d.feedback)
   phoneStep(c,d,'tip')
   assert(phoneView(c.id).includes(esc(c.clue)))
   phoneStep(c,d,'tip')
   for(let i=0;i<20&&!d.done;i++){
    const next=phoneNext(c,d,phoneScreen(c,d))
    const html=phoneView(c.id)
    assert(html.includes('phoneSpot'))
    assert(html.includes('data-act="phone-'+next.action+'"'))
    assert(phoneStep(c,d,next.action))
   }
   assert(d.done&&db.phones[c.id])
   assert.equal(d.first,attempt===1)
   assert(phoneView(c.id).includes(esc(c.success)))
   assert(phoneView(c.id).includes('phone-note'))
   assert(phoneReport(c).includes(c.success))
   assert(phoneReport(c).includes(c.title))
   assert(!phoneReport(c).includes('undefined'))
   assert.equal(total(),xp+75)
   roundtrip()
  }
 }
 assert.equal(total(),900)
 assert.equal(todayStats().labs,12)
 assert(!phoneView('__proto__').includes('undefined'))
 phoneResetAll()
 assert.equal(Object.keys(phoneMemory).length,0)
 db=previousDb
 console.log('Passed 12 mobile tickets, '+visited+' reachable screen states, graded feedback, hint recovery and replay scoring.')
}
