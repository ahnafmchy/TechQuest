// Core v2 acceptance tests. Exercise the same operations that a player can use.
for(const os of Object.keys(machines)){
 const s=vSh.seed(os),send=command=>vSh.run(s,command)
 const home=send('pwd').out.trim()
 assert(home.endsWith(s.user))
 assert(send('ls').out.includes('Documents'))
 assert(send('ls -la').out.includes('.config'))
 assert(send('cd Documents && pwd').out.includes('Documents'))
 assert(send('cat notes.txt | grep queue').out.includes('Check'))
 assert.equal(send("mkdir 'New folder' && cd 'New folder' && echo one > example && echo two >> example && tail -n 1 example").out,'two\n')
 assert.equal(send('cp example copy && mv copy new && cat new | wc -l').out,'2\n')
 assert.equal(send('rm new && cat new').code,1)
 assert.equal(send('cd /missing || echo retry').out.split('\n').at(-2),'retry')
 assert.equal(send('cd ~ && pwd').out.trim(),home)
 assert.equal(send('echo bad > /etc/hosts').code,1)
 assert.equal(send('unknowncommand').code,127)
 assert.equal(send('grep missing logs/app.log').code,1)
 assert.equal(send('cat logs/*.log | grep ERROR | wc -l').out,'3\n')
 assert.equal(send('echo "a | b"').out,'a | b\n')
 assert.equal(vSh.completeWord(s,'cd Doc'),'cd Documents/')
 assert.equal(send('clear').code,0);assert.equal(s.log.length,0)
 const disk=vSh.seed(os)
 for(const [i,order] of workOrders.entries()){
   assert(checkOrder(disk,i),order[0])
   for(const cmd of order[4].split('\n')){
     if(cmd.startsWith('Open the original'))vSh.put(disk,disk.home+'/config/service.conf',order[3])
     else{const result=vSh.run(disk,cmd);assert.equal(result.code,0,cmd+' '+result.out)}
   }
   assert.equal(checkOrder(disk,i),'',order[0])
 }
 db.machines[os]={shell:disk,input:'',order:0,done:[0,1]};roundtrip()
}
for(const q of quests.filter(q=>q.lab.type==='terminal')){
 const l=q.lab,d=draftFor(q)
 for(const step of l.steps){
   const n=d.history.length
   for(const src of ['pwd','ls','cd Documents','ls -la','cd ..']){
     d.input=src;const r=evaluateLab(l,d)
     assert(!r.advanced);assert.equal(d.history.length,n)
     assert.equal(r.code,0,src+' in '+q.id)
   }
   d.input=step[1][0];ok(evaluateLab(l,d).advanced)
 }
}
assert.equal(studios.length,12)
function solve(st,seed){
 let moves=[]
 const add=(...seq)=>{for(const m of seq){
   const model=st.simulate(seed,moves)
   assert((model.view+model.control).includes('data-act="sim '+m+'"'),st.track+' '+m+' '+moves)
   moves.push(m)
 }}
 switch(st.track){
  case 'systems':{
   let found=false
   for(let n=1;n<64;n++){
     const choice=seq(6,i=>'n'+i).filter((_,i)=>n&(1<<i))
     if(st.simulate(seed,choice).ok){add(...choice);found=true;break}
   }
   ok(found);break
  }
  case 'network':add('r1','r3','r4','r5');break
  case 'identity':for(let i=0;i<3;i++){const j=(seed+i)%3;add('a'+(4*i+(j?1:0)));if(j===2)add('a'+(4*i+2))}add('lift');break
  case 'support':add('d00','d11','d21','d30');break
  case 'scripting':add('p0','p1','p2','p3','p4','p5','p6');break
  case 'api':add('e0','e0','e0','e1','e2','e0','e1');break
  case 'mcp':add('m0','m1','m2','m4');break
  case 'ai':add('k0','k1');break
  case 'delivery':add('probe','reject');for(let j=0;j<3+seed%4;j++)add('scale','probe','retire');break
  case 'cloud':add('fence','catchup','promote','probe','route');break
  case 'data':add('l00','l11','l01','l10','c0','retry','l10','l11','c1');break
  case 'design':add('b3','b4','w1','w2','w3');for(let j=2;j<=3+seed%3;j++)add('t'+j);break
 }
 assert(!st.simulate(seed,[]).ok,st.track+' starts solved')
 const model=st.simulate(seed,moves)
 assert(model.ok,st.track+' seed '+seed+' '+JSON.stringify(model.criteria))
 return moves
}
for(const st of studios){
 for(let seed=1;seed<=60;seed++){
   const moves=solve(st,seed)
   db.studios[st.track]={seed,moves,won:true,hint:false}
 }
 roundtrip()
}
console.log('Passed 36 file tasks, 16 interleaved terminal scenarios and 720 visual simulation runs.')


