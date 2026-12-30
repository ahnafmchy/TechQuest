// Course registry. Quest IDs also serve as stable keys in portable backups.
const tracks=[],quests=[],byId=new Map(),byTrack=new Map()
const stages=['','Beginner','Intermediate','Advanced','Expert']
const types={terminal:'Terminal',edit:'Code repair',json:'JSON editor',order:'Sequence',match:'Matching',fields:'Investigation'}
const symbols={terminal:'terminal',edit:'code',json:'braces',order:'list',match:'pair',fields:'search'}
const art=['systems','network','scripting','cloud','identity','support','api','mcp','ai','delivery','data','design']
const sequence=['systems','network','scripting','api','identity','support','data','delivery','cloud','mcp','ai','design']
const colors=['#50dbad','#90a1ff','#ffad57','#6acafc','#f59cce','#ff9385','#62e2ce','#c891ff','#ffbe74','#5dc3fc','#e69dfc','#9fbfff']
function track(id,title,desc,list){
  const pos=art.indexOf(id)
  const t={id,title,desc,list,pos,color:colors[pos]}
  byTrack.set(id,t);tracks.push(t)
  list.forEach((q,i)=>{
    if(byId.has(q.id)) throw Error('Duplicate quest '+q.id)
    Object.assign(q,{index:i,t,xp:[0,50,75,100,150][q.stage],minutes:4+q.stage*3+(q.lab.type==='edit'?3:0)})
    if(q.lab.type==='terminal')q.lab.questId=q.id
    byId.set(q.id,q);quests.push(q)
  })
}
const $=(s,p=document)=>p.querySelector(s)
const $$=(s,p=document)=>Array.from(p.querySelectorAll(s))
function esc(t){return String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function md(t){return esc(t).replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>').replace(/\n/g,'<br>')}
function shuffle(a){let b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
  if(b.length>1&&b.every((n,i)=>n===a[i])) b.push(b.shift());return b}
function day(offset=0,date=new Date()){
  let d=new Date(date);d.setDate(d.getDate()+offset)
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
const empty=()=>({version:5,entry:"",start:{},mobile:{},phones:{},chapters:{},welcomed:false,focus:'',levelStart:1,read:{},vms:{},plan:{active:0,entries:{}},machines:{},studios:{},name:'',goal:100,calm:false,big:false,avatar:1,current:'',done:{},review:{},stars:[],notes:{},drafts:{},days:{},labs:{},usedHelp:[],featured:[],portfolio:{},practice:{}})
const KEY='techquest.personal.5'
// A visit lasts for this document, across all hash routes.
let returningLearner=false
let db=empty(),storageOk=true,previous='',blocked=false,unreadable=false,route='',arg='',pending=null
function parseBackup(raw){
  if(raw.length>24000000)throw Error('Too large')
  const d=JSON.parse(raw,(k,v)=>['__proto__','constructor','prototype'].includes(k)?undefined:v)
  const object=o=>!!o&&typeof o==='object'&&!Array.isArray(o)
  const str=a=>typeof a==='string'
  const num=(v,max=1000000)=>Number.isInteger(v)&&v>=0&&v<=max
  const date=v=>str(v)&&/^\d{4}-\d\d-\d\d$/.test(v)
  function need(c){if(!c)throw Error('Invalid backup')}
  need(object(d)&&[1,2,3,4,5].includes(d.version)&&str(d.name)&&d.name.length<=40&&[50,100,150,250].includes(d.goal)&&num(d.avatar,5))
  if(d.version<3){
    d.welcomed=!!d.name.trim()
    d.focus=byId.get(d.current)?.t.id||d.featured?.[0]||''
    d.levelStart=1;d.read={};d.vms={}
  }
  if(d.version<4)d.chapters={}
  if(d.version<5)Object.assign(d,{entry:'',start:{},mobile:{},phones:{}})
  d.version=5
  need(['','start','mobile'].includes(d.entry))
  for(const [key,items] of [['start',startSteps],['mobile',mobileLessons],['phones',phoneCases]]){
    need(object(d[key])&&Object.entries(d[key]).every(([id,done])=>done===true&&items.some(item=>item.id===id)))
  }
  need(object(d.chapters)&&Object.entries(d.chapters).every(([id,value])=>byTrack.has(id)&&num(value,7)))
  need(typeof d.welcomed==='boolean'&&(!d.welcomed||d.name.trim())&&(d.focus===''||byTrack.has(d.focus))&&num(d.levelStart,4)&&d.levelStart>0)
  need(object(d.read)&&Object.entries(d.read).every(([id,dateRead])=>byId.has(id)&&date(dateRead)))
  need(object(d.vms))
  validateDesktops(d.vms)
  validatePlan(d)
  validateShift(d)
  validateMachines(d)
  validateStudios(d)
  // Early v1 profiles predate the project notebook.
  if(!Object.hasOwn(d,'portfolio'))d.portfolio={}
  need(typeof d.calm==='boolean'&&typeof d.big==='boolean')
  for(let k of ['stars','usedHelp','featured'])need(Array.isArray(d[k])&&d[k].every(x=>k==='featured'?byTrack.has(x):byId.has(x)))
  need(d.current===''||byId.has(d.current))
  for(let k of ['done','review','notes','drafts','days','labs','portfolio','practice']) need(object(d[k]))
  for(let [id,v] of Object.entries(d.done))need(byId.has(id)&&date(v)&&object(d.review[id]))
  for(let [id,v] of Object.entries(d.review))need(byId.has(id)&&d.done[id]&&object(v)&&date(v.due)&&num(v.box,6)&&num(v.count))
  for(let [id,v] of Object.entries(d.notes))need(byId.has(id)&&str(v))
  for(let [id,v] of Object.entries(d.days))need(date(id)&&object(v)&&['xp','quests','cards','labs'].every(k=>num(v[k])))
  for(let [id,v] of Object.entries(d.labs))need(/^[a-z0-9-]+$/.test(id)&&num(v))
  for(let [id,v] of Object.entries(d.drafts)){
    const q=byId.get(id);need(q&&object(v)&&str(v.code)&&str(v.input)&&Array.isArray(v.values)&&v.values.every(str))
    need(Array.isArray(v.history)&&v.history.every(str)&&v.history.length<=(q.lab.steps?.length||0))
    if(q.lab.type==='case')need(caseValid(q.lab,v.incident))
    if(q.lab.type==='terminal'){
      if(v.shell)need(vSh.valid(v.shell))
      need(v.history.every((cmd,i)=>q.lab.steps[i][1].some(x=>commandEqual(q.lab,x,cmd))))
      if(v.history.length===q.lab.steps.length)delete d.drafts[id]
    }
    const n=(q.lab.items||q.lab.pairs||q.lab.fields||[]).length
    need(v.values.length===n && Array.isArray(v.order)&&v.order.length===n&&new Set(v.order).size===n&&v.order.every(i=>num(i,n-1)))
  }
  validatePractice(d)
  validateProjects(d)
  return {...empty(),...d}
}
function loadProfile(){
  try{previous=localStorage.getItem(KEY)||'';if(previous)db=parseBackup(previous)
    else{
      const older=localStorage.getItem('techquest.personal.4')||localStorage.getItem('techquest.personal.3')||localStorage.getItem('techquest.personal.2')||localStorage.getItem('techquest.personal.1')
      if(older){try{db=parseBackup(older)}catch(error){toast('Previous profile needs a fresh JSON export. Import it in Settings.')}}
      save()
    }
  }catch(e){unreadable=!!previous;storageOk=false}
}
let writeTimer
function scheduleSave(){
  if(writeTimer)clearTimeout(writeTimer)
  writeTimer=setTimeout(save,180)
}
function flushSave(){if(writeTimer)save()}
function save(){
  if(writeTimer){clearTimeout(writeTimer);writeTimer=null}
  if(blocked||unreadable)return
  try{
    const current=localStorage.getItem(KEY)||''
    if(current!==previous){blocked=true;storageOk=false;warnStorage();return}
    const next=JSON.stringify(db);localStorage.setItem(KEY,next);previous=next;storageOk=true;if($('#storage'))$('#storage').hidden=true
  }catch(e){storageOk=false;warnStorage()}
}
function warnStorage(){
  let w=$('#storage');if(w){w.hidden=false;w.textContent=unreadable?'Saved data unreadable. Click to download the original, then use Settings to import or reset.':blocked?'Another tab changed your data. Click to export this session, then reload.':'Browser storage unavailable. Click to export before closing.';w.dataset.act=unreadable?'original':'export'}
}
const todayStats=()=>db.days[day()]||{xp:0,quests:0,cards:0,labs:0}
function award(xp,kind){
  const st=todayStats();st[kind]++;st.xp+=xp;db.days[day()]=st;save()
}
const total=()=>Object.values(db.days).reduce((n,d)=>n+d.xp,0)
const count=t=>t.list.filter(q=>db.done[q.id]).length
const doneCount=()=>Object.keys(db.done).length
const nextIn=t=>t.list.find(q=>!db.done[q.id]&&q.stage>=db.levelStart)||t.list.find(q=>!db.done[q.id])
const nextQuest=()=>byId.get(db.current)||(!doneCount()?byId.get('network-airtime'):null)||tracks.map(nextIn).find(Boolean)||quests[0]
const due=()=>quests.filter(q=>db.review[q.id]?.due<=day()).sort((a,b)=>db.review[a.id].due.localeCompare(db.review[b.id].due))
const levels=['Apprentice','Technician','Operator','Specialist','Engineer','Architect','Principal','Fellow']
function profile(){
  let xp=total(),level=1,target=250
  while(xp>=target){xp-=target;level++;target=Math.min(1000,target+50)}
  let streak=0;for(let i=db.days[day()]?0:-1;db.days[day(i)];i--)streak++
  return {xp,level,target,streak,rank:levels[Math.min(7,Math.floor((level-1)/3))]}
}
function complete(q){
  const first=!db.done[q.id]
  if(first){
    db.done[q.id]=day()
    db.review[q.id]={due:day(1),box:0,count:0}

  }
  delete db.drafts[q.id]
  const next=nextIn(q.t)||tracks.map(nextIn).find(Boolean)
  if(first||db.current===q.id)db.current=next?.id||''
  award(first?q.xp:0,'quests');return {first,next}
}
function gradeCard(q,g){
  const r=db.review[q.id],oldDue=r.due<=day()
  if(g==='again'){r.box=0;r.due=day()}
  else if(oldDue&&r.last!==day()){r.box=Math.min(6,r.box+(g==='easy'?2:1));r.due=day([1,2,4,8,16,30,60][r.box])}
  const earn=(oldDue||r.count===0)&&g!=='again'&&r.last!==day()
  if(g!=='again')r.last=day()
  r.count++;if(g!=='again'){if(r.due<=day())r.due=day(1);award(earn?10:0,'cards')}else save()
  return earn?10:0
}
function jsonEqual(a,b){
  if(a===b)return true
  if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false
  let keys=Object.keys(a)
  return keys.length===Object.keys(b).length&&keys.every(k=>Object.prototype.hasOwnProperty.call(b,k)&&jsonEqual(a[k],b[k]))
}
const pretty=t=>JSON.stringify(t,null,2)
const norm=s=>s.trim().replace(/\s+/g,' ')
function commandEqual(l,a,b){
  const insensitive=['PowerShell','pwsh'].includes(l.shell)
  return insensitive?norm(a).toLowerCase()===norm(b).toLowerCase():norm(a)===norm(b)
}
function draftFor(q){
  let l=q.lab,n=(l.items||l.pairs||l.fields||[]).length
  return db.drafts[q.id]||{...(l.type==='case'?{incident:caseStart(l)}:{}),history:[],input:'',code:l.type==='json'?pretty(l.start):l.type==='edit'?l.start:'',order:shuffle(Array.from({length:n},(_,i)=>i)),values:Array(n).fill('')}
}
function evaluateLab(l,d){
  let checks=[],message=''
  try{
    switch(l.type){
      case 'case':return {passed:caseSuccess(d.incident),message:'That check doesn’t demonstrate the requested outcome. Verify the original symptom and the constraints in the brief.'}
      case 'terminal':{
        const q=byId.get(l.questId)
        const shell=vSh.ensure(q,d)
        const result=vSh.run(shell,d.input,q,d)
        d.input=''
        return result
      }
      case 'edit':checks=l.checks.map(([label,re,hint])=>[re.test(d.code),label,hint]);break
      case 'json':{
        let val;try{val=JSON.parse(d.code)}catch(e){return {passed:false,checks:[],message:'Invalid JSON. '+e.message}}
        checks=[[jsonEqual(val,l.solution),'Expected document',l.hint]];break
      }
      case 'fields':checks=l.fields.map(([label,options,hint],i)=>[options.some(x=>norm(String(x)).toLowerCase()===norm(d.values[i]).toLowerCase()),label,hint]);break
      case 'order':checks=d.order.map((v,i)=>[v===i,'Step '+(i+1),l.hint]);break
      case 'match':checks=l.pairs.map(([term,val],i)=>[String(i)===d.values[i],term,l.hint]);break
    }
  }catch(e){message='Check the input length and format.'}
  return {checks,message,passed:!message&&checks.length>0&&checks.every(x=>x[0])}
}
