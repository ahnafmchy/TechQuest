// Fictional support tickets. No browser permissions or device APIs.
const phoneCases=[
 ['android1','The gray briefcases','My personal apps work, but all my work icons turned gray after the weekend.','Get work mail moving again. Keep the personal apps as they are.','A briefcase marks a work app. When the whole work profile pauses, its apps stop running together.','Refresh work mail','Work profile active. Three new messages arrived in the work inbox. Personal apps stayed separate.','Work apps are paused. No mail arrived.','folder'],
 ['android2','A blank scanner','Stockroom says it can’t use the camera. I need to scan labels all shift without repeated prompts.','Let Stockroom use the camera while open. Keep the microphone off.','A permission is a specific ability given to an app. The user has approved camera access only while using Stockroom.','Scan two labels','Both labels scanned, even after reopening Stockroom. Microphone access is still off.','Stockroom needs camera access while in use.','grid'],
 ['android3','A silent help desk','Relay shows new assignments when I open it. I only get alerts for team chat.','Restore alerts for assignments. Keep chat alerts on and promotions quiet.','An app can split notifications into categories. The other alerts tell you the app’s main switch already works.','Send sample alerts','Assignment and chat alerts arrived. The promotion stayed silent.','The test assignment did not show an alert.','note'],
 ['android4','The wrong thumbnails','Atlas keeps showing old previews. Support traced this to temporary images. My offline maps took hours to download.','Remove just the temporary files, then open the map to check the preview.','A cache holds copies that can be rebuilt. Clearing all app storage also removes local app data. Confirm where a real app stores downloads first.','Open sample map','Atlas fetched a fresh preview and rebuilt 4 MB of cache. All 12 offline maps are still available.','The old preview is still cached.','map'],
 ['ios1','Offline on the road','I can browse over cellular, but Route only works at the office. I have an approved data plan.','Get Route online over cellular without enabling the large Photos uploads.','An app can be limited to Wi-Fi even when the phone has a cellular connection. Check that the user agrees to data usage.','Load route over 5G','Route refreshed over cellular. Photos is still limited to Wi-Fi.','Route could not refresh without Wi-Fi.','compass'],
 ['ios2','One alert matters','Relay alerts come through after Work Focus ends. I want assignments during my shift, but nothing else.','Keep the Work Focus active and allow just Relay through it.','Focus filters alerts that already have permission to appear. A list of allowed apps is different from a list of silenced apps.','Test Work Focus','Relay came through during Work Focus. The other sample notifications stayed quiet.','The Relay alert was silenced.','clock'],
 ['ios3','Muted in one app','The recorder works. I’m unmuted in Huddle but nobody can hear me. I approved voice calls, not video.','Enable the microphone for Huddle. Leave the recorder enabled and video off.','The working recorder is a useful comparison. Audio input works in one place, so check access for the failing app.','Try an audio call','Huddle passed the loopback test. Recorder still works and Huddle cannot use the camera.','No input reached Huddle.','activity'],
 ['ios4','Space for an update','I need 3 GB free today. I have a backup and won’t need the Sketch app this week. Please keep my drawings.','Free at least 3 GB in total, keeping Sketch documents on the phone.','Offloading removes an app’s installed software while retaining its documents and data. Before doing this, check the app can be downloaded again.','Check storage','4.0 GB free. Sketch is offloaded and 1.2 GB of drawings remain. Reinstall the available app to edit them.','Only 0.8 GB free. The update still needs 2.2 GB more.','layers'],
 ['mdm1','A personal phone joins','Our contractor uses their own Android phone. They consented to managing business apps in a separate space.','Prepare an enrollment plan for M-174 only. Keep personal apps outside company management.','Mobile device management (MDM) gives an organization control over enrolled resources. Ownership and consent determine the right scope.','Test enrollment plan','The sandbox created a separate work profile on M-174. Managed mail opened and personal apps remained outside it.','No compatible plan has been staged for M-174.','sliders'],
 ['mdm2','A ten-device pilot','Ship the new Atlas iOS update to the ten pilot devices only. Stop if any installation fails.','Require the app for the pilot, review results and decide whether to pause.','A pilot is a small test group. Assigning an app makes a request. Devices still need to check in and report an outcome.','Audit rollout','Pilot held at 10 devices. Nine installations succeeded. One needs more storage. No further devices were targeted.','No verified decision yet. Check the pilot results before closing.','chart'],
 ['mdm3','The stale report','Access is blocked on iPhone M-221. The owner installed the required update an hour ago. Why is the dashboard still red?','Check when the evidence was collected. Obtain a fresh policy evaluation without weakening the rule.','A check-in tells you when a device last connected to management. An old result can reflect an earlier state. A sync alone doesn’t guarantee compliance.','Recheck access','M-221 reported the required update. Policy passed at 10:08 and the test sign-in succeeded at 10:09. No exceptions added.','Access remains blocked until a current policy result arrives.','review'],
 ['mdm4','A careful farewell','A contractor has left. We have approval to retire only the work profile on their own Android phone.','Match the device to the exit record, confirm scope and check the final receipt. Protect personal data.','Retiring a personally owned Android Enterprise work profile removes its work data. Access revocation is a separate identity task.','Audit retirement','Receipt M-174 confirms the work profile was removed. Access was already revoked. The personal side was outside the action’s scope.','The exit record needs a confirmed work-profile removal.','flag']
].map(([id,title,request,goal,clue,test,success,failure,icon])=>({id,title,request,goal,clue,test,success,failure,icon,os:id.slice(0,-1)}))
const phonePlatforms={android:'Android',ios:'iOS',mdm:'MDM'}
// A finished case doubles as an example of a precise support handoff.
const phoneNotes={
 android1:['Personal apps still worked. Every briefcase icon was gray.','Resumed the paused work profile from the Work tab.'],
 android2:['Stockroom could not access the camera to scan labels.','Granted camera access only while the app is in use. Left the microphone off.'],
 android3:['Relay could deliver team chat notifications. Only the assignment category was off.','Enabled Assignments and kept the other categories unchanged.'],
 android4:['Atlas was showing stale images. The temporary files occupied 600 MB.','Cleared only the Atlas cache. Preserved the separate offline map storage.'],
 ios1:['The browser worked on cellular, but Route was restricted to Wi-Fi.','Enabled cellular data for Route with the owner’s approval. Left Photos off.'],
 ios2:['Relay alerts were enabled but silenced during Work Focus.','Added Relay to the allowed apps for Work Focus. Kept Focus active.'],
 ios3:['Recorder worked. Huddle was missing microphone access.','Enabled microphone access for Huddle alone and left its camera off.'],
 ios4:['Only 0.8 GB was available. The Sketch software occupied 3.2 GB.','Confirmed backup and app availability. Offloaded Sketch with approval.'],
 mdm1:['M-174 is personally owned. The user consented to management of the work area only.','Staged a personally owned Android work profile for M-174. No changes to M-148.'],
 mdm2:['The Atlas 4.1 release was approved for ten iPhones only.','Required the update for the field pilot. Held expansion after M-309 reported a storage shortage. Request space review and retest before expanding.'],
 mdm3:['The 17:00 evaluation predated the owner’s 09:04 update report.','Requested a sync for M-221 and reviewed the new policy result.'],
 mdm4:['Exit approval covered the work profile on personal phone M-174 only. Work files were backed up and access was already revoked.','Matched the inventory record, checked scope and retired the work profile. Matched the 10:05 confirmation to M-174.']
}
function phoneReport(c){
 const [finding,change]=phoneNotes[c.id]
 return ['TechQuest • Simulated support ticket '+c.id,c.title,'','Finding',finding,'','Change',change,'','Verification',c.success].join('\n')
}
let phoneMemory={}
function phoneResetAll(){phoneMemory={}}
function phoneState(id){
 return phoneMemory[id]??={path:['start'],level:0,feedback:'',done:false,flags:{}}
}
// The controls available at each point also drive the live hint.
function phoneScreen(c,s){
 const page=s.path.at(-1),v=s.flags
 const open=(key,title,note='',icon='settings')=>({action:'open '+key,title,note,icon})
 const flip=(key,title,on,icon='sliders',note='')=>({action:'flip '+key,title,note,icon,on:!!on,type:'switch'})
 const pick=(key,title,on,note='',icon='circle')=>({action:'pick '+key,title,note,icon,on:!!on,type:'pick'})
 const stop=(key,title,note,reason,icon='help')=>({action:'stop '+key,title,note,reason,icon})
 const apply=(key,title,note='',icon='check')=>({action:'apply '+key,title,note,icon,type:'apply'})
 const pane=(title,guide,rows,summary='',extra='')=>({title,guide,rows,summary,extra})
 const settings=(title,key,icon,decoy='Bluetooth',note='Connected')=>pane('Settings','open '+key,[
   stop('other',decoy,note,'That setting is working normally. No change is needed.','pair'),
   open(key,title,'',icon),
   stop('screen','Display','Automatic brightness','Brightness only changes how the screen looks.','lamp')
 ])
 const app=(name,icon,sub,goal,detail,feature)=>page==='start'?settings('Apps','apps','grid'):page==='apps'?
   pane('Apps','open info',[open('info',name,sub,icon),stop('notes','Notes','21 MB','Check the app named in this ticket.','note')],'Recently opened'):
   pane(name,'open detail',[open('detail',goal,detail,feature),stop('battery','Battery','Optimized','No battery issue was reported. Leave this as it is.','bolt')],'App info')
 switch(c.id){
  case 'android1':
   return page==='start'?pane('All apps','open work',[open('work','Work','Apps with a briefcase','folder')],'Your personal apps are running.','drawer'):
   pane('Work apps','flip active',[flip('active','Work apps',v.active,'folder',v.active?'Running':'Paused')],v.active?'Your work apps can run again.':'Paused apps won’t send notifications.','work')
  case 'android2':
   if(page==='camera')return pane('Camera',v.mic?'back':'pick allow',[
    pick('allow','Allow only while using the app',v.camera==='allow'),
    pick('ask','Ask every time',v.camera==='ask'),
    pick('deny','Don’t allow',!v.camera||v.camera==='deny')
   ],'Stockroom • Camera access')
   if(page==='detail')return pane('Permissions',v.mic?'flip mic':'open camera',[
    open('camera','Camera',({allow:'While in use',ask:'Ask every time'})[v.camera]||'Not allowed','grid'),
    flip('mic','Microphone',v.mic,'activity')
   ],'Stockroom has requested these features.')
   return app('Stockroom','grid','68 MB','Permissions',v.camera==='allow'?'Camera allowed':'Review requests','sliders')
  case 'android3':
   if(page==='start')return settings('Notifications','notifications','note')
   if(page==='notifications')return pane('Notifications','open apps',[open('apps','App notifications','','grid'),stop('silent','Do Not Disturb','Off','No interruption filter is active here.','clock')])
   if(page==='apps')return pane('App notifications','open relay',[open('relay','Relay',v.blocked?'Off':'On','note'),stop('weather','Weather','On','Weather alerts belong to another app.','lamp')])
   return pane('Relay','flip '+(v.blocked?'blocked':v.chatOff?'chatOff':v.promos?'promos':'alerts'),[
    flip('blocked','All Relay notifications',!v.blocked,'note'),
    ...(v.blocked?[]:[flip('alerts','Assignments',v.alerts,'flag'),flip('chatOff','Team chat',!v.chatOff,'pair'),flip('promos','Promotions',v.promos,'star')])
   ],'Choose which categories can send alerts.')
  case 'android4':
   if(page==='detail')return pane('Storage & cache','apply cleared',[
    stop('wipe','Clear storage','Erases all app data','Stopped before data loss. Clearing storage would remove the offline maps too.','close'),
    ...(v.cleared?[]:[apply('cleared','Clear cache','Remove temporary files','review')])
   ],'Atlas • 12 offline maps','atlas')
   return app('Atlas','map',v.cleared?'2.1 GB':'2.7 GB','Storage & cache',v.cleared?'0 MB cache':'600 MB cache','layers')
  case 'ios1':
   if(page==='start')return settings('Cellular','cellular','chart','Wi-Fi','Not connected')
   if(page==='cellular')return pane('Cellular',v.off?'flip off':'open apps',[
    flip('off','Cellular Data',!v.off,'chart'),open('apps','Show All','Cellular data by app','grid')
   ],'5G • Home network')
   return pane('Cellular Data',v.off?'back':'flip '+(v.photos?'photos':'route'),[
    flip('photos','Photos',v.photos,'star','0 KB'),
    flip('route','Route',v.route,'compass','0 KB')
   ],v.off?'Cellular Data is off for this device.':'Allow these apps to use cellular data.')
  case 'ios2':
   if(page==='start')return settings('Focus','focus','clock','Notifications','Relay alerts on')
   if(page==='focus')return pane('Focus','open work',[stop('sleep','Sleep','Off','Sleep is inactive during this shift.','clock'),open('work','Work','On','folder')])
   if(page==='work')return pane('Work','open apps',[open('apps','Apps',v.relay?'Review list':'None allowed','grid'),stop('people','People','None','This changes who can contact you, not which apps can alert you.','pair')],'Allow Notifications')
   if(page==='apps')return pane('Apps',v.blacklist?'pick allow':'open add',[
    pick('allow','Allow Notifications From',!v.blacklist),pick('silence','Silence Notifications From',v.blacklist),
    open('add','Add Apps', [v.relay?'Relay':'',v.shop?'Shop':''].filter(Boolean).join(', ')||'No apps selected','grid')
   ],'Work • Focus filter')
   return pane('Choose Apps',v.blacklist?'back':v.shop?'flip shop':v.relay?'apply saveList':'flip relay',[
    flip('relay','Relay',v.relay,'note'),flip('shop','Shop',v.shop,'star'),apply('saveList','Done')
   ],'Work • '+(v.blacklist?'Silence selected apps':'Allow selected apps'))
  case 'ios3':
   if(page==='start')return settings('Privacy & Security','privacy','sliders')
   if(page==='privacy')return pane('Privacy & Security',v.video?'open camera':'open mic',[
    open('mic','Microphone','','activity'),open('camera','Camera','','grid')
   ],'Manage app access')
   if(page==='camera')return pane('Camera',v.video?'flip video':'back',[flip('video','Huddle',v.video,'pair')],'Video isn’t needed for this call.')
   return pane('Microphone',v.video?'back':v.recorderOff?'flip recorderOff':'flip huddle',[
    flip('huddle','Huddle',v.huddle,'pair'),flip('recorderOff','Recorder',!v.recorderOff,'activity')
   ],'Apps that requested microphone access')
  case 'ios4':
   if(page==='start')return settings('General','general','settings')
   if(page==='general')return pane('General','open storage',[stop('update','Software Update','Waiting for space','The update needs more free space before it can start.','review'),open('storage','iPhone Storage','','layers')])
   if(page==='storage')return pane('iPhone Storage','open sketch',[open('sketch','Sketch',v.offload?'1.2 GB • Offloaded':'4.4 GB','note'),stop('photos','Photos','2 GB','The owner did not ask you to remove any photos.','star')],(v.offload?'124':'127.2')+' GB of 128 GB used','storage')
   if(page==='confirm')return pane('Keep drawings?','apply offload',[apply('offload','Offload App','Keep documents and data'), {action:'back',title:'Cancel',icon:'back'}],'Sketch is still available to reinstall. The owner has verified a recent backup.')
   return pane('Sketch',v.offload?'apply reinstall':'open confirm',[
    v.offload?apply('reinstall','Reinstall App','Use 3.2 GB','download'):open('confirm','Offload App','Free 3.2 GB','download'),
    stop('delete','Delete App','Removes documents too','Stopped. The drawings would be removed from this phone.','close')
   ],'App size '+(v.offload?'0 KB':'3.2 GB')+' • Documents 1.2 GB')
  default:return phoneAdmin(c,page,v,{open,flip,pick,stop,apply,pane})
 }
}