// The two-year plan must account for every quest and project milestone once.
assert.equal(quests.length,360)
assert.equal(new Set(projects.map(p=>p.id)).size,18)
assert.equal(projects.length,18)
for(const t of tracks){
 assert.equal(t.list.length,30,t.id)
 assert.equal(t.list.filter(q=>q.lab.type==='case').length,20,t.id)
 assert.deepEqual([1,2,3,4].map(stage=>t.list.filter(q=>q.lab.type==='case'&&q.stage===stage).length),[4,5,6,5])
}
const planRows=seq(104,i=>weekData(i))
assert.equal(new Set(planRows.map(w=>w.prompt)).size,104)
assert.equal(planRows.filter(w=>!w.t).length,8)
assert.deepEqual(planRows.flatMap(w=>w.list.map(q=>q.id)).sort(),quests.map(q=>q.id).sort())
assert.deepEqual(planRows.filter(w=>w.t).map(w=>w.p.id+'/'+w.milestone).sort(),projects.flatMap(p=>p.milestones.map((_,j)=>p.id+'/'+j)).sort())
for(const w of planRows){
 db.plan.active=w.index
 const page=planView()
 ok(page.includes(esc(w.prompt)));assert(!page.includes('undefined'))
 if(w.p)ok(page.includes(esc(w.p.milestones[w.milestone].title)))
 db.plan.entries[w.index]={text:'<!artifacts> '+w.index,signed:true}
}
assert.equal(weeksDone(),104)
roundtrip()
const v1=empty()
v1.version=1
for(const k of ['plan','machines','studios','portfolio'])delete v1[k]
const prevQ=byId.get('disk-space')
v1.notes[prevQ.id]='Carry over this note.'
v1.drafts[prevQ.id]={history:['df -h ~'],input:'pwd',code:'',order:[],values:[]}
const restored=parseBackup(JSON.stringify(v1)),legacy=restored.drafts[prevQ.id]
assert.equal(restored.version,5)
assert.equal(restored.notes[prevQ.id],v1.notes[prevQ.id])
assert.equal(evaluateLab(prevQ.lab,legacy).out,'/Users/maya\n')
assert.equal(legacy.history.length,1)
assert.equal(legacy.shell.log.length,2)
const checkCtx=(id,input)=>{const q=byId.get(id),d={input,history:[]};return evaluateLab(q.lab,d)}
assert.equal(checkCtx('compare-dns','dig @10.20.0.53 status.example +short').out,'192.0.2.20\n')
assert.equal(checkCtx('api-read','curl https://desk.example/tickets/203').out[0],'{')
assert(checkCtx('disk-space','df -h ~ | head -n 1').out.includes('Filesystem'))
assert.equal(checkCtx('trace-handoff','grep -F trace=tx-910 gateway.log | wc -l').out,'1\n')
const winBox=vSh.seed('win'),ps=cmd=>vSh.run(winBox,cmd)
assert.equal(ps('New-Item -ItemType Directory -Path Test').code,0)
assert.equal(ps('Set-Content -Path Test/note.txt -Value "new line"').code,0)
assert.equal(ps('Add-Content -Path Test/note.txt -Value two').code,0)
assert.equal(ps('Get-Content "$env:USERPROFILE\\test\\note.txt"').out,'new line\ntwo\n')
assert.equal(ps('Select-String -Path Test/note.txt -Pattern TWO').out,'2:two\n')
assert.equal(ps('Get-Location').out,'C:\\Users\\Jordan\n')
assert.equal(vSh.run(vSh.seed('mac'),'ls Documents | wc -l').out,'2\n')
for(const q of quests.filter(q=>q.lab.type==='case')){
 const l=q.lab,c=caseStart(l)
 for(let i=0;i<3;i++){updateCase(c,'inspect',i);ok(caseMarkup(q,{incident:c}).includes(esc(l.inspect[i][1])))}
 for(let i=0;i<l.fix.length;i++)updateCase(c,'setControl',i,0)
 for(let i=0;i<l.fix.length;i++)for(const wrong of [1,2]){
   updateCase(c,'setControl',i,wrong);updateCase(c,'trial')
   assert(!c.ready&&!caseSuccess(c));ok(caseMarkup(q,{incident:c}).includes(md(l.fix[i][wrong+1][1])))
   updateCase(c,'setControl',i,0)
 }
 updateCase(c,'trial');ok(c.ready);ok(caseValid(l,c))
 for(const k of [1,2,0]){updateCase(c,'verifyChoice',k);assert.equal(caseSuccess(c),k===0)}
}
for(let stage=1;stage<=4;stage++){
 const s=db.shift=newShift(stage),act=(...args)=>shiftMove(s,...args)
 assert.equal(new Set(s.tickets.map(t=>byId.get(t.id).t.id)).size,3)
 for(const i of [0,1,2]){act('pickTicket',i);act('ackTicket')}
 for(const prio of [0,1,2]){
   act('pickTicket',s.tickets.findIndex(t=>t.priority===prio))
   const t=s.tickets[s.focus]
   assert(shiftView().includes('id="handoff"'))
   act('inspect',1);act('inspect',2);act('inspect',1)
   t.incident.choice.forEach((_,i)=>act('setControl',i,0))
   act('trial');act('verifyChoice',0)
   ok(act('run'));assert(!t.closed)
   t.note='handoff <test>';act('run')
   roundtrip()
 }
 assert(s.won);assert.equal(s.minute,33);assert.equal(shiftScore(s),100)
 ok(shiftReport(s).includes('handoff <test>'));ok(!shiftView().includes('handoff <test>'))
}
const slow=db.shift=newShift(2)
shiftMove(slow,'ackTicket')
const errTicket=slow.tickets[slow.focus]
errTicket.incident.choice.fill(1)
for(let i=0;i<18;i++)shiftMove(slow,'trial')
assert.equal(errTicket.errors,18);assert.equal(errTicket.incident.runs.length,12)
assert.equal(slow.minute,91);assert(!slow.won);roundtrip()
delete db.shift
console.log('Passed 104-week coverage, 96 milestones, v1 migration, command pipelines, all case alternatives and shift scoring.')

