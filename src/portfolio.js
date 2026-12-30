// Project evidence lives in the profile. Artifacts created outside the app
// stay on the learner's machine. Completion is explicitly self-assessed.
function projectState(p){
  return db.portfolio[p.id]||{checks:p.milestones.map(m=>m.rubric.map(()=>false)),notes:p.milestones.map(()=>''),response:'',completed:false}
}
function milestoneDone(v,i){return v.checks[i].every(Boolean)&&!!v.notes[i].trim()}
function readiness(v){return v.notes.filter((_,i)=>milestoneDone(v,i)).length}
function projectList(){
  return heading('Capstone projects','Build something across multiple sessions. Record evidence, test a change in requirements and export a project report.')+
  '<div class="pathgrid labs">'+projects.map((p,i)=>{
    const v=projectState(p),t=byTrack.get(p.path),n=readiness(v)
    return goBtn('project/'+p.id,tile(t)+`<div class="cardinner"><div class="between"><h3>${esc(p.title)}</h3>${I('right',17)}</div><p>${md(p.brief.split(/(?<=\.) /)[0])}</p><div class="between sub"><span>${esc(p.duration)}</span><span>${v.completed?'Completed':n+' / '+p.milestones.length+' milestones'}</span></div>${bar(n,p.milestones.length,t.color)}</div>`,'pathCard')
  }).join('')+'</div>'
}
function projectView(id,selected=-1){
  const p=projects.find(x=>x.id===id)
  if(!p)return projectList()
  const v=projectState(p),guided=Number.isInteger(selected)&&selected>=0&&selected<p.milestones.length
  const open=guided?selected:v.notes.findIndex((_,j)=>!milestoneDone(v,j))
  return (guided?back('plan','Study plan'):back('projects','Projects'))+`<div class="heading"><h1>${esc(p.title)}</h1><p>${md(p.brief)}</p></div>
  <div class="projectGrid"><section class="panel lesson">
  <div class="between"><div class="eyebrow">Project file</div><small>${esc(p.duration)}</small></div>
  <p>Work in a local test folder using the fictional inputs below. Keep your code and other artifacts there. Record how to reproduce each result here, without secrets or personal data.</p>
  <pre tabindex="0">${esc(p.evidence)}</pre>
  ${btn('fixture',I('download',16)+'Save inputs','soft')}
  <h3>Suggested preparation</h3>
  ${p.requires.map(id=>questRow(byId.get(id))).join('')}
  </section><section>
  <div class="panel projectSummary"><div id="projectStatus">${projectStatus(v)}</div></div>
  ${p.milestones.map((m,i)=>`<details class="panel milestone" ${i===open?'open':''}><summary><span class="num">${i+1}</span>${esc(m.title)}</summary>
  <p>${md(m.task)}</p><div class="hint">${md(m.proof)}</div>
  ${m.rubric.map((t,j)=>`<label class="criterion"><input type="checkbox" data-criterion="${i} ${j}" ${v.checks[i][j]?'checked':''}>${esc(t)}</label>`).join('')}
  <label>Evidence<textarea data-milestone="${i}" rows="4" maxlength="6000" placeholder="File names, tests, observed results and decisions...">${esc(v.notes[i])}</textarea></label></details>`).join('')}
  <div class="panel change"><div class="eyebrow">${I('activity')} Change request</div><p>${md(p.twist)}</p>
  <label>Your response<textarea data-milestone="response" rows="5" maxlength="6000" placeholder="How does this affect your design? What would you test next?">${esc(v.response)}</textarea></label>
  <details><summary>Compare with the review guide</summary><p>${md(p.review)}</p></details>
  <p><small>Self-assessed. To finish, check all criteria, record evidence for each milestone and answer the change request. You can revise your report later.</small></p>
  <div class="actions">${v.completed?'<span class="success">'+I('ok',17)+' Completed</span>':btn('signoff','Complete project','primary')}${btn('portfolio',I('download',16)+'Export report')}</div></div>
  </section></div>`
}
function projectStatus(v){const n=readiness(v);return `<div class="between"><strong>${n} / ${v.notes.length} milestones</strong><small class="${v.completed?'success':''}">${v.completed?'Completed':v.response.trim()?'Response recorded':'In progress'}</small></div>${bar(n,v.notes.length)}`}
function projectInput(el){
  const p=projects.find(x=>x.id===arg)
  if(!p)return
  const v=projectState(p),key=el.dataset.milestone
  if(el.dataset.criterion){const [i,j]=el.dataset.criterion.split(' ');v.checks[i][j]=el.checked}
  else if(key==='response')v.response=el.value
  else if(key!==undefined)v.notes[key]=el.value
  else return
  db.portfolio[arg]=v;scheduleSave()
  $('#projectStatus').innerHTML=projectStatus(v)
}
function projectReport(p,v){
  const indent=s=>s.trim().split('\n').map(line=>'    '+line).join('\n')
  return ['# '+p.title,'TechQuest · '+day()+' · '+(v.completed?'Self-assessed on '+v.completed:'Draft'),p.brief,'## Scenario data',indent(p.evidence),...p.milestones.flatMap((m,i)=>['## '+(i+1)+'. '+m.title,m.task,m.proof,m.rubric.map((x,j)=>'- ['+(v.checks[i][j]?'x':' ')+'] '+x).join('\n'),'### Evidence',indent(v.notes[i]||'Pending')]),'## Change request',p.twist,indent(v.response||'Pending'),'## Review guide',p.review].join('\n\n')+'\n'
}
function projectAction(op){
  const p=projects.find(x=>x.id===arg)
  if(!p)return
  const v=projectState(p)
  if(op==='fixture')download(arg+'-inputs.txt',p.evidence,'text/plain')
  if(op==='portfolio')download(arg+'-report.md',projectReport(p,v),'text/markdown')
  if(op==='signoff'&&!v.completed){
    if(readiness(v)!==p.milestones.length||!v.response.trim()){toast('Finish every criterion and evidence field, including the change request.');return}
    v.completed=day();db.portfolio[arg]=v
    const st=todayStats();db.days[day()]=st;save();render();toast('Project completed. Your report is ready to export.')
  }
}
function validateProjects(d){
  for(const [id,v] of Object.entries(d.portfolio)){
    const p=projects.find(x=>x.id===id)
    const str=s=>typeof s==='string'&&s.length<=6000
    const valid=p&&v&&str(v.response)&&(v.completed===false||typeof v.completed==='string'&&/^\d{4}-\d\d-\d\d$/.test(v.completed))&&
      Array.isArray(v.notes)&&v.notes.length===p.milestones.length&&v.notes.every(str)&&Array.isArray(v.checks)&&v.checks.length===p.milestones.length&&
      v.checks.every((c,i)=>Array.isArray(c)&&c.length===p.milestones[i].rubric.length&&c.every(x=>typeof x==='boolean'))
    if(!valid)throw Error('Invalid portfolio')
  }
}
