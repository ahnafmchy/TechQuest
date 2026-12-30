// Exercise the production event dispatcher and profile storage in a clean JS
// runtime. A minimal document stub checks routing, not layout or browser APIs.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const page=fs.readFileSync(path.resolve(__dirname,'../dist/index.html'),'utf8')
const js=page.split('<script>')[1].split('</script>')[0]
const profile=new Map()
const stored={getItem:key=>profile.get(key)||null,setItem:(key,x)=>profile.set(key,x)}
function session(hash,scenario){
  const actions={},els={}
  const el=key=>els[key]??={value:'',dataset:{},querySelector(){return null},querySelectorAll(){return []},focus(){},scrollIntoView(){},setAttribute(){},showModal(){this.open=true},close(){this.open=false}}
  const doc={
    body:{classList:{toggle(){},add(){},remove(){}}},
    addEventListener(name,fn){actions[name]=fn},querySelector:key=>el(key),querySelectorAll:()=>[]
  }
  const context={assert,console,TextEncoder,actions,el,document:doc,window:{innerWidth:1024,scrollTo(){},addEventListener(){}},navigator:{platform:'Linux'},location:{hash},localStorage:stored,setTimeout:()=>1,clearTimeout(){}}
  vm.runInNewContext(js+'\n'+scenario,context)
}
session('#home',`
  const open=hash=>{location.hash='#'+hash;routeChange()}
  assert(el('#shell').innerHTML.includes('Welcome to TechQuest'))
  assert.equal(db.name,'')
  assert.equal(crewNames[crewOrder[0]],'Robot')
  assert.equal(setup.avatar,crewOrder[0])
  assert.equal(db.avatar,setup.avatar)
  assert(el('#shell').innerHTML.includes('aria-pressed="true"'))
  el('#joinName').value='Ari'
  handle('join-avatar 4');handle('join-next')
  assert(el('#shell').innerHTML.includes('Try IT support'))
  for(const p of sequence){
    handle('join-path '+p)
    assert(el('#shell').innerHTML.includes(esc(pathPreview[p])))
  }
  handle('join-path network');handle('join-next');handle('join-goal 150');handle('join-next')
  assert(db.welcomed&&db.name==='Ari'&&db.avatar===4&&db.goal===150)
  assert(el('#shell').innerHTML.includes('Welcome, Ari'))
  handle('credits')
  assert(el('#modal').innerHTML.includes(creditData.creator))
  assert(Object.values(creditData.profiles).every(url=>el('#modal').innerHTML.includes(url)))
  handle('close')
  open('chapter/network');handle('book-finish 0')
  open('chapter/network/tour');handle('book-spot 1');handle('book-spot 2')
  assert.equal(bookStop,2);handle('book-finish 1')
  open('chapter/network/practice');handle('book-finish 2')
  assert.equal(guideCount('network'),3)
  assert.equal(total(),0)
  open('quest/zone-desk');handle('compass')
  assert(el('#modal').innerHTML.includes('Show a hint for this step'))
  handle('book-hint');assert(showHint);assert(!showAnswer)
  handle('clue');assert(showClue);assert(!showAnswer)
  assert(!db.usedHelp.length)
  open('learn/zone-desk')
  assert(el('#shell').innerHTML.includes('href="#paths" class="navitem active"'))
  assert(findQuests(lessonCards['zone-desk'][0])[0].id==='zone-desk')
  handle('edu-scene 2')
  assert(el('#walkthrough').innerHTML.includes('Step 3 of 3'))
  handle('edu-read zone-desk')
  assert(db.read['zone-desk'])
  open('shift')
  handle('shiftStart 4')
  for(let i=0;i<3;i++){handle('pickTicket '+i);handle('ackTicket')}
  for(let priority=0;priority<3;priority++){
    const idx=db.shift.tickets.findIndex(t=>t.priority===priority)
    handle('pickTicket '+idx)
    handle('inspect 1');handle('inspect 2')
    const ticket=db.shift.tickets[idx]
    actions.input({target:{id:'handoff',value:'Reviewed evidence '+idx}})
    ticket.incident.choice.forEach((v,i)=>handle('setControl '+i+' 0'))
    handle('trial');handle('verifyChoice 0');handle('run')
  }
  assert(el('#shell').innerHTML.includes('Shift complete'))
  assert.equal(total(),75)
  assert.equal(doneCount(),0)
  open('plan');handle('selectWeek 100')
  const w=weekData(100)
  open('project/'+w.p.id+'/'+w.milestone)
  assert(el('#shell').innerHTML.includes('class="panel milestone" open'))
  open('console/linux')
  const type=(id,value)=>{el('#'+id).value=value;actions.input({target:{id,value,dataset:{}}})}
  handle('desk-folder');el('#filePath').value='archive';handle('desk-save folder')
  const fsNow=()=>activeDesk().shell
  const pick=name=>handle('desk-open '+vSh.children(fsNow(),fsNow().cwd).findIndex(x=>vSh.name(x)===name))
  pick('Documents');pick('notes.txt')
  el('#filePath').value='notes.txt'
  handle('desk-copy')
  el('#copyDestination').value=fsNow().home+'/archive'
  handle('desk-save create');handle('desk-check')
  assert.equal(total(),100)
  type('cmd','pwd && ls && cat notes.txt');handle('run')
  assert(fsNow().log.at(-1)[2].includes('Team handoff'))
  open('studio/network')
  for(const key of ['r1','r3','r4','r5'])handle('sim '+key)
  handle('simtest')
  assert.equal(total(),160)
  open('quest/network-airtime')
  handle('inspect 1');handle('setControl 0 0');handle('setControl 1 0')
  handle('trial');handle('verifyChoice 0');handle('run')
  assert.equal(total(),230)
  assert.equal(doneCount(),1)
  assert(el('#shell').innerHTML.includes('Quest complete'))
  open('vm/port')
  assert(el('#shell').innerHTML.includes('href="#desktops" class="navitem active"'))
  handle('pc-open settings');handle('pc-config')
  el('#filePath').value='service.conf'
  el('#fileContent').value='port=8080\\nworkers=2\\nmode=development\\n'
  handle('desk-save edit')
  handle('pc-verify')
  assert(!db.vms.port.done)
  handle('pc-open terminal')
  type('cmd','systemctl restart desk.service')
  handle('run')
  assert.equal(db.vms.port.v.live,8080)
  handle('pc-verify');handle('pc-verify')
  assert(db.vms.port.done)
  assert.equal(total(),305)
  open('vm/voice');handle('pc-open settings');handle('pc-toggle access')
`)
session('#console/linux',`
  assert.equal(total(),305)
  assert.equal(guideCount('network'),3)
  assert.equal(db.vms.voice.v.access,true)
  assert(db.vms.port.done)
  assert(db.read['zone-desk'])
  assert(db.shift.won&&db.studios.network.won)
  assert.equal(activeDesk().done[0],0)
  assert(el('#shell').innerHTML.includes('Team handoff'))
  assert.equal(db.plan.active,100)
  assert.equal(doneCount(),1)
  assert.equal(db.review['network-airtime'].due,day(1))
  assert(storageOk)
`)
console.log('Passed dispatch, graphical file copy, session persistence, project links, shift, router and quest completion.')


