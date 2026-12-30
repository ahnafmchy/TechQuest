// Each ticket has a self-contained model. Application state, logs and files
// share the same machine. Desktop tools can never reach a host process.
const virtualTickets=[
 {id:'print',os:'win',title:'The silent label printer',quest:'print-queue',app:'Print manager',icon:'list',test:'Send a test label',url:'Warehouse · Label 4',
  brief:'The packing desk can’t print. Restore the label service after a reboot and send one new label to Label 4. Leave the five waiting jobs in place.',
  events:['08:40 · Power restored at packing desk','08:42 · Print Spooler did not start. Startup set to Manual.','08:44 · Five labels remain on hold. No printer fault.'],
  hint:'Open Print manager. Starting the spooler fixes the current session. Set its startup mode for the next reboot too. Check the selected printer.',
  fields:[['mode','Spooler startup','Manual','Automatic','Disabled'],['printer','Test destination','Office PDF','Label 4','Desk 3'],['running','Print Spooler',false]],
  check:v=>[[v.running,'Spooler running'],[v.mode==='Automatic','Survives reboot'],[v.printer==='Label 4','Correct printer']],
  result:'The barcode is readable. All five held jobs are still queued.',next:'voice'},
 {id:'voice',os:'win',title:'The call with no sound',quest:'support-mic',app:'Sound settings',icon:'chart',test:'Record a sample',url:'Call app · Input test',
  brief:'The USB headset works on another PC. Restore this call app’s mic input with the headset. Keep the built-in room microphone out of the call.',
  events:['09:01 · USB headset connected','09:02 · Playback on USB headset passed','09:04 · Call app requested audio. Microphone access denied.'],
  hint:'Check the recording device, privacy permission and mute switch. Playback only tests the speakers.',
  fields:[['source','Input device','Room microphone','USB headset','Virtual cable'],['access','Microphone access for Call',false],['muted','Mute input',true]],
  check:v=>[[v.access,'App has permission'],[!v.muted,'Input live'],[v.source==='USB headset','Headset selected']],
  result:'The test recording plays clearly on the USB headset.',next:'dns'},
 {id:'dns',os:'win',title:'The missing intranet',quest:'split-dns',app:'Network settings',icon:'network',test:'Load the portal',url:'https://team.office.example',
  brief:'The office portal stopped loading. Public websites work. Use the DNS server supplied by the office network. Clear any old lookup after changing servers.',
  events:['10:05 · Office DHCP supplied DNS 10.20.0.53','10:07 · Manual override active. Old resolver returned name not found.','10:08 · Negative answer cached for this exercise.'],
  hint:'DNS looks up names. Set the adapter to use the office settings, then clear the cached answer. An early retry can save the wrong answer again.',
  fields:[['dns','DNS source','Manual · 192.0.2.53','Automatic · office DHCP','Manual · 192.0.2.54']],
  check:v=>[[v.dns.startsWith('Automatic'),'Office resolver selected'],[v.cache!=='miss','No stale lookup']],
  result:'team.office.example resolved to 10.20.1.8. The team calendar is visible.',next:'contrast'},
 {id:'contrast',os:'win',title:'The warning nobody sees',quest:'support-contrast',app:'Display studio',icon:'alert',test:'Check both themes',url:'Dispatch · Accessibility check',
  brief:'The dispatch app has a pale warning on its day and night screens. Meet the team’s 5:1 text contrast target in both themes and explain the error in words.',
  events:['10:20 · A color dot is the only sign that a label failed','10:24 · Day and night modes have separate text colors','10:27 · Design policy requires a ratio of at least 5:1 against each background'],
  hint:'Try a darker ink on the light card and a lighter ink on the dark card. Read both meters. Add a written status so the message still makes sense without color.',
  fields:[['dayInk','Day text','Pewter','Ink','Indigo','Amber','Snow'],['nightInk','Night text','Indigo','Ink','Pewter','Amber','Snow'],['words','Describe the error in words',false]],
  check:v=>[[pcContrast(v.dayInk,'Snow')>=5,'Day theme meets 5:1'],[pcContrast(v.nightInk,'Ink')>=5,'Night theme meets 5:1'],[v.words,'Warning explained in words']],
  result:'Both messages pass the team’s target. A written reason also tells the operator what to fix, even when the dot is hard to see.',next:'share'},
 {id:'share',os:'win',title:'A read-only packing list',quest:'share-permissions',app:'Folder access',icon:'team',test:'Test three accounts',url:'Dispatch · Packing lists',
  brief:'Set the minimum access at both the network share and the folder on disk. Dispatch needs to edit packing lists. Audit can read only. Trainees must have no grants.',
  events:['10:33 · Dispatch can save a file locally but gets an error over the network','10:36 · Audit edited a file during a permissions check','10:39 · Each test account belongs to just one group. This lab has no other grants, inheritance or deny rules.'],
  hint:'A remote edit needs Change at the share and Modify on disk. Read at both layers lets Audit open a list without changing it. Remove both grants for Trainees.',
  fields:[['deskS','Dispatch share','Read','Change','None'],['deskD','Dispatch disk','Modify','Read','None'],['auditS','Audit share','Change','Read','None'],['auditD','Audit disk','Modify','Read','None'],['internS','Trainees share','Read','Change','None'],['internD','Trainees disk','None','Read','Modify']],
  check:v=>[[pcAccess(v,'desk')===2,'Dispatch can edit locally and remotely'],[v.auditS==='Read'&&v.auditD==='Read','Audit has read access only at both layers'],[v.internS==='None'&&v.internD==='None','Trainees have no grants at either layer']],
  result:'Dispatch saved a packing list over the network. Audit opened the same file and a write failed as expected. Trainees could not open it. Checking both layers prevents an unnecessary grant from becoming a problem later.',next:'proxy'},
 {id:'proxy',os:'mac',title:'A review that won’t load',quest:'proxy-boundary',app:'Proxy settings',icon:'globe',test:'Open both pages',url:'https://review.studio.example',
  brief:'The studio review page is local. Only review.studio.example should skip the company proxy. All other sites must keep using it.',
  events:['11:01 · Outside sites load through relay.studio.example','11:02 · Review page sent to proxy. Host not reachable.','11:03 · Local studio address responds on direct connection.'],
  hint:'A bypass tells the browser where it can connect directly. Add just the exact hostname, without the URL scheme or a wildcard.',
  fields:[['relay','Use the company proxy',true],['bypass','Bypass for this host','']],
  check:v=>[[v.relay,'Proxy still enabled'],[v.bypass.trim().toLowerCase()==='review.studio.example','Only the review host bypasses the proxy']],
  result:'The proof loaded directly. The external supplier page used the proxy.',next:'restore'},
 {id:'restore',os:'mac',title:'Recover the design brief',quest:'systems-restore',app:'Snapshots',icon:'folder',test:'Compare files',url:'File review · Project Iris',
  brief:'A designer lost the approved brief. Recover the approved version as Documents/brief.txt. Keep the draft and all backup files untouched.',
  events:['11:15 · Draft created at Documents/draft.txt','11:32 · Approved revision stored in Backups/brief-v2.txt','11:41 · Desktop shortcut to the approved brief broken.'],
  hint:'Open Snapshots and select the approved revision, then restore a copy. You can also use Files → Backups → brief-v2.txt → Save a copy and set the destination and name.',
  fields:[],
  check:(v,s)=>[[vmFile(s,'Documents/brief.txt')===restoreData[1],'Approved text restored'],[vmFile(s,'Documents/draft.txt')===restoreData[0],'Draft unchanged'],[restoreData.every((data,i)=>vmFile(s,'Backups/brief-v'+(i+1)+'.txt')===data),'Both backups intact']],
  result:'The restored brief matches the approved revision. The draft and both backups are intact.',next:'camera'},
 {id:'camera',os:'mac',title:'A black camera preview',quest:'support-camera',app:'Camera privacy',icon:'lock',test:'Start preview',url:'Video call · Camera test',
  brief:'The meeting app needs the USB camera. Stop the existing recording session and allow only Meet to use the camera. Keep access off for Studio.',
  events:['13:20 · Studio started an exclusive camera session','13:21 · Meet denied camera permission','13:22 · USB camera online. Hardware check passed.'],
  hint:'Stop the active session. In this model a permission change affects the next launch, so also close Studio’s current session.',
  fields:[['studio','Allow Studio',true],['meet','Allow Meet',false],['record','Studio recording session',true]],
  check:v=>[[!v.record,'Camera released'],[v.meet,'Meet has permission'],[!v.studio,'Studio access off']],
  result:'The USB camera is streaming to Meet. Studio is closed and cannot reopen the device.',next:'keys'},
 {id:'keys',os:'mac',title:'The wandering Y key',quest:'systems-layout',app:'Input sources',icon:'app',test:'Check both documents',url:'Studio · Keyboard check',
  brief:'The same key types different letters in two documents. Use one U.S. layout across both, keep German available, then tap the Y key in each document to verify your change.',
  events:['13:32 · Brief last used the U.S. layout','13:34 · Captions last used the German layout','13:36 · The input source follows the active document. The key marked Y types Z in Captions.'],
  hint:'Turn off automatic switching. Select U.S. as the shared input source. Tap Y in Brief, switch to Captions and tap Y again. Changing the layout clears old samples.',
  fields:[['doc','Active document','Brief','Captions'],['perDoc','Switch layout with document',true],['layout','Current layout','U.S.','German'],['briefLayout','Brief layout','U.S.','German'],['captionsLayout','Captions layout','German','U.S.'],['briefKey','Brief sample','—','Y','Z'],['captionsKey','Captions sample','—','Y','Z']],
  check:v=>[[!v.perDoc,'Layout stays fixed across documents'],[v.layout==='U.S.','U.S. input source active'],[v.briefKey==='Y','Brief produces Y'],[v.captionsKey==='Y','Captions produces Y']],
  result:'Both documents produce Y at the same key position. German is still available for deliberate switching. The document preference explained why the hardware passed its test.',next:'excerpt'},
 {id:'excerpt',os:'mac',title:'Share just the error codes',quest:'log-allowlist',app:'Report builder',icon:'file',test:'Inspect saved report',url:'Studio · Local attachment review',
  brief:'Prepare Documents/support.csv for a vendor. Include only ERROR rows from logs/render.csv in original order. Keep the time and code columns with their headers. Leave the original intact.',
  events:['13:45 · Render preview failed twice','13:47 · Vendor approved only time and code for error events','13:49 · The raw export also includes internal project names and file paths. No attachment has been sent.'],
  hint:'Select ERROR. Leave time and code on, then turn off every other column. Save the report after editing the preview. Open Documents in Files to inspect the saved copy.',
  fields:[['severity','Include events','All','ERROR','WARN'],...['time','level','code','project','path'].map(key=>[key,key,true])],
  check:(v,s)=>pcReportChecks(s),
  result:'The local copy includes both failures, in order, without internal paths or project names. Choosing a small list of allowed fields also keeps future columns out of this export. Nothing was sent.',next:'port'},
 {id:'port',os:'linux',title:'The dashboard is down',quest:'systemd-dropin',app:'Service manager',icon:'server',test:'Send GET /health',url:'http://localhost:8080/health',
  brief:'The gateway expects the desk worker on port 8080. Find the service configuration, correct the port without changing the other settings, and make the running service pick up the change.',
  events:['14:10 · Running desk.service loaded port 8000','14:12 · Gateway target 127.0.0.1:8080 refused the connection','14:13 · Config path ~/config/service.conf. File loads at service start.'],
  hint:'In Files, edit config/service.conf. Change only the port and save. Use Service manager to restart desk.service, then run the health check.',
  fields:[],
  check:(v,s)=>[[validService(s),'Port 8080 saved with other settings intact'],[v.live===8080,'Service listening on port 8080']],
  result:'HTTP 200 OK · desk is healthy on port 8080. Two workers are ready.',next:'log'},
 {id:'log',os:'linux',title:'Build a clean incident log',quest:'trace-handoff',app:'Log viewer',icon:'search',test:'Review attachment',url:'Escalations · errors.txt',
  brief:'Support needs only the ERROR lines from logs/app.log in a file called errors.txt in your home folder. Keep the original order, repeated events and the source file.',
  events:['15:04 · Database timeout under investigation','15:06 · A second timeout appeared','15:08 · Support requested all errors, including repeats.'],
  hint:'Use Log viewer to filter for ERROR, then export the visible lines. The terminal can also do this with grep ERROR logs/app.log > errors.txt from home.',
  fields:[['level','Severity','All','INFO','WARN','ERROR']],
  check:(v,s)=>[[vmFile(s,'logs/app.log')===vSh.seed('linux').fs[s.home+'/logs/app.log'],'Source preserved'],[!checkOrder(s,1),'All three errors in order']],
  result:'Attachment accepted. Both database timeouts and the earlier queue error are included.',next:'storage'},
 {id:'storage',os:'linux',title:'Make room for a build',quest:'disk-space',app:'Storage',icon:'database',test:'Run space check',url:'Build worker · Scratch space',
  brief:'The next build needs at least 20 KiB in a 32 KiB training volume. Remove only the generated cache. Keep both source files intact.',
  events:['16:00 · Scratch volume mounted at ~/Build','16:05 · Renderer completed. Cache can be rebuilt.','16:06 · No other files are safe to remove.'],
  hint:'Storage shows a separate small volume under Build. Select the generated cache and remove it. The check compares the source files with their starting contents.',
  fields:[],
  check:(v,s)=>[[32-volumeUsed(s)>=20,'At least 20 KiB free'],[vmFile(s,'Build/scene.src')==='A'.repeat(6144)&&vmFile(s,'Build/title.src')==='B'.repeat(4096),'Sources intact'],[vmFile(s,'Build/render.cache')===undefined,'Cache cleared']],
  result:'The build has enough room to start. Both source files match their originals.',next:'capacity'},
 {id:'capacity',os:'linux',title:'Beat the export backlog',quest:'queue-pressure',app:'Worker planner',icon:'chart',test:'Run saved plan',url:'Build server · Five-minute trial',
  brief:'Clear 70 waiting jobs in five minutes. Another 10 arrive each minute. Choose a worker size and count within 1,800 MiB of memory, then save config/pool.json for the trial.',
  events:['16:15 · Existing pool has two compact workers','16:16 · Measured rates stay constant in this trial. Workers start immediately.','16:17 · Each minute brings ten jobs before the workers process the queue. There are no retries.'],
  hint:'The backlog alone requires 70 ÷ 5 = 14 jobs per minute. Add the 10 new jobs for a target of 24 per minute. Multiply the memory per worker by the count. The test runs the saved plan.',
  fields:[['size','Worker size','Compact','Fast'],['workers','Workers','2','1','3','4','5','6']],
  check:(v,s)=>pcPlanChecks(s),
  result:'Three fast workers process 24 jobs per minute and use 1,680 MiB. After arrivals, 14 spots each minute clear the old queue. This model leaves no time margin if a worker slows down.',next:'fleet'},
 {id:'fleet',os:'linux',title:'Update without a blackout',quest:'delivery-drain',app:'Release console',icon:'server',test:'Check the fleet',url:'Build server · Three render workers',
  brief:'Move three render workers to a compatible build. Keep at least two serving at every step. Drain one, install an update, check readiness and return it to traffic. Then repeat.',
  events:['16:30 · Three workers serve build 6. The router requires protocol 2.','16:32 · Build 7 supports protocol 3 only. Build 8 supports both 2 and 3.','16:34 · A worker must pass the protocol test before it can take jobs. Draining waits for current jobs to finish.'],
  hint:'Select build 8 to match the router. If a check fails, switch the build and reinstall it on the same worker. Check readiness, then route jobs back before draining another.',
  fields:[['build','Update package','Build 7','Build 8'],...['A','B','C'].map(k=>[k,'Node '+k,'Serving 6','Drained','Installed 7','Installed 8','Rejected 7','Ready 8','Serving 8'])],
  check:v=>[[pcServing(v)===3,'All three workers serving'],...['A','B','C'].map(k=>[v[k]==='Serving 8','Worker '+k+' passed readiness on build 8'])],
  result:'All three workers accepted jobs with protocol 2. Draining took one worker out at a time. An installed worker only counted toward capacity after a successful check and a return to traffic.',next:'print'}
]
const restoreData=['Project Iris\nDraft · blue cover\n','Project Iris\nApproved · green cover\nFinal revision 2\n']
const machineInfo={win:['Windows','Dispatch PC',0],mac:['macOS','Studio laptop',1],linux:['Linux','Build server',2]}
const vmAppNames={ticket:'Inbox',logs:'Event log',settings:'Settings',files:'Files',terminal:'Terminal',test:'Test bench'}
const vmFile=(s,f)=>s.fs[s.home+'/'+f]
const vmTask=id=>virtualTickets.find(t=>t.id===id)
const vmApp=(t,id)=>id==='settings'?t.app:vmAppNames[id]
const volumeUsed=s=>Math.ceil(Object.entries(s.fs).filter(([p])=>p.startsWith(s.home+'/Build/')).reduce((n,[_,v])=>n+(v?new TextEncoder().encode(v).length:0),0)/1024)