function phoneAdmin(c,page,v,{open,flip,pick,stop,apply,pane}){
 const device=(id,metadata)=>open('record',id,metadata,'sliders')
 const other=stop('other','M-148','Android • Company owned','Wrong device. Match the ID and ownership on the request before planning any changes.','layers')
 switch(c.id){
  case 'mdm1':
   if(page==='start')return pane('Enrollment queue','open record',[other,device('M-174','Android • Personal')],'Match the request to a single device.')
   if(page==='record')return pane('Android Enterprise',v.plan==='profile'?'open plan':'pick profile',[
    pick('full','Fully managed',v.plan==='full','For company-owned devices'),
    pick('profile','Personal work profile',v.plan==='profile','Separate work apps and data'),
    pick('dedicated','Dedicated device',v.plan==='dedicated','Company kiosk or shared device'),
    open('plan','Review plan','','list')
   ],'M-174 • Personal • Consent confirmed')
   return pane('Enrollment preview',v.plan==='profile'?'apply stage':'back',[
    v.plan==='profile'?apply('stage','Stage plan','One test enrollment'):stop('badplan','Stage plan','Blocked','This enrollment would not preserve this phone’s personal ownership. Choose its work-only scope.','close')
   ],v.plan==='profile'?'M-174 • Personal work profile • Work apps only':v.plan?'Ownership mismatch. This plan requires a company device.':'Choose a management mode first.')
  case 'mdm2':
   if(page==='start')return pane('Managed apps','open atlas',[
    open('atlas','Atlas 4.1','iOS • Approved update','map'),
    stop('old','Atlas 4.0','Android • Live','This was an iOS pilot request. Check the target platform and version.','map')
   ],'Deployment window • 10:00–11:00')
   if(page==='atlas')return pane('Assignments',v.all?'flip all':!v.pilot?'flip pilot':!v.required?'flip required':'open preview',[
    flip('all','All devices',v.all,'layers','820 iPhones • Includes pilot'),
    flip('pilot','Field pilot',v.pilot,'flag','10 iPhones'),
    flip('required','Required install',v.required,'download',v.required?'Install automatically':'Available on request'),
    open('preview','Review assignment','','list')
   ],'Atlas 4.1 • Select the smallest approved group.')
   if(page==='preview')return pane('Preflight',!v.all&&v.pilot&&v.required?'apply deploy':'back',[
    !v.all&&v.pilot&&v.required?apply('deploy','Run pilot','Sandbox only','play'):
    stop('scope','Run pilot','Preflight failed',v.all?'Too broad. Remove All devices.':!v.pilot?'The pilot group is missing.':'An available app is optional. The pilot requires automatic installation.','close')
   ],(v.all?820:v.pilot?10:0)+' targets • '+(v.required?'Required':'Available')+' • Limit 10','scope')
   if(page==='results')return pane('Install status','open log',[
    open('log','M-309','Failed • Open log','note'),
    stop('expand','Expand to full fleet','810 more devices','The rollout policy says to stop on any failure. Check the failed device first.','layers')
   ],'9 installed • 1 failed • 0 pending','pilot')
   return pane('M-309 · Install log','apply hold',[
    apply('hold','Hold expansion','Request space review','flag'),
    stop('retry','Retry immediately','Storage unchanged','The same shortage will block installation. Investigate before asking the device to retry.','review')
   ],'10:06 • Insufficient storage. Needs 1.2 GB free. Available 0.4 GB.')
  case 'mdm3':
   if(page==='start')return pane('Compliance','open record',[device('M-221','iOS • Access blocked'),other],'Report viewed at 10:04')
   if(page==='record')return pane('M-221 · Device',!v.evidence?'open timeline':!v.synced?'apply sync':'open result',[
    open('timeline','Check-in history',v.synced?'10:06 today':'Yesterday at 17:00','clock'),
    ...(v.synced?[open('result','View policy report','New result • 10:08','chart')]:[apply('sync','Request sync','Ask device to check in','review')]),
    stop('exempt','Exclude device','Exception required','This would avoid the check. Verify the recent update before considering any exception.','close')
   ],'Rule • Install the approved system update.')
   if(page==='timeline')return pane('Event history','apply evidence',[apply('evidence','Record timing','Return to device','clock')],'Yesterday 17:00 • Missing update. Today 09:04 • Owner reports update.'+(v.synced?' 10:06 • Device checked in.':' No later report received.'))
   return pane('Policy evaluation','apply confirm',[apply('confirm','Record result','Use latest evidence','note')],'10:06 • Online check-in. 10:08 • Required version observed. Update rule passed. All other rules passed.','policy')
  case 'mdm4':
   if(page==='start')return pane('Exit request','open fleet',[open('fleet','Match inventory','Identity access revoked • 09:50','list')],'Authorized • M-174 • Personal Android • Work profile only • Work files backed up.')
   if(page==='fleet')return pane('Device inventory','open record',[other,device('M-174','Personal • Android work profile')],'Look for the exact device ID.')
   if(page==='record')return pane('M-174 · Actions','open retire',[
    stop('wipe','Full device wipe','Unavailable for this enrollment','This is a personal phone. A whole-device wipe is outside the request.','close'),
    open('retire','Retire work profile','Review affected data','folder'),
    stop('hide','Archive inventory row','Hides this row only','Hiding a record says nothing about data still on the phone.','layers')
   ],'Personally owned • Android • Online')
   if(page==='retire')return pane('Scope preview',v.approval?'apply retire':'flip approval',[
    flip('approval','Scope matches approval',v.approval,'check','M-174 • Work profile only'),
    apply('retire','Simulate retirement','No real command sent','play')
   ],'Removes managed apps, settings and work data. Leaves personal apps and files on the device.')
   return pane('Retirement log','apply receipt',[apply('receipt','Check final receipt','Match IDs and scope','list')],'10:02 • Request sent to M-174. 10:05 • M-174 confirmed work profile removal.','policy')
 }
}

