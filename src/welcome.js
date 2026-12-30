// Profile setup is entirely local. No name or starting path is pre-filled.
const crewNames=['Headphones','Robot','Glasses','Space cat','Red hoodie','Inventor']
// Display order is separate from saved sprite IDs. Preserve earlier avatars.
const crewOrder=[1,0,2,3,4,5]
const easyPaths={start:'Start here',mobile:'Mobile devices',systems:'Operating systems',network:'Networking',scripting:'Scripting',api:'APIs & webhooks',identity:'Identity & access',support:'IT support',data:'Databases & SQL',delivery:'DevOps',cloud:'Cloud computing',mcp:'MCP & tools',ai:'AI engineering',design:'System design'}
const pathPreview={
 start:'Meet your guide. Learn what an app does, find a file and solve your first ticket together.',
 mobile:'Try an Android phone, an iPhone or the dashboard a team uses to manage devices.',
 systems:'Explore Windows, macOS and Linux. Learn to spot a full disk or a stopped service.',
 network:'Follow a request from your device to a server. Find out why a page won’t open.',
 scripting:'Use Python, Bash and PowerShell to turn repeated tasks into short scripts.',
 api:'Read the messages apps send each other. Fix a request and handle a retry.',
 identity:'Trace a sign-in and decide what each person should be able to access.',
 support:'Work through everyday tickets. Ask good questions, find the cause and explain your fix.',
 data:'Use SQL to find the right records, connect tables and check changes.',
 delivery:'Track changes in Git, package an app and roll back a bad release.',
 cloud:'Explore AWS and Azure. Decide where services run and how to recover them.',
 mcp:'See how an AI app discovers tools, requests work and handles errors.',
 ai:'Help an assistant find useful documents and check whether its answers hold up.',
 design:'Plan for busy periods, watch service health and respond to outages.'
}
const goals={50:'A little each day',100:'Steady progress',150:'A longer session',250:'A deep dive'}
const avatar=(a=db.avatar)=>`<span aria-hidden="true" class="avatar portrait" style="background-position:${a%3*50}% ${a>2?100:0}%"></span>`
const studioIcons=['monitor','pair','terminal','braces','sliders','help','layers','grid','compass','code','lamp','activity']
let setup=null
function startSetup(){
 return {step:0,name:db.name,avatar:db.welcomed?db.avatar:1,goal:db.goal,path:db.entry||db.focus,level:db.levelStart,returning:db.welcomed}
}
function welcome(){
 const w=setup??=startSetup(),step=w.step
 const switcher=(type,key,active,inner,c='')=>`<button type="button" data-act="join-${type} ${key}" class="joinPick ${active?'current':''} ${c}" aria-pressed="${active}">${inner}</button>`
 let content=''
 if(!step)content=`<h1>${w.returning?'Your profile':'Welcome to TechQuest'}<span class="accent">.</span></h1>
 <p>${w.returning?'Choose where to start next. Your previous work stays with you.':'Learn how technology works, then put it to the test on a virtual computer.'}</p>
 <label for="joinName">What should we call you?</label>
 <input autocomplete="off" id="joinName" maxlength="30" placeholder="Your name or nickname" value="${esc(w.name)}" aria-describedby="nameHint">
 <small id="nameHint" role="status"></small>
 <div class="joinLabel" id="avatarLabel">Choose an avatar</div>
 <div class="crew" role="group" aria-labelledby="avatarLabel">${crewOrder.map(i=>switcher('avatar',i,w.avatar===i,avatar(i)+'<span class="srOnly">'+crewNames[i]+'</span>')).join('')}</div>`
 if(step===1)content=`<h1>Where do you want to start?</h1><p>Pick one to begin. You can explore everything at any time.</p>
 <div class="pickPaths joinTopics">${switcher('path','start',w.path==='start',I('compass',19)+'I’m new to IT')}${switcher('path','mobile',w.path==='mobile',I('phone',19)+'Mobile devices')}${sequence.map((id,i)=>switcher('path',id,w.path===id,'<span style="color:'+byTrack.get(id).color+'">'+I(studioIcons[i],19)+'</span>'+easyPaths[id])).join('')}</div>
 <div class="pathPreview" aria-live="polite">${w.path?esc(pathPreview[w.path]):'Unsure where to start? '+btn('join-path support','Try IT support','textbtn accent')}</div>`
 if(step===2)content=`<h1>Set your pace<span class="accent">.</span></h1><p>${w.path==='start'?'Your first six steps are guided.':w.path==='mobile'?'Try the mobile lab at your own pace.':'We’ll suggest a lesson in '+easyPaths[w.path]+'.'} You can change this anytime.</p>
 <div ${w.path==='start'?'hidden':''}><div class="joinLabel">Starting level</div><div class="pickPaths">${stages.slice(1).map((v,i)=>switcher('level',i+1,w.level===i+1,I(w.level===i+1?'ok':'circle',17)+v)).join('')}</div>
 </div><div class="joinLabel">Daily goal</div><div class="pickPaths">${Object.keys(goals).map(n=>switcher('goal',n,w.goal===+n,'<b>'+n+' XP</b><small>'+goals[n]+'</small>','joinGoal')).join('')}</div>
 <small class="goalExplain">Earn experience points (XP) for solving problems and reviewing what you learned.</small>`
 return `<div class="welcomeBackdrop"><main id="content" tabindex="-1" class="enroll">
 <div class="academyArt" role="img" aria-label="An explorer arrives at a floating campus with a waterfall and a rooftop antenna.">${glimmers(15)}${companion()}</div>
 <div class="enrollArea"><div class="enrollInner">
 <div class="between introTop"><div class="brand flex">${logo}TechQuest</div>
 <div class="stepMeter" aria-label="Step ${step+1} of 3"><span>${step+1} / 3</span>${seq(3,i=>'<i class="'+(i<=step?'lit':'')+'"></i>').join('')}</div></div>
 ${content}
 <div class="joinActions">${step?btn('join-back',I('back',20),'soft','Previous step'):''}<button type="button" class="primary" data-act="join-next" ${step===1&&!w.path?'disabled':''}>${step<2?'Continue':w.returning?'Save preferences':'Enter TechQuest'}${I('arrow',20)}</button></div>
 ${w.returning?btn('join-exit','Cancel','textbtn joinImport'):!step?' <div class="joinRestore">Returning learner? '+btn('import','Import progress','textbtn accent')+'</div><input type="file" id="backup" accept=".json,application/json" hidden>':''}
 <button id="storage" hidden data-act="export"></button>
 <small class="privacy">${I('monitor',15)} Your progress stays in this browser.</small>
 <div class="joinFoot">${btn('motion',I(db.calm?'play':'activity',15)+(db.calm?'Enable motion':'Reduce motion'),'textbtn')}${btn('credits','Credits','textbtn')}</div>
 </div></div></main></div>`
}
function joinAction(op,a){
 if(op==='join-edit'){setup=startSetup();render();return}
 if(!setup)return
 const w=setup
 if(!w.step&&$('#joinName'))w.name=$('#joinName').value
 if(op==='join-exit'){setup=null;render();return}
 if(op==='join-next'){
   if(w.step===0&&!w.name.trim()){
     $('#nameHint').textContent='Enter a name or nickname to continue.'
     $('#joinName').focus();return
   }
   if(w.step===1&&!w.path)return
   if(w.step===2){
     const entry=['mobile','start'].includes(w.path)?w.path:''
     const track=entry==='mobile'?'systems':entry==='start'?'support':w.path
     if(entry==='start')w.level=1
     const t=byTrack.get(track)
     const begin=t.list.find(q=>q.stage===w.level&&!db.done[q.id])||nextIn(t)||t.list.find(q=>q.stage===w.level)
     const update=!w.returning||track!==db.focus||entry!==db.entry||w.level!==db.levelStart
     db.name=w.name.trim();db.welcomed=true;db.avatar=w.avatar;db.goal=w.goal;db.entry=entry;db.focus=track;db.levelStart=w.level
     if(update){
       db.current=begin.id;db.featured=[track,...db.featured.filter(x=>x!==track)].slice(0,3)
       if(!w.returning)db.plan.active=(w.level-1)*26+sequence.indexOf(track)
     }
     setup=null;save();go('home');return
   }
   w.step++;render();return
 }
 if(op==='join-back'){w.step--;render();return}
 const key=op.slice(5)
 if(['avatar','goal','level','path'].includes(key)){
   w[key]=key==='path'?a:+a
   render(true);$('[data-act="'+op+' '+a+'"]')?.focus({preventScroll:true})
 }
}