// Display studio measures actual sRGB colors, before rounding for display.
// https://www.w3.org/WAI/WCAG22/Understanding/relative-luminance.html
const pcInks={Ink:'#101928',Indigo:'#4a48af',Pewter:'#8a98a5',Amber:'#ffb666',Snow:'#f7f9ff'}
function pcContrast(a,b){
 function luminance(key){
   const [r,g,b]=pcInks[key].slice(1).match(/../g).map(hex=>{
     const n=parseInt(hex,16)/255
     return n<=.04045?n/12.92:((n+.055)/1.055)**2.4
   })
   return .2126*r+.7152*g+.0722*b
 }
 const x=luminance(a),y=luminance(b)
 return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)
}
// Each test account belongs to a single group. No inherited access or denials.
const pcGrant=right=>right==='None'?0:right==='Read'?1:2
const pcAccess=(v,k)=>Math.min(pcGrant(v[k+'S']),pcGrant(v[k+'D']))
const pcDoc=v=>v.doc==='Brief'?'brief':'captions'
const pcLayout=v=>v.perDoc?v[pcDoc(v)+'Layout']:v.layout

// The report uses a fixed training CSV of comma-free fields. The checker
// reads the actual output file, so solving in Files or Shell works too.
const pcRenderLog='time,level,code,project,path\n13:41,INFO,R100,Iris,/Art/intro\n13:42,ERROR,R504,Iris,/Art/blue\n13:43,WARN,R210,Elm,/Art/tree\n13:44,ERROR,R413,Elm,/Art/title\n'
const pcLines=text=>typeof text==='string'?text.replace(/\r\n/g,'\n').replace(/\n$/,'').split('\n'):[]
function pcReport(s){
 const src=vmFile(s.shell,'logs/render.csv')
 if(src!==pcRenderLog)return null
 const [header,...data]=pcLines(src).map(line=>line.split(','))
 const keys=header.filter(key=>s.v[key])
 if(!keys.length)return ''
 const rows=data.filter(a=>s.v.severity==='All'||a[1]===s.v.severity)
 return [keys,...rows.map(row=>keys.map(k=>row[header.indexOf(k)]))].map(row=>row.join(',')+'\n').join('')
}
function pcReportChecks(s){
 const [header,...rows]=pcLines(vmFile(s,'Documents/support.csv'))
 return [[vmFile(s,'logs/render.csv')===pcRenderLog,'Original log preserved'],[header==='time,code','Saved header contains only time and code'],[rows.length===2&&rows[0]==='13:42,R504'&&rows[1]==='13:44,R413','Only the two errors, in order, without private fields']]
}
const pcProfiles={Compact:{rate:4,ram:384},Fast:{rate:8,ram:560}}
function pcPredict(size,n){
 const {rate,ram}=pcProfiles[size]
 return {memory:ram*n,throughput:rate*n,queue:seq(6,i=>Math.max(0,70+i*(10-rate*n)))}
}
const pcPlan=v=>JSON.stringify({size:v.size,workers:Number(v.workers)},null,2)+'\n'
function pcSavedPlan(s){
 try{
   const x=JSON.parse(vmFile(s,'config/pool.json'))
   if(!x||typeof x.size!=='string'||!Object.hasOwn(pcProfiles,x.size)||!Number.isInteger(x.workers)||x.workers<1||x.workers>6)return
   return {...x,...pcPredict(x.size,x.workers)}
 }catch{}
}
function pcPlanChecks(s){
 const p=pcSavedPlan(s)
 return [[!!p,'Valid saved worker plan'],[!!p&&p.memory<=1800,p?'Memory · '+p.memory+' of 1,800 MiB':'Memory check needs a valid file'],[!!p&&p.queue[5]===0,p?'Jobs left at five minutes · '+p.queue[5]:'Queue forecast needs a valid file']]
}
// One worker may leave service at a time. Restoring traffic requires a
// successful protocol check, regardless of the next package selection.
const pcNodes=['A','B','C']
const pcServing=v=>pcNodes.filter(k=>v[k].startsWith('Serving')).length
function pcUpdate(s,k){
 const v=s.v
 if(!pcNodes.includes(k))return
 let message=''
 switch(v[k]){
   case 'Serving 6':
     if(pcServing(v)<3){vmLog(s,'Blocked · Return the paused worker to traffic first.');return}
     v[k]='Drained';message='Drained · no jobs left in flight';break
   case 'Drained':case 'Rejected 7':
     v[k]='Installed '+v.build.at(-1);message=v.build+' installed · test readiness';break
   case 'Installed 7':v[k]='Rejected 7';message='Failed · build 7 cannot use protocol 2. Choose a compatible build and reinstall.';break
   case 'Installed 8':v[k]='Ready 8';message='Passed · protocol 2 works. Traffic is still paused.';break
   case 'Ready 8':v[k]='Serving 8';message='Back in rotation on build 8';break
   default:return
 }
 vmLog(s,'Worker '+k+' · '+message)
 const logPath='/var/log/rollout.log'
 const previous=typeof s.shell.fs[logPath]==='string'?s.shell.fs[logPath]:''
 s.shell.fs[logPath]=(previous+k+'  '+message+'\n').slice(-8000)
}
function pcSettingChanged(t,s,key){
 const v=s.v
 if(t.id!=='keys')return
 if(key==='doc'){v.layout=pcLayout(v);return}
 if(key==='layout'&&v.perDoc)v[pcDoc(v)+'Layout']=v.layout
 if(key==='perDoc')v.layout=pcLayout(v)
 if(key==='perDoc'||key==='layout')v.briefKey=v.captionsKey='—'
}
function pcWorkshopAction(t,s,op,a){
 const v=s.v,d=s.shell
 if(t.id==='keys'&&op==='typekey'&&['Y','Z'].includes(a)){
   const out=pcLayout(v)==='German'?(a==='Y'?'Z':'Y'):a
   v[pcDoc(v)+'Key']=out
   vmLog(s,v.doc+' · '+a+' typed '+out+' with '+pcLayout(v)+' input')
 }
 if(t.id==='fleet'&&op==='node')pcUpdate(s,a)
 if(t.id==='capacity'&&op==='plan'){
   vSh.put(d,d.home+'/config/pool.json',pcPlan(v))
   vmLog(s,'Saved config/pool.json · '+v.workers+' × '+v.size)
 }
 if(t.id==='excerpt'&&op==='report'){
   const report=pcReport(s)
   if(!report){vmLog(s,report===null?'Restore the original log first.':'Select at least one column.');return}
   vSh.put(d,d.home+'/Documents/support.csv',report)
   vmLog(s,'Saved Documents/support.csv · '+(pcLines(report).length-1)+' rows')
 }
}