// Include the user’s constraints in the goal. Reject changes that grant extra
// permissions, broaden the scope or break functionality.
function phoneCheck(c,v){
 switch(c.id){
  case 'android1':return v.active?'':c.failure
  case 'android2':return v.mic?'Microphone access wasn’t approved. Turn it back off.':v.camera==='ask'?'The second scan asked again. The user wants repeated scans while using the app.':v.camera==='allow'?'':c.failure
  case 'android3':return v.blocked?'All alerts are off. Enable Relay first.':v.chatOff?'Team chat went quiet. Restore that category.':v.promos?'Promotions are interrupting work. Turn them off.':v.alerts?'':c.failure
  case 'android4':return v.cleared?'':c.failure
  case 'ios1':return v.off?'Cellular data is off for the whole device.':v.photos?'Photos could use the data plan. Switch it back off.':v.route?'':c.failure
  case 'ios2':return v.blacklist?'This list silences the apps it names. Use the allow list.':v.shop?'The Shop alert slipped through too. Remove Shop.':!v.relay?c.failure:!v.saveList?'Confirm the apps with Done.':''
  case 'ios3':return v.video?'Huddle also has video access. Remove it in Camera.':v.recorderOff?'Recorder lost access. Restore it before closing.':v.huddle?'':c.failure
  case 'ios4':return v.offload?'':c.failure
  case 'mdm1':return v.stage&&v.plan==='profile'?'':c.failure
  case 'mdm2':return v.hold?'':c.failure
  case 'mdm3':return v.confirm?'':c.failure
  case 'mdm4':return v.receipt?'':c.failure
 }
}
function phoneNext(c,s,view){
 if(!phoneCheck(c,s.flags))return {action:'test',title:c.test}
 const move=view.rows.find(r=>r.action===view.guide)
 return move||{action:'back',title:'Back'}
}
function phoneStep(c,s,action){
 if(s.done)return false
 const v=s.flags,view=phoneScreen(c,s)
 if(action==='test'){
  const error=phoneCheck(c,v)
  s.feedback=error
  if(!error){
   s.done=true;s.first=!db.phones[c.id]
   if(s.first){db.phones[c.id]=true;award(75,'labs')}
  }
  return true
 }
 if(action==='tip'){s.level=s.level===2?0:s.level+1;return true}
 if(action==='back'&&s.path.length>1){
  s.path.pop();s.feedback='';return true
 }
 const row=view.rows.find(r=>r.action===action)
 if(!row)return false
 const [op,key]=action.split(' ')
 s.feedback=''
 if(op==='stop'){s.feedback=row.reason;return true}
 if(op==='open')s.path.push(key)
 if(op==='flip'){
  v[key]=!v[key]
  if(key==='relay'||key==='shop')v.saveList=false
 }
 if(op==='pick'){
  if(c.id==='android2')v.camera=key
  if(c.id==='ios2')v.blacklist=key==='silence'
  if(c.id==='mdm1'){v.plan=key;v.stage=false}
 }
 if(op==='apply'){
  if(key==='sync'&&!v.evidence){s.feedback='First compare the last report with the owner’s update time.';return true}
  if(key==='retire'&&!v.approval){s.feedback='Confirm the scope against the approved request before continuing.';return true}
  v[key]=true
  if(['saveList','offload','evidence'].includes(key))s.path.pop()
  if(key==='reinstall')v.offload=false
  if(key==='sync')v.synced=true
  if(key==='deploy')s.path=['results']
  if(key==='retire')s.path=['receipt']
 }
 return true
}

