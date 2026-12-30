// Hints stay local. Reading advice must never grade a draft, execute a
// terminal command, or count as revealing an answer.
{
  const profileBefore=db
  db=empty()
  const formats=new Set()
  let terminalSteps=0
  for(const q of quests){
    const l=q.lab,d=draftFor(q)
    formats.add(l.type)
    resetHelp()
    const originalDraft=JSON.stringify(d)
    const closed=coachPanel(q,d)
    assert(closed.includes('Need a hint?')&&!closed.includes('Show solution'),q.id)
    showHint=true
    const plan=coachPlan(q,d)
    const first=coachPanel(q,d)
    assert(plan.title&&plan.nudge&&plan.cta&&plan.clue,q.id)
    assert(first.includes(md(plan.nudge))&&first.includes('data-act="clue"'),q.id)
    assert(!first.includes('data-act="reveal"')&&!first.includes('class="coachAnswer"'),q.id)
    showClue=true
    const second=coachPanel(q,d)
    assert(second.includes(md(plan.clue))&&second.includes('Show solution'),q.id)
    assert(!second.includes('class="coachAnswer"'),q.id)
    showAnswer=true
    assert(coachPanel(q,d).includes(esc(solutionFor(l,d))),q.id)
    assert.equal(JSON.stringify(d),originalDraft,q.id)
    resetHelp()
    if(l.type==='terminal'){
      assert.equal(shellNudges[q.id].length,l.steps.length,q.id)
      for(const [i,row] of l.steps.entries()){
        const before=JSON.stringify(d)
        assert.equal(coachPlan(q,d).nudge,shellNudges[q.id][i])
        assert.equal(coachPlan(q,d).clue,row[3])
        assert.equal(JSON.stringify(d),before)
        d.input=row[1][0]
        assert(evaluateLab(l,d).advanced,q.id)
        terminalSteps++
      }
      continue
    }
    if(l.type==='case'){
      assert(!caseMarkup(q,d,true).includes('coachPanel'))
      const c=d.incident
      assert.equal(coachPlan(q,d).inspect,1)
      updateCase(c,'inspect',1)
      assert.equal(coachPlan(q,d).inspect,2)
      updateCase(c,'inspect',2)
      assert(coachPlan(q,d).target.includes('setControl 0'))
      c.choice.fill(0)
      assert(coachPlan(q,d).target.includes('trial'))
      c.choice[1]=2
      updateCase(c,'trial')
      assert.equal(coachPlan(q,d).nudge,l.fix[1][3][1])
      updateCase(c,'setControl',1,0)
      updateCase(c,'trial')
      assert(c.ready)
      assert(coachPlan(q,d).target.includes('verification'))
      assert.equal(solutionFor(l,d),l.verify[0])
      updateCase(c,'setControl',1,0)
      assert(c.ready,'Reselecting a tested value should keep the test valid')
      continue
    }
    labResult=evaluateLab(l,d)
    assert(questFeedback(q,d).length>0,q.id)
    if(l.type==='order')d.order.sort((a,b)=>a-b)
    if(l.type==='match'){
      d.values[0]=d.values[1]='0'
      assert(coachPlan(q,d).nudge.includes('also in row 1'))
      d.values=l.pairs.map((_,i)=>String(i))
    }
    if(l.type==='fields'){
      d.values[0]=String(l.fields[0][1][0])
      if(l.fields.length>1)assert.equal(coachPlan(q,d).target,'[data-value="1"]')
      d.values=l.fields.map(row=>String(row[1][0]))
    }
    if(l.type==='edit'){
      assert.equal(patchNudges[q.id].length,l.checks.length,q.id)
      assert(patchNudges[q.id].every(t=>t.length>30))
      d.code=l.solution
    }
    if(l.type==='json')d.code=pretty(l.solution)
    assert.equal(coachPlan(q,d).title,'Ready to check',q.id)
  }
  assert.equal(formats.size,7)
  assert.equal(db.usedHelp.length,0)
  assert.equal(total(),0)
  assert(coachJSON('{"x":["1"]}',{x:[1]}).title.includes('$.x[0]'))
  assert(coachJSON('{"x":1,}',{x:1}).title.includes('syntax'))
  assert(coachJSON('{"x":[1]}',{x:[1,2]}).title.includes('list'))
  assert(coachJSON('{"x":1}',{x:1,y:null}).title.includes('missing'))
  assert(coachJSON('{"x":null}',{}).title.includes('Extra'))
  assert(!coachJSON('{"y":[null],"x":1}',{x:1,y:[null]}))
  db=profileBefore
  resetHelp()
  console.log('Passed progressive hints across all '+quests.length+' quests, '+terminalSteps+' terminal steps, case retries and JSON diagnostics.')
}