function servicePort(s){
 const text=vmFile(s,'config/service.conf')||''
 const rows=text.trim().split(/\r?\n/)
 if(rows.length!==3||!rows.includes('workers=2')||!rows.includes('mode=development'))return 0
 const m=rows.find(x=>/^port=[0-9]+$/.test(x)),num=Number(m?.slice(5))
 return num>0&&num<65536?num:0
}
const validService=s=>servicePort(s)===8080
function createPC(t){
 const shell=vSh.seed(t.os),home=shell.home
 shell.host={linux:'build-02',win:'DESK-07',mac:'studio'}[t.os]
 if(t.os!=='win')shell.fs['/etc/hostname']=shell.host+'\n'
 const v={live:8000,cache:'miss',snapshot:0}
 t.fields.forEach(([id,_,initial])=>v[id]=initial)
 if(t.id==='capacity')shell.fs[home+'/config/pool.json']=pcPlan(v)
 if(t.id==='excerpt')shell.fs[home+'/logs/render.csv']=pcRenderLog
 if(t.id==='fleet')shell.fs['/var/log/rollout.log']='A B C  Serving build 6\n'
 if(t.id==='restore'){
   shell.fs[home+'/Backups']=null
   shell.fs[home+'/Documents/draft.txt']=restoreData[0]
   restoreData.forEach((txt,i)=>shell.fs[home+'/Backups/brief-v'+(i+1)+'.txt']=txt)
 }
 if(t.id==='storage'){
   shell.fs[home+'/Build']=null
   for(const [name,n,symbol] of [['scene.src',6,'A'],['title.src',4,'B'],['render.cache',18,'C']])shell.fs[home+'/Build/'+name]=symbol.repeat(n*1024)
 }
 shell.fs[home+'/Desktop/Ticket.txt']=t.brief+'\n'
 return {v,shell,input:'',app:'ticket',log:[],checks:null,done:false,hint:false}
}
function validateDesktops(vms){
 for(const [id,s] of Object.entries(vms)){
   const t=vmTask(id)
   if(!t||!s||!vSh.valid(s.shell)||s.shell.os!==t.os||!s.v||!Object.hasOwn(vmAppNames,s.app)||typeof s.input!=='string'||typeof s.done!=='boolean'||typeof s.hint!=='boolean'||!Array.isArray(s.log)||s.log.length>40||s.log.some(x=>typeof x!=='string'||x.length>500))throw Error('Desktop state')
   const v=s.v
   if(!(Number.isInteger(v.live)&&v.live>=0&&v.live<65536&&['miss','clear','hit'].includes(v.cache)&&[0,1].includes(v.snapshot)))throw Error('Desktop settings')
   for(const [key,label,start,...opts] of t.fields)if(typeof v[key]!==typeof start||typeof v[key]==='string'&&(v[key].length>160||opts.length&&![start,...opts].includes(v[key])))throw Error('Device option')
   if(t.id==='fleet'&&pcServing(v)<2)throw Error('Not enough serving workers')
   if(t.id==='keys'&&v.layout!==pcLayout(v))throw Error('Inconsistent input source')
   if(s.checks!==null&&(!Array.isArray(s.checks)||s.checks.length!==t.check(v,s.shell).length||s.checks.some(x=>typeof x!=='boolean')))throw Error('Desktop checks')
 }
}
function vmLog(s,message){s.log.push('+'+String(s.log.length+1).padStart(2,'0')+' · '+message);s.log=s.log.slice(-40);s.checks=null}
function runPC(t,s,op,a,b){
 const v=s.v,d=s.shell
 if(op==='open'&&Object.hasOwn(vmAppNames,a)){s.app=a;return}
 if(op==='hint'){s.hint=!s.hint;return}
 if(op==='set'){
   const f=t.fields.find(row=>row[0]===a)
   if(!f)return
   // Derived readings and rollout state are produced by their own actions.
   if(t.id==='fleet'&&a!=='build'||t.id==='keys'&&!['doc','perDoc','layout'].includes(a))return
   if(typeof f[2]==='boolean')v[a]=!v[a]
   else if(f.length===3)v[a]=b.trim().slice(0,160)
   else if(f.slice(2).includes(b))v[a]=b
   else return
   pcSettingChanged(t,s,a)
   if(v.running&&v.mode==='Disabled')v.running=false
   if(a==='record'&&v.record&&!v.studio)v.record=false
   vmLog(s,f[1]+' → '+(typeof v[a]==='boolean'?v[a]?'On':'Off':v[a]||'None'))
 }
 pcWorkshopAction(t,s,op,a)
 if(op==='flush'){v.cache='clear';vmLog(s,'DNS cache cleared')}
 if(op==='restart'){v.live=servicePort(d);vmLog(s,'desk.service '+(v.live?'restarted on port '+v.live:'failed · invalid service.conf'))}
 if(op==='snapshot'){v.snapshot=+a;s.checks=null}
 if(op==='restore'||op==='extract'){
    const data=op==='restore'?vmFile(d,'Backups/brief-v'+(v.snapshot+1)+'.txt'):filteredLog(s)
    if(typeof data!=='string')throw Error('Source file missing. Restore this desktop to start over.')
    const dest=op==='restore'?'Documents/brief.txt':'errors.txt'
    vSh.put(d,d.home+'/'+dest,data);vmLog(s,'Saved ~/'+dest)
 }
 if(op==='evict'){
    const cache=d.home+'/Build/render.cache'
    if(typeof d.fs[cache]!=='string')throw Error('The generated cache file is missing. Check the Build folder.')
    delete d.fs[cache];vmLog(s,'Removed generated render cache')
 }
 if(op==='verify'){
   if(t.id==='dns'&&v.cache==='clear')v.cache=v.dns.startsWith('Automatic')?'hit':'miss'
   const checks=t.check(v,d).map(row=>!!row[0])
   vmLog(s,t.test+' · '+(checks.every(Boolean)?'Passed':'Failed'));s.checks=checks
   s.app='test'
   if(!s.done&&checks.every(Boolean)){s.done=true;return true}
 }
}
function filteredLog(s){
 const raw=vmFile(s.shell,'logs/app.log')
 if(typeof raw!=='string')return
 return raw.split('\n').filter(line=>line&&(s.v.level==='All'||line.includes(' '+s.v.level+' '))).map(x=>x+'\n').join('')
}