function phoneSketch(os){
 return `<svg class="phoneSketch" aria-hidden="true" viewBox="0 0 114 84">
   <path fill="currentColor" opacity=".09" d="M13 48A37 37 0 1 1 87 48 37 37 0 1 1 13 48 M87 38h20v20H87z"/>
   <g stroke="currentColor" stroke-width="1.5"><path d="M11 16h8m-4-4v8m75-3h8m-4-4v8M4 65h6m-3-3v6"/><rect x="26" y="8" width="41" height="67" rx="8" fill="#1c2538"/>
   <rect x="30" y="12" width="33" height="54" rx="5" fill="currentColor" stroke="none"/>
   <path d="M41 70h10" stroke-linecap="round"/></g>
   <g fill="#1c2538"><rect x="${os==='ios'?39:45}" y="14" width="${os==='ios'?15:3}" height="3" rx="2"/><path opacity=".2" d="M30 50L63 25v29L35 66q-5 0-5-5z"/></g>
   <g class="phoneFloat" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
    ${os==='mdm'?' <rect x="49" y="25" width="50" height="38" rx="6" fill="#252745"/><path d="M54 34h39M58 41h19M58 47h28M58 53h14"/>':'<rect x="53" y="31" width="35" height="35" rx="10" fill="#172337"/><path d="M62 48l6 6 12-13" stroke-width="3.5"/>'}
   </g>
 </svg>`
}
function phoneList(){
 const list=Object.entries(phonePlatforms).map(([os,name],index)=>{
  const cases=phoneCases.filter(c=>c.os===os)
  return `<section class="panel phoneShelf phone-${os}">
   <div class="between"><div><span class="eyebrow">${['Start here','Next up','Admin console'][index]}</span><h2>${name}</h2><small>${cases.filter(c=>db.phones[c.id]).length} of 4 closed</small></div>${phoneSketch(os)}</div>
   ${cases.map(c=>goBtn('phones/'+c.id,`<span class="phoneTile">${I(c.icon,20)}</span><span class="grow">${esc(c.title)}<small>${db.phones[c.id]?'Closed · Replay':phoneMemory[c.id]?'Resume ticket':'Ticket 0'+c.id.at(-1)+' · 75 XP'}</small></span>${I(db.phones[c.id]?'ok':'right',17)}`,'phoneCard')).join('')}
  </section>`
 }).join('')
 return `${back('mobile','Mobile academy')}${heading('Mobile support tickets','Take a request, try a change and test it. Start with the gray briefcases if this is your first ticket. You can ask for a hint at any time.')}
 <div class="phoneShelves">${list}</div>
 <p>These practice phones and the mobile device management (MDM) console run entirely inside TechQuest. Real menus vary by version, manufacturer and organization. Closed tickets are saved. Open experiments reset on reload.</p>`
}
function phoneDiagram(view,v){
 if(['drawer','work'].includes(view.extra)){
  const work=view.extra==='work'
  const apps=work?[['note','Mail'],['calendar','Calendar'],['pair','Meet'],['folder','Files']]:[['compass','Maps'],['star','Photos'],['clock','Clock'],['note','Notes'],['pair','Chat'],['grid','Camera'],['book','Books'],['folder','Files']]
  return `<div class="phoneApps ${work&&!v.active?'paused':''}">${apps.map(([icon,name])=>`<span><span class="phoneTile">${I(icon,23)}${work?'<i></i>':''}</span>${name}</span>`).join('')}</div>`
 }
 const meter={
  atlas:[v.cleared?78:100,'Offline maps · 2.1 GB','Cache · '+(v.cleared?'0':'600')+' MB'],
  storage:[v.offload?96.88:99.38,'Used','Free · '+(v.offload?'4':'0.8')+' GB'],
  scope:[v.all?100:v.pilot?1.22:0,'In scope','Fleet · 820'],
  pilot:[90,'Installed · 9','Review · 1'],
  policy:[100,'Check-in','Confirmed']
 }[view.extra]
 return meter?`<div class="phoneMeter"><div style="width:${meter[0]}%"></div></div><div class="phoneMeterKey">${meter[1]}<span>${meter[2]}</span></div>`:''
}
function phoneDevice(c,s,view,next){
 const admin=c.os==='mdm'
 const v=s.flags
 const receipt=v.stage?'Enrollment plan staged':v.hold?'Expansion on hold':v.confirm?'New policy result recorded':v.receipt?'Retirement receipt verified':''
 const top=admin?`<div class="phoneClock">${I('layers',18)} Cedar MDM <span>Sandbox</span></div>`:
  `<div class="phoneClock">9:41<span class="phoneLens"></span><svg aria-hidden="true" width="46" height="13" fill="currentColor" viewBox="0 0 46 13"><path d="M1 12V9h3v3zm4 0V7h3v5zm4 0V5h3v7zm4 0V2h3v10zM25 4h15v5H25zm19 1h2v3h-2z"/><rect x="23" y="2" width="20" height="9" rx="2" fill="none" stroke="currentColor"/></svg></div>`
 const mark=action=>next.action===action&&s.level===2?' phoneSpot':''
 return `<section id="phoneDevice" aria-label="Simulated ${phonePlatforms[c.os]} ${admin?'console':'phone'}">
  ${top}
  <div class="phoneScreen">
   <div class="phoneNav">${s.path.length>1?btn('phone-back',I('back',17)+'Back','phoneBack'+mark('back')):`<span>${admin?'Operations':c.os==='ios'?'iPhone':'Android'}</span>`}</div>
   <h2 id="phoneCurrent" tabindex="-1">${esc(view.title)}</h2>
   ${view.summary?'<p>'+esc(view.summary)+'</p>':''}
   ${phoneDiagram(view,s.flags)}
   ${receipt?'<div class="phoneStamped">'+I('ok',19)+receipt+'</div>':''}
   <div class="phoneRows">${view.rows.map(r=>{
    const toggle=r.type==='switch',radio=r.type==='pick'
    if(receipt&&r.type==='apply')return ''
    return `<button type="button" class="phoneRow ${r.type==='apply'?'phoneApply':''}${mark(r.action)}" data-act="phone-${r.action}" ${toggle?'role="switch" aria-checked="'+r.on+'"':radio?'aria-pressed="'+r.on+'"':''}>
     ${radio?I(r.on?'ok':'circle',23):'<span class="phoneTile">'+I(r.icon,18)+'</span>'}
     <span class="grow">${esc(r.title)}${r.note?'<small>'+esc(r.note)+'</small>':''}</span>
     ${toggle?'<span aria-hidden="true" class="phoneSlider"></span>':radio?'':I('right',17)}
    </button>`
   }).join('')}</div>
  </div>
  ${admin?'':'<span class="phoneBottom"></span>'}
 </section>`
}
function phoneView(id){
 const c=phoneCases.find(x=>x.id===id)
 if(!c)return phoneList()
 const s=phoneState(id),view=phoneScreen(c,s),next=phoneNext(c,s,view)
 const another=phoneCases.find(item=>item!==c&&item.os===c.os&&!db.phones[item.id])||phoneCases.find(item=>item!==c&&!db.phones[item.id])
 const guide=s.level===1?c.clue:s.level===2?'Choose “'+next.title+'”. Follow the highlighted control.':''
 const closed=`<div class="phoneClosed">${chest}<span class="eyebrow">Ticket closed ${s.first?'· +75 XP':'· Replay'}</span><h2 id="phoneCurrent" tabindex="-1">${esc(c.test)}</h2>
  <p>${esc(c.success)}</p>
  <details class="phoneNote"><summary>See a sample handoff</summary>
   <strong>Finding</strong><p>${esc(phoneNotes[c.id][0])}</p>
   <strong>Change</strong><p>${esc(phoneNotes[c.id][1])}</p>
   <strong>Verification</strong><p>${esc(c.success)}</p>
   ${btn('phone-note',I('download',16)+'Save example (.txt)','textbtn accent')}
  </details>
  <small>${esc(c.clue)}</small>
  <div class="actions">${another?goBtn('phones/'+another.id,'Next ticket'+I('arrow',16),'primary'):goBtn('mobile','Mobile academy','primary')}${goBtn('phones','All tickets')}</div></div>`
 return `${back('phones','Mobile support tickets')}
 <div class="phoneBench phone-${c.os}">
  <section class="phoneBrief">
   <span class="eyebrow">${I(c.icon)} ${phonePlatforms[c.os]} · Ticket 0${id.at(-1)} ${db.phones[id]?'· Closed':'· 75 XP'}</span>
   <h1>${esc(c.title)}</h1>
   <div class="phoneQuote"><strong>Support request</strong><p>“${esc(c.request)}”</p></div>
   <h2>Your task</h2><p>${esc(c.goal)}</p>
   ${s.done?'':`<p>Use the ${c.os==='mdm'?'console':'practice phone'}, then select <strong>${esc(c.test)}</strong> to check your work.</p>`}
   <div class="actions">
    ${goBtn('mobile/'+c.id,I('book',17)+'Read the lesson')}
    ${btn('phone-reset',I('review',16)+(s.done?'Replay':'Start over'),'textbtn')}
   </div>
   <small>Simulation only. ${s.done?'You can practice again without changing your score.':'You can return from the lesson without losing your place. Reloading resets this attempt.'}</small>
  </section>
  <div class="phoneStage">
   ${glimmers(10)}
   ${s.done?closed:`${phoneDevice(c,s,view,next)}
   <div class="phoneFoot">
    <div role="status" id="phoneReply" tabindex="-1">${s.feedback?'<div class="phoneProblem">'+esc(s.feedback)+'</div>':''}${guide?'<div class="phoneGuide">'+esc(guide)+'</div>':''}</div>
    <div class="phoneActions">${btn('phone-test',I('play',16)+esc(c.test),'primary'+(next.action==='test'&&s.level===2?' phoneSpot':''))}${btn('phone-tip',I('lamp',16)+['Hint','Show me','Hide hint'][s.level],'soft')}</div>
   </div>`}
  </div>
 </div>`
}
function phoneAction(op,a,b,target){
 const c=phoneCases.find(x=>x.id===arg)
 if(!c||route!=='phones')return
 const fromHelp=modal.open
 if(fromHelp)modal.close()
 const s=phoneState(c.id)
 if(op==='phone-note'){
  if(s.done)download('TechQuest-ticket-'+c.id+'.txt',phoneReport(c),'text/plain;charset=utf-8')
  return
 }
 if(op==='phone-reset')delete phoneMemory[c.id]
 else if(fromHelp&&op==='phone-tip')s.level=2
 else if(!phoneStep(c,s,op.slice(6)+(a?' '+a:'')))return
 render(true)
 const reply=!!s.feedback&&op!=='phone-reset'
 const dest=op==='phone-reset'||s.done?'#phoneCurrent':op==='phone-tip'&&s.level===2?'.phoneSpot':reply?'#phoneReply':op==='phone-tip'?'[data-act="phone-tip"]':op==='phone-flip'||op==='phone-pick'?'[data-act="'+op+' '+a+'"]':'#phoneCurrent'
 const el=$(dest)||$('#phoneCurrent')
 el?.focus({preventScroll:true})
 if(reply||op==='phone-tip'||s.done||op==='phone-reset'||op==='phone-open'||op==='phone-back'||op==='phone-apply'){
  el?.scrollIntoView?.({block:'nearest'})
 }
}

