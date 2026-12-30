finalizeCourse()
tracks.sort((a,b)=>sequence.indexOf(a.id)-sequence.indexOf(b.id))
quests.sort((a,b)=>tracks.indexOf(a.t)-tracks.indexOf(b.t)||a.index-b.index)
const stats={}
const original=empty();delete original.portfolio
original.notes['disk-space']='Keep this note'
assert.equal(parseBackup(JSON.stringify(original)).notes['disk-space'],'Keep this note')
assert(projects.length>=6)
assert.equal(tracks.length,12)
assert(quests.length>=120)
assert.equal(quests.length,byId.size)
assert.equal(byTrack.size,tracks.length)
const ok=x=>assert.equal(Boolean(x),true)
const roundtrip=()=>{const json=JSON.stringify(db);assert.equal(JSON.stringify(parseBackup(json)),json)}
for(const t of tracks){
  ok(t.pos>=0);ok(t.list.length>=10);ok(pathView(t).includes(esc(t.title)))
  for(let n=1;n<=4;n++)ok(t.list.some(q=>q.stage===n))
}
for(const q of quests){
  const l=q.lab,d=draftFor(q),kind=l.type
  stats[kind]=(stats[kind]||0)+1
  assert.match(q.id,/^[a-z0-9-]+$/)
  ok(q.recall.length===2&&q.lesson.length>=2&&q.lesson.every(x=>x.includes('|')))
  ok(q.brief&&q.debrief&&q.ref&&/^https:\/\//.test(q.ref[1]))
  ok(article(q).includes(esc(q.title)));ok(questView(q).includes('lab'))
  db.drafts[q.id]=d
  assert(!evaluateLab(l,d).passed,'Starter already passes '+q.id)
  ok(hintFor(l,d));ok(solutionFor(l,d));ok(labMarkup(q,d))
  if(kind==='terminal'){
    for(const [i,step] of l.steps.entries()){
      assert(step[1].length>0&&typeof step[2]==='string'&&step[3],q.id)
      for(const input of step[1])ok(evaluateLab(l,{history:d.history.slice(),input}).advanced)
      d.input=step[1][0]
      const r=evaluateLab(l,d)
      assert.equal(r.passed,i===l.steps.length-1,q.id)
      if(!r.passed)roundtrip()
    }
  }else{
    if(kind==='case'){
      assert.equal(l.inspect.length,3,q.id);assert.equal(l.verify.length,3,q.id)
      ok(l.fix.length>=2);assert.equal(new Set(l.verify).size,3,q.id)
      for(const row of l.fix){assert.equal(row.length,4,q.id);ok(row[2][1]&&row[3][1]);assert.equal(new Set([row[1],row[2][0],row[3][0]]).size,3,q.id)}
      d.incident.choice.fill(0);d.incident.test=0;d.incident.ready=true
    }
    if(kind==='edit'){d.code=l.solution;ok(l.checks.every(x=>!x[1].global))}
    if(kind==='json'){d.code='[{';ok(evaluateLab(l,d).message);d.code=pretty(l.solution)}
    if(kind==='order'){d.order.sort((a,b)=>a-b);assert.equal(new Set(l.items).size,l.items.length)}
    if(kind==='match'){d.values=l.pairs.map((_,i)=>String(i));assert.equal(new Set(l.pairs.map(x=>x[1])).size,l.pairs.length)}
    if(kind==='fields')d.values=l.fields.map(x=>String(x[1][0]))
    assert(evaluateLab(l,d).passed,'Solution rejected '+q.id)
  }
  const before=total()
  ok(complete(q).first);assert.equal(total(),before+q.xp)
  ok(!complete(q).first);assert.equal(total(),before+q.xp)
  assert.equal(gradeCard(q,'good'),10)
  const r=db.review[q.id]
  assert.equal(r.due,day(1));assert.equal(gradeCard(q,'easy'),0);assert.equal(r.box,0)
  r.due=day();r.last=day(-1)
  assert.equal(gradeCard(q,'good'),10);assert.equal(r.due,day(2))
  gradeCard(q,'again');assert.equal(r.due,day())
  gradeCard(q,'easy');assert.equal(r.due,day(1))
  roundtrip()
}
console.log('Quest types',stats,'· quests',doneCount(),'· total estimated minutes',quests.reduce((a,q)=>a+q.minutes,0))
ok(!due().length);ok(doneCount()===quests.length)
ok(jsonEqual({a:1,b:[2]},{b:[2],a:1}));ok(!jsonEqual([1,2],[2,1]))
ok(!jsonEqual([1],{'0':1}));ok(!jsonEqual({a:1},{a:'1'}))
assert.throws(()=>parseBackup('{}'));assert.throws(()=>parseBackup('malformed'))
const command=quests.find(q=>q.lab.type==='terminal')
const bad=draftFor(command);bad.history=['invalid'];db.drafts[command.id]=bad
assert.throws(()=>parseBackup(JSON.stringify(db)))
bad.history=command.lab.steps.map(s=>s[1][0])
ok(!parseBackup(JSON.stringify(db)).drafts[command.id])
delete db.drafts[command.id]
db.name='<img onerror=bad>';ok(!topbar().includes('<img'))
for(const fn of [nav,home,paths,guide,progress,reviewView,labList,projectList]){
 const markup=fn();assert(!markup.includes('undefined'),fn.name)
}
for(const p of projects){
  ok(p.requires.every(id=>byId.has(id)));ok(p.milestones.length>=4);ok(projectView(p.id))
  const v=projectState(p)
  assert.equal(readiness(v),0)
  v.notes.fill('Test evidence');v.checks.forEach(row=>row.fill(true))
  assert.equal(readiness(v),p.milestones.length);db.portfolio[p.id]=v
  ok(projectReport(p,v).includes('Test evidence'))
}
roundtrip()
for(const id of Object.keys(modes)){ok(sandbox(id));roundtrip()}
for(let i=0;i<incidents.length;i++){
  const s=incidentStart(i),c=incidents[i]
  const repair=c.repairs.findIndex(x=>x[2].length&&x[3])
  incidentAction(s,'ack')
  for(const clue of c.repairs[repair][2])incidentAction(s,'check',clue)
  incidentAction(s,'repair',repair);incidentAction(s,'verify')
  assert.equal(s.points,75);db.practice.incident=s;roundtrip()
}
const api=restStart()
function req(method,path,status,body='',etag=''){
  Object.assign(api,{method,path,body,etag})
  sendRequest(api);assert(api.response.startsWith('HTTP '+status),api.response)
}
req('GET','/tickets',200);req('POST','/tickets',400,'{')
req('POST','/tickets',422,'{}');req('POST','/tickets',201,'{"title":"VPN timeout"}')
req('GET','/tickets/2',200);req('PATCH','/tickets/2',428,'{}')
req('PATCH','/tickets/2',412,'{}','"0"')
req('PATCH','/tickets/2',200,'{"status":"closed"}','"1"')
req('GET','/tickets/2',200);ok(api.won);db.practice.rest=api;roundtrip()
for(let i=0;i<benchmarks.length;i++)for(const weight of [1,2,5,10,20]){
  const s={i,query:benchmarks[i][2],k:2,weight}
  assert.equal(retrieve(s).hits,2,JSON.stringify(s))
}
assert.equal(subnetCalc({ip:'10.10.66.120',prefix:21}).join(' '),'10.10.64.0 10.10.71.255 255.255.248.0 2046')
for(let i=0;i<2000;i++){
  const s=subnetStart();s.answers=subnetCalc(s)
  ok(!s.answers.includes(s.ip));ok(Number(s.answers[3])===2**(32-s.prefix)-2)
}
for(let i=0;i<200;i++){
  const s=capacityStart();let feasible=false
  for(let nodes=2;nodes<=14;nodes++)for(let storage=1;storage<=10;storage++)for(let cache=0;cache<=2;cache++){
    const r=capacityStats({...s,nodes,storage,cache});if(r.app&&r.db&&r.money)feasible=true
  }
  ok(feasible)
}
console.log('Passed course, portfolio, progression, simulation and backup regression checks.')