let pcWindow={x:0,y:0,max:false,min:false},dragPC=null
function vmWindowReset(){pcWindow={x:0,y:0,max:false,min:false};dragPC=null}
function sky(os){return '<div class="wallpaper" aria-hidden="true" style="--world:'+machineInfo[os][2]+'"></div>'}
function desktopLibrary(){
 return `<div class="heading between"><div><h1>Virtual desktops</h1><p>Open a ticket, inspect the computer and test your fix. Each desktop is a local simulation with its own saved files.</p></div>${goBtn('console',I('terminal',18)+'Open shell','soft')}</div>
 ${smallMobileLink(true)}<div class="pcList">${Object.keys(machineInfo).map(os=>{
   const [name,title]=machineInfo[os],tickets=virtualTickets.filter(t=>t.os===os)
   return `<section class="computerCard panel"><div class="pcPoster">${sky(os)}<span>${I('monitor',17)} ${esc(name)}</span></div>
   <div class="pcName"><div class="between"><h2>${title}</h2><small>${tickets.filter(t=>db.vms[t.id]?.done).length} / ${tickets.length}</small></div>
   ${tickets.map(t=>goBtn('vm/'+t.id,glyph(t.icon,machineInfo[os][2])+'<div class="grow"><strong>'+esc(t.title)+'</strong><small>'+(db.vms[t.id]?.done?'Resolved':db.vms[t.id]?'Resume':'Open ticket')+'</small></div>'+I(db.vms[t.id]?.done?'ok':'right',16),'pcLink')).join('')}</div></section>`
 }).join('')}</div><section class="panel vmExplainer"><div class="eyebrow">${I('lamp',16)} Getting started</div><p>Use the dock to open the event log, settings or files. Your terminal sees the same files. Run a test after making changes. Nothing here changes your own computer.</p></section>`
}