// A completed step is still the first visit. A reopened, untouched profile is a return.
session('#home',`
 assert(el('#shell').innerHTML.includes('Welcome back, Ari'))
 handle('wipe')
 routeChange()
 assert(!db.welcomed&&!returningLearner)
 el('#joinName').value='Sam'
 handle('join-next');handle('join-path start');handle('join-next');handle('join-next')
 routeChange()
 assert(el('#shell').innerHTML.includes('Welcome, Sam'))
 assert(el('#shell').innerHTML.includes('Begin together'))
 assert.equal(total(),0)
`)
session('#home',`
 assert(el('#shell').innerHTML.includes('Welcome back, Sam'))
 assert.equal(total(),0)
 handle('wipe');routeChange()
 el('#joinName').value='Jo'
 handle('join-next');handle('join-path mobile');handle('join-next');handle('join-level 4');handle('join-next')
 routeChange()
 assert.equal(db.entry,'mobile')
 assert.equal(homeFocus().title,mobileLessons.find(t=>t.stage===4).title)
 const open=s=>{location.hash='#'+s;routeChange();assert(!el('#shell').innerHTML.includes('undefined'),s)}
 open('start');open('mobile');open('mobile/ios2');open('phones');open('phones/mdm1')
 open('progress');open('settings');open('paths');open('books');open('labs')
 award(25,'labs')
 open('home')
 assert(el('#shell').innerHTML.includes('Welcome, Jo'))
 assert(!el('#shell').innerHTML.includes('Welcome back'))
 handle('words')
 assert(el('#modal').innerHTML.includes('wordMatches'))
 handle('close')
 handle('search');globalResults('Android')
 assert(el('#resultsList').innerHTML.includes('mobile/'))
`)
session('#home',`
 assert(el('#shell').innerHTML.includes('Welcome back, Jo'))
 assert.equal(db.entry,'mobile')
 assert.equal(total(),25)
 assert(progress().includes('1 practice completion ·'))
 const openHelp=id=>{location.hash='#'+id;routeChange();handle('compass');return el('#modal').innerHTML}
 assert(openHelp('start/parts').includes('Give me a hint'))
 assert(openHelp('mobile/ios1').includes('Show a hint for this decision'))
 assert(!openHelp('mobile/ios1').includes('Continue my lesson'))
 assert(openHelp('phones/mdm1').includes('Show the next step'))
 phoneState('mdm1').done=true
 assert(!openHelp('phones/mdm1').includes('Show the next step'))
`)
console.log('Passed new and returning greetings with and without activity, reset, mobile routing and quick lookup.')
