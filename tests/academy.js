// Regression tests for all study cards, all graphics and the desktop models.
assert.equal(quests.length,Object.keys(lessonCards).length)
assert.equal(quests.length,Object.keys(diagramSteps).length)
for(const q of quests){
 const c=lessonCards[q.id],seqs=diagramSteps[q.id]
 assert(c&&c.length===5&&c.every(x=>typeof x==='string'&&x.trim()),q.id)
 assert.equal(seqs.length,3,q.id)
 for(const [i,step] of seqs.entries()){
   const [key,label,desc]=step
   assert(Object.hasOwn(drawings,key),key)
   assert(label&&desc&&desc.length>=18&&label.length<=16,q.id)
   sceneStep=i
   const scene=showScene(q)
   assert(scene.includes(md(desc)),q.id)
   assert.equal((scene.match(/class="glyph"/g)||[]).length,3)
 }
 const display=learnView(q)
 assert(display.includes(esc(c[0]))&&display.includes(esc(c[3]))&&display.includes(md(c[2])))
 assert(display.includes('data-act="go quest/'+q.id+'"'))
}
assert.equal(new Set(Object.values(lessonCards).map(x=>x[0])).size,360)
const migrated=empty()
migrated.version=2;migrated.name='Sam';migrated.current='zone-desk'
for(const k of ['vms','welcomed','levelStart','read','focus'])delete migrated[k]
const returning=parseBackup(JSON.stringify(migrated))
assert(returning.welcomed&&returning.focus==='network'&&returning.name==='Sam')
assert.equal(empty().welcomed,false)
assert.equal(empty().name,'')
assert.equal(virtualTickets.length,15)
assert.equal(new Set(virtualTickets.map(t=>t.id)).size,15)
for(const os of Object.keys(machineInfo))assert.equal(virtualTickets.filter(t=>t.os===os).length,5)
for(const [i,t] of virtualTickets.entries()){
 assert.equal(t.next,virtualTickets[(i+1)%virtualTickets.length].id)
 assert(Object.hasOwn(drawings,t.icon))
 assert(vmMail[t.id]&&t.hint)
}
for(const t of virtualTickets){
 const s=db.vms[t.id]=createPC(t),act=(...args)=>runPC(t,s,...args)
 assert(byId.has(t.quest))
 assert(!act('verify')&&!s.done,t.id)
 for(const app of Object.keys(vmAppNames)){
   act('open',app)
   const m=workstation(t.id)
   assert(m.includes('vmWindow')&&m.includes(esc(t.title)))
 }
 const set=(k,v)=>act('set',k,v)
 const command=cmd=>vSh.run(s.shell,cmd,null,null,args=>vmShell(t,s,args))
 assert.equal(command('pwd').out.trim(),vSh.show(s.shell,s.shell.home))
 assert(command('ls').out.includes('Documents'))
 switch(t.id){
  case 'contrast':
    assert.equal(pcContrast('Snow','Snow'),1)
    assert(pcContrast('Ink','Snow')>15)
    set('dayInk','Ink');set('nightInk','Snow')
    assert(!act('verify'),'color alone is not enough')
    set('words');break
  case 'share':
    assert.equal(pcAccess(s.v,'desk'),1)
    set('deskS','Change');set('auditD','Read')
    assert(!act('verify'),'excess share grants')
    assert.equal(pcAccess(s.v,'audit'),1)
    set('auditS','Read');set('internS','None');break
  case 'keys':
    act('typekey','Y');set('doc','Captions');act('typekey','Y')
    assert.equal(s.v.captionsKey,'Z')
    set('perDoc');assert.equal(s.v.layout,'German')
    assert(!act('verify'));set('layout','U.S.')
    assert.equal(s.v.briefKey,'—')
    act('typekey','Y');set('doc','Brief');assert.equal(s.v.layout,'U.S.')
    assert(!act('verify'));act('typekey','Y');break
  case 'excerpt':
    act('report');assert(!act('verify'))
    set('severity','ERROR');set('path');set('project')
    act('report');assert(!act('verify'))
    set('level');assert(!act('verify'),'must save preview')
    act('report');assert.equal(command('cat Documents/support.csv').out,'time,code\n13:42,R504\n13:44,R413\n')
    command('echo wrong >> logs/render.csv')
    assert(!act('verify'),'changed source')
    s.shell.fs[s.shell.home+'/logs/render.csv']=pcRenderLog
    break
  case 'capacity':
    command('echo invalid > config/pool.json')
    assert(!act('verify'))
    set('workers','6');act('plan');assert(!act('verify'))
    assert(s.checks[2]&&!s.checks[1],'queue clears but RAM over budget')
    set('size','Fast');set('workers','3')
    assert(!act('verify'),'unsaved change')
    act('plan')
    assert.equal(JSON.parse(command('cat config/pool.json').out).workers,3)
    assert.deepEqual(pcSavedPlan(s.shell).queue,[70,56,42,28,14,0])
    break
  case 'fleet':
    act('node','A');act('node','B')
    assert.equal(s.v.B,'Serving 6','two workers must stay live')
    act('node','A');act('node','A')
    assert.equal(s.v.A,'Rejected 7')
    set('build','Build 8')
    act('node','A');act('node','A')
    assert(!act('verify'),'ready does not mean serving')
    act('node','A')
    for(const k of ['C','B'])for(let i=0;i<4;i++){
      act('node',k);assert(pcServing(s.v)>=2)
    }
    assert(command('cat /var/log/rollout.log').out.includes('Failed'))
    break

  case 'print':
   set('mode','Automatic');set('printer','Label 4')
   assert(!act('verify'));assert.equal(command('Start-Service Spooler').code,0)
   assert(command('Get-Service Spooler').out.includes('Running'));break
  case 'voice':set('source','USB headset');set('access');set('muted');break
  case 'dns':set('dns','Automatic · office DHCP');assert(!act('verify'));command('ipconfig /flushdns');break
  case 'proxy':set('bypass','*.studio.example');assert(!act('verify'));set('bypass','review.studio.example');break
  case 'restore':act('restore');assert(!act('verify'));act('snapshot',1);act('restore');break
  case 'camera':set('studio');set('meet');assert(!act('verify'));set('record');break
  case 'port':
   assert.equal(command('curl http://localhost:8080/health').code,7)
   assert.equal(command("printf 'port=8080\\nworkers=2\\nmode=development\\n' > config/service.conf").code,0)
   assert(!act('verify'))
   act('restart')
   assert.equal(command('curl http://localhost:8080/health').code,0);break
  case 'log':act('extract');assert(!act('verify'));set('level','ERROR');act('extract');break
  case 'storage':assert.equal(volumeUsed(s.shell),28);act('evict');assert.equal(volumeUsed(s.shell),10);break
 }
 assert.equal(act('verify'),true,t.id)
 assert(s.done&&s.checks.every(Boolean))
 assert(!act('verify'),'duplicate XP in '+t.id)
 roundtrip()
}
const wrongPC=JSON.parse(JSON.stringify(db))
wrongPC.vms.camera.app='invalid'
assert.throws(()=>parseBackup(JSON.stringify(wrongPC)))
console.log('Passed all 360 lesson views, 1,080 illustrated steps, 15 desktop tickets and v2 migration.')