function pcSpecialTools(t,s,rows){
 const v=s.v,d=s.shell
 const pick=(key,value,html,label='')=>`<button type="button" class="pcChoice" data-act="pc-set ${key} ${value}" aria-pressed="${v[key]===value}" ${label?'aria-label="'+label+'" title="'+label+'"':''}>${html}</button>`
 const group=(name,buttons)=>`<div role="group" aria-label="${name}" class="pcChoices">${buttons.join('')}</div>`
 if(t.id==='contrast'){
   return '<small>Choose text colors. The target is 5:1 or higher on each card.</small>'+['dayInk','nightInk'].map((key,i)=>{
     const bg=i?'Ink':'Snow',theme=i?'Night':'Day',ratio=pcContrast(v[key],bg)
     return `<section class="pcPalette"><div class="between"><strong>${theme} · ${v[key]}</strong>
     <b class="${ratio>=5?'success':'error'}">${ratio.toFixed(2)}:1 ${ratio>=5?'Pass':'Low'}</b></div>
     <div class="pcProof" style="background:${pcInks[bg]};color:${pcInks[v[key]]}"><i></i>${v.words?'Label failed · Add a ZIP code':'Order 412'}</div>
     ${group(theme+' text color',Object.entries(pcInks).map(([name,hex])=>pick(key,name,`<span style="background:${hex}">${v[key]===name?I('check',16):''}</span>`,theme+' · '+name+' '+hex)))}</section>`
   }).join('')+rows[2]
 }
 if(t.id==='share'){
   const levels=['None','Read','Edit']
   const select=(key,name,disk)=>`<select aria-label="${name}" data-pick="${key}">${['None','Read',disk?'Modify':'Change'].map(x=>'<option '+(x===v[key]?'selected':'')+'>'+x+'</option>').join('')}</select>`
   return '<small>Remote access needs both layers. Local access uses only the disk.</small>'+
   [['desk','Dispatch'],['audit','Audit'],['intern','Trainees']].map(([k,title])=>`<div class="pcGrant">
   <strong>${title}</strong><small>Local · ${levels[pcGrant(v[k+'D'])]} &nbsp; Remote · ${levels[pcAccess(v,k)]}</small>
   <label>Network share${select(k+'S',title+' share',false)}</label>
   <label>On disk${select(k+'D',title+' disk',true)}</label></div>`).join('')
 }
 if(t.id==='keys'){
   return `${group('Open document',['Brief','Captions'].map(doc=>pick('doc',doc,I('note',15)+doc)))}
   <div class="pcKeyPreview"><small>${v.doc} · ${pcLayout(v)} input</small><b>${v[pcDoc(v)+'Key']}</b>
   <div class="pcKeys">${['Y','Z'].map(k=>btn('pc-typekey '+k,k,'soft','Type '+k)).join('')}</div></div>
   <small>Use the keys above to test each document. Changing the layout clears both samples.</small>
   ${rows[1]}${rows[2]}<small>Latest samples · Brief ${v.briefKey} &nbsp; Captions ${v.captionsKey}</small>`
 }
 if(t.id==='excerpt'){
   const preview=pcReport(s),written=vmFile(d,'Documents/support.csv')
   return rows[0]+`<small>Choose columns for the local copy</small><div class="pcColumns">${t.fields.slice(1).map(([key])=>`<button type="button" data-act="pc-toggle ${key}" aria-pressed="${v[key]}" class="pcChoice">${I(v[key]?'ok':'circle',16)}${key}</button>`).join('')}</div>
    <div class="between"><strong>Preview</strong><small>${preview===null?'Source changed':!preview?'No columns':written===preview?'Matches saved copy':'Unsaved'}</small></div>
    <pre>${preview===null?'The source has changed. Restore logs/render.csv or reset this computer.':esc(preview||'Select at least one column.')}</pre>
    ${btn('pc-report','Save support.csv','soft')}<small class="pcSaved">Writes to Documents on this desktop.</small>`
 }
 if(t.id==='capacity'){
   const p=pcPredict(v.size,+v.workers),saved=pcSavedPlan(d),n=Math.max(...p.queue)
   const forecast=p.queue.map((jobs,i)=>`<div><b>${jobs}</b><i style="height:${jobs*46/n}px"></i><span>${i?i+'m':'Now'}</span></div>`).join('')
   return group('Worker size',Object.entries(pcProfiles).map(([size,x])=>pick('size',size,`<strong>${size}</strong><small>${x.rate} jobs/min<br>${x.ram} MiB</small>`)))+
    `<div class="pcHowMany"><small>Number of workers</small>${group('Worker count',seq(6,i=>pick('workers',String(i+1),i+1)))}</div>
    <div class="pcLoad"><b>${p.throughput} jobs/min</b><b class="${p.memory>1800?'error':'success'}">${p.memory} / 1,800 MiB</b></div>
    <div class="pcForecast"><small>Forecast · jobs waiting</small><div>${forecast}</div></div>
    <div class="pcSaved"><small>Saved · ${saved?saved.workers+' × '+saved.size:'Missing or invalid file'}</small>${btn('pc-plan','Save plan','soft')}</div>`
 }
 if(t.id==='fleet'){
   const actions={'Serving 6':'Drain',Drained:'Install','Installed 7':'Check','Installed 8':'Check','Rejected 7':'Reinstall','Ready 8':'Route'}
   return `<div class="pcFleet"><b>${pcServing(v)} / 3 serving</b><small>Minimum · 2</small></div>
    ${rows[0]}${pcNodes.map(k=>{
      const state=v[k],action=actions[state],caption={'Installed 7':'Build 7 · untested','Installed 8':'Build 8 · untested','Rejected 7':'Protocol mismatch','Ready 8':'Ready · build 8','Serving 6':'Live · build 6','Serving 8':'Live · build 8',Drained:'Drained'}[state]
      return `<div class="pcNode"><span class="${state==='Rejected 7'?'error':state.startsWith('Serving')?'success':'gold'}">${k}</span><div class="grow">${caption}</div>${action?btn('pc-node '+k,action,'soft',action+' worker '+k):'<b class="success">'+I('ok',18)+' Live</b>'}</div>`
    }).join('')}<small class="pcSaved">Select Check to test the connection. Select Route to start accepting jobs again.</small>`
 }
}


function settingTools(t,s){
 const v=s.v,d=s.shell
 const row=(title,action)=>`<div class="setRow"><strong>${title}</strong>${action}</div>`
 const rows=t.fields.map(([key,label,start,...options])=>{
   if(typeof start==='boolean')return row(label,`<button data-act="pc-toggle ${key}" role="switch" aria-checked="${v[key]}" aria-label="${label}" class="pcSwitch"><span></span>${v[key]?'On':'Off'}</button>`)
   if(!options.length)return `<label>${label}<input maxlength="160" autocomplete="off" autocapitalize="off" spellcheck="false" id="pcText" value="${esc(v[key])}" placeholder="hostname.example"></label>${btn('pc-text '+key,'Apply bypass','soft')}`
   return row(label,`<select data-pick="${key}" aria-label="${label}">${[start,...options].map(x=>`<option ${v[key]===x?'selected':''}>${esc(x)}</option>`).join('')}</select>`)
 })
 let body=pcSpecialTools(t,s,rows)??rows.join('')
 if(t.id==='dns')body+=row('Saved DNS answer',esc(({miss:'Name not found',hit:'10.20.1.8',clear:'Empty'})[v.cache]))+btn('pc-flush','Clear DNS cache','soft')
 if(t.id==='print')body+=row('Held jobs','5')+(v.mode==='Disabled'?'<small>Choose a startup mode before starting the service.</small>':'')
 if(t.id==='voice')body+=row('Input level',`<div class="soundMeter" aria-label="${v.access&&!v.muted&&v.source==='USB headset'?'Input detected':'Silent'}">${seq(12,i=>'<i class="'+(v.access&&!v.muted&&v.source==='USB headset'&&i<8?'playing':'')+'"></i>').join('')}</div>`)
 if(t.id==='port')body+=row('desk.service',v.live?'Running · port '+v.live:'Stopped')+row('Saved settings',servicePort(d)?'Port '+servicePort(d):'Invalid configuration')+'<pre>'+esc(vmFile(d,'config/service.conf')||'File missing')+'</pre><div class="actions">'+btn('pc-config','Edit configuration','soft')+btn('pc-restart','Restart service','primary')+'</div>'
 if(t.id==='restore')body+=row('Revision',`<select data-pick="snapshot" aria-label="Revision"><option ${v.snapshot===0?'selected':''} value="0">11:15 · Version 1</option><option ${v.snapshot===1?'selected':''} value="1">11:32 · Version 2</option></select>`)+'<pre>'+esc(vmFile(d,'Backups/brief-v'+(v.snapshot+1)+'.txt')||'Missing backup')+'</pre>'+btn('pc-restore','Restore to Documents/brief.txt','soft')
 if(t.id==='log')body+='<pre>'+esc(filteredLog(s)??'Source missing')+'</pre>'+btn('pc-extract','Save view as ~/errors.txt','soft')
 if(t.id==='storage'){
   const used=volumeUsed(d)
   body+=`<strong>Build · ${used} of 32 KiB used</strong>${bar(used,32,'#ffaf67')}${vSh.children(d,d.home+'/Build').map(p=>row(esc(vSh.name(p)),(new TextEncoder().encode(d.fs[p]||'').length/1024).toFixed(1)+' KiB')).join('')}${vmFile(d,'Build/render.cache')===undefined?'<p>Generated cache removed.</p>':btn('pc-evict','Remove render cache','soft')}`
 }
 return `<div class="appHeader">${glyph(t.icon,1)}<h2>${t.app}</h2>${btn('pc-hint',I('lamp',16)+(s.hint?'Hide hint':'Hint'),'textbtn accent')}</div>
 <details class="pcAssist pcBrief"><summary>View ticket</summary><p>${esc(t.brief)}</p></details>
 ${s.hint?'<div class="pcAssist expanded"><p>'+esc(t.hint)+'</p></div>':''}
 ${body}<p role="status" class="pcInfo">${esc(s.log.at(-1)||'Changes apply to this desktop only.')}</p>
 <div class="actions">${btn('pc-verify',t.test,'primary')}</div>`
}
const vmMail={
 contrast:'The app showed a tiny dot on my label, but the message looked like every other order. Could we say what failed in words too? The warehouse team uses night mode, so please check both themes.',
 share:'I can read our packing lists from my desk but I can’t save my changes. The audit team only needs to read them, and our trainees are still waiting for approval.',
 keys:'The key marked Y works in my design brief. In the captions it suddenly types Z. I still need the German layout for other work. Can we stop it switching by itself?',
 excerpt:'The vendor asked for the times and codes of the render errors. We can share those two fields, but the log contains unreleased project details. Please prepare a local copy for my review.',
 capacity:'The export queue is growing. We have five minutes before the review and only 1,800 MiB for the pool. Can we finish the backlog and the new jobs in time?',
 fleet:'We need to replace build 6 on our render workers while the studio keeps working. The router still uses protocol 2. Please make sure every worker can take real jobs before you put it back in the pool.',
 print:'Hi, the lights flickered this morning. The label printer is on again but our shipping labels never came out. Please keep the waiting jobs on hold until I check the addresses.',
 voice:'I can hear the meeting through my headset, but nobody hears me. I tried the headset on another computer and it worked. The shared room is too noisy for its built-in mic.',
 dns:'I can read the news but I still can’t open our team calendar. It worked before I changed buildings. I need the intranet back for the afternoon shift.',
 proxy:'Can you check the review page? I need the new proof before lunch. Please keep the company connection working for our outside suppliers too.',
 restore:'I lost the link to the approved brief. The green version is the final one. Please keep my blue draft so I can compare them later.',
 camera:'I was recording a demo before this meeting. The camera preview is black now. Please leave Meet as the only app that can use the camera.',
 port:'The gateway has moved to the new port. The status screen is down even though our two workers appear to be running. Please keep the worker count as it is.',
 log:'The database team needs an attachment from today’s application log. They want all the errors, including any repeats. Keep the original log for the review.',
 storage:'The render finished, but there’s no room for the next build. Please keep my two original source files. We can regenerate the render cache later.'
}
function pcContent(t,s){
 if(s.app==='ticket')return `<div class="messageSender">${avatar({win:2,mac:4,linux:5}[t.os])}<div class="grow"><strong>${({win:'Mina · Dispatch',mac:'Jo · Design',linux:'Kai · Engineering'})[t.os]}</strong><small>To IT support</small></div>${I('mail',17)}</div>
 <h2>${t.title}</h2><p>${esc(vmMail[t.id])}</p><div class="actions">${btn('pc-open logs','Read event log '+I('arrow',15),'primary')}${btn('pc-open settings',t.app,'soft')}</div>`
 if(s.app==='logs')return `<div class="appHeader">${glyph('list',0)}<h2>Event log</h2></div>
 <div class="logWindow">${[...t.events,...s.log].map(e=>'<div><b>'+esc(e.split(' · ')[0])+'</b><span>'+esc(e.slice(e.indexOf(' · ')+3))+'</span></div>').join('')}</div><div class="actions">${btn('pc-open settings','Open '+t.app+' '+I('arrow',15),'soft')}</div>`
 if(s.app==='settings')return settingTools(t,s)
 if(s.app==='files')return '<div id="deskExplorer">'+deskExplorer(s.shell)+'</div>'
 if(s.app==='terminal')return termWidget(s.shell,s.input,true)+'<div class="actions">'+btn('run','Run command','soft')+'</div>'
 const good=s.checks?.every(Boolean)
 const icon=!s.checks?'search':good?'check':'alert'
 return `<div class="testUrl">${I('globe',16)} ${esc(t.url)}</div>
 <div class="appHeader">${glyph(icon,!s.checks?0:good?2:1)}<h2>${!s.checks?'Ready to test':good?'Test passed':'Something still needs work'}</h2></div>
 ${s.checks?t.check(s.v,s.shell).map(([_,label],i)=>'<div class="testLine '+(s.checks[i]?'success':'error')+'">'+I(s.checks[i]?'ok':'close',17)+label+'</div>').join(''):''}
 <p>${!s.checks?'Run this check to see what works and what still needs attention.':good?t.result:'Check the items marked with an × and try again.'}</p>
 ${s.checks&&!good?'<details class="pcAssist"><summary>Need a hint?</summary><p>'+esc(t.hint)+'</p></details>':''}
 <div class="actions">${good?goBtn('vm/'+t.next,'Next ticket '+I('arrow',16),'primary')+goBtn('desktops','All desktops','soft'):btn('pc-verify',t.test,'primary')+btn('pc-open settings',t.app,'soft')}</div>`
}
function workstation(id){
 const t=vmTask(id)
 if(!t)return desktopLibrary()
 if(!db.vms[id]){db.vms[id]=createPC(t);save()}
 const s=db.vms[id]
 const [os]=machineInfo[t.os]
 const icons={ticket:'mail',logs:'list',settings:t.icon,files:'folder',terminal:'terminal',test:'check'}
 return `<div class="between pcBack">${back('desktops','Virtual desktops')}${btn('pc-reset',I('review',16)+'Reset computer','textbtn')}</div>
 <div class="between pcHeading"><h1>${t.title}</h1><span class="tag ${s.done?'success':''}">${s.done?'Resolved':'75 XP'}</span></div>
 <div class="pcGrid"><section class="pcFrame ${t.os}" aria-label="${os} simulated desktop">
 ${sky(t.os)}
 <div class="pcSystem"><strong>${I('monitor',15)} ${os} · ${esc(s.shell.host)}</strong><span>${I('activity',15)} Simulated</span></div>
 <div class="pcSpace"><div class="pcWindow ${pcWindow.max?'maximized':''}" id="vmWindow" ${pcWindow.min?'hidden':''} style="--px:${pcWindow.x}px;--py:${pcWindow.y}px">
 <div class="titleBar" id="vmDrag"><strong>${vmApp(t,s.app)}</strong><div>${btn('pc-min','−','windowBtn','Minimize window')}${btn('pc-max',I('grid',13),'windowBtn',pcWindow.max?'Restore window':'Maximize window')}${btn('pc-min',I('close',15),'windowBtn closeWin','Close window')}</div></div>
 <div class="vmContent" tabindex="-1" aria-label="${esc(vmApp(t,s.app))}">${pcContent(t,s)}</div></div></div>
 <div class="pcDock" aria-label="Desktop apps">${Object.keys(icons).map((key,i)=>btn('pc-open '+key,glyph(icons[key],[0,3,4,1,0,2][i])+'<small>'+({ticket:'Inbox',logs:'Logs',settings:'Settings',files:'Files',terminal:'Shell',test:'Test'})[key]+'</small>',s.app===key&&!pcWindow.min?'active':'',vmApp(t,key))).join('')}</div></section>
 <section class="panel pcTicket"><div class="eyebrow">${I('flag',15)} Ticket ${String(virtualTickets.indexOf(t)+1).padStart(2,'0')} / ${virtualTickets.length}</div>
 <p>${esc(t.brief)}</p>
 <div class="pcSteps">${[['logs','Read the event log'],['settings','Open '+t.app],['test','Test your fix']].map(([key,text],i)=>btn('pc-open '+key,'<span>'+(i+1)+'</span><div class="grow">'+text+'</div>'+I('right',15),s.app===key?'active':'')).join('')}</div>
 ${btn('pc-verify',I('play',16,true)+t.test,'primary')}
 ${btn('pc-hint',I('lamp',17)+(s.hint?'Hide hint':'Show a hint'),'textbtn')}
 ${s.hint?'<p class="pcHint">'+esc(t.hint)+'</p>':''}
 ${goBtn('learn/'+t.quest,I('book',17)+'Related lesson','textbtn accent')}</section></div>`
}
function vmRefresh(){
 render(true)
 const s=db.vms[arg]
 if(s.app==='terminal'&&!pcWindow.min)$('#cmd')?.focus({preventScroll:true})
}
function computerAction(op,a,b){
 const t=vmTask(arg),s=db.vms[arg]
 if(!t||!s)return
 const prior=s.app,scroll=$('.vmContent')?.scrollTop||0,focus=document.activeElement?.dataset?.act
 const inside=document.activeElement?.closest?.('.vmContent')
 try{
   if(op==='pc-reset'){
     confirmAction('Reset this simulated computer?','This replaces the virtual files and settings for this ticket. Previous XP stays on your profile.','pc-wipe','Reset');return
   }
   if(op==='pc-wipe'){modal.close();vmWindowReset();const done=s.done;db.vms[arg]=createPC(t);db.vms[arg].done=done}
   else if(op==='pc-min')pcWindow.min=true
   else if(op==='pc-max'){pcWindow.max=!pcWindow.max;pcWindow.x=pcWindow.y=0}
   else if(op==='pc-config'){
     const disk=s.shell,file=disk.home+'/config/service.conf'
     if(typeof disk.fs[file]!=='string'){toast('Configuration is missing. Recreate it in Files or reset the computer.');return}
     disk.prev=disk.cwd;disk.cwd=disk.home+'/config';s.app='files';save();vmRefresh()
     deskAction('desk-open',vSh.children(disk,disk.cwd).indexOf(file));return
   }else if(op==='run'){
     const r=vSh.run(s.shell,s.input,null,null,args=>vmShell(t,s,args))
     if(s.input.trim())s.checks=null
     s.input=''
   }else{
     if(op==='pc-open'||op==='pc-verify'){pcWindow.min=false;pcWindow.x=pcWindow.y=0}
     if(op==='pc-text'){b=$('#pcText').value;op='pc-set'}
     if(op==='pc-toggle')op='pc-set'
     const win=runPC(t,s,op.slice(3),a,b)
     if(win){db.labs['desktop-'+arg]=1;award(75,'labs');toast('Ticket resolved · +75 XP')}
   }
   save();vmRefresh()
   // Repainting the whole desktop must not lose a learner’s place in
   // a tall window. Keep keyboard focus on the surviving control too.
   const pane=$('.vmContent')
   if(pane&&prior===s.app&&op!=='pc-verify'&&op!=='pc-wipe'&&op!=='pc-open')pane.scrollTop=scroll
   if(prior!==s.app||op==='pc-verify'||op==='pc-open'){
     if(s.app!=='terminal')pane?.focus({preventScroll:true})
   }else if(focus?.startsWith('pc-')){
     const buttons=Array.from(document.querySelectorAll('[data-act]'))
     const match=buttons.find(el=>el.dataset.act===focus&&!!el.closest('.vmContent')===!!inside)
     if(match)match.focus({preventScroll:true})
     else if(inside)pane?.focus({preventScroll:true})
   }
   if(op==='pc-node'&&s.log.at(-1)?.includes('Blocked ·'))toast('Return the paused worker to traffic first.')
   if(op==='pc-verify'||op==='pc-open')$('.pcFrame')?.scrollIntoView({block:'nearest'})
 }catch(err){toast(err.message)}
}
function vmShell(t,s,args){
 const cmd=args.join(' ').toLowerCase(),v=s.v
 if(t.id==='port'){
   if(/^systemctl restart desk(\.service)?$/.test(cmd)){
     runPC(t,s,'restart')
     return v.live?'':{code:1,text:'desk.service: invalid settings\n'}
   }
   if(/^systemctl status desk(\.service)?$/.test(cmd))return 'desk.service · '+(v.live?'active (running) · listening on '+v.live:'failed · check ~/config/service.conf')+'\n'
   if(/^curl (http:\/\/)?(127\.0\.0\.1|localhost):8080\/health$/.test(cmd))return v.live===8080?'{"status":"ok"}\n':{code:7,text:'curl: (7) Connection refused\n'}
 }
 if(t.id==='print'){
   if(/^start-service (?:-name )?spooler$/.test(cmd)){
     if(v.mode==='Disabled')return {code:1,text:'Service is disabled.\n'}
     if(!v.running)runPC(t,s,'set','running')
     return ''
   }
   if(/^get-service( (?:-name )?spooler)?$/.test(cmd))return 'Status   Name\n'+(v.running?'Running':'Stopped')+'  Spooler\n'
   if(cmd==='set-service -name spooler -startuptype automatic'){runPC(t,s,'set','mode','Automatic');return ''}
 }
 if(t.id==='dns'){
   if(cmd==='ipconfig /flushdns'){runPC(t,s,'flush');return 'Successfully flushed the DNS Resolver Cache.\n'}
   if(cmd==='ipconfig /all')return 'Ethernet · DNS server '+(v.dns.startsWith('Automatic')?'10.20.0.53':v.dns.split(' ').at(-1))+'\n'
   if(cmd==='nslookup team.office.example')return v.dns.startsWith('Automatic')?'Name: team.office.example\nAddress: 10.20.1.8\n':{code:1,text:'Non-existent domain\n'}
 }
}

