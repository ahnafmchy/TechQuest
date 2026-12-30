// A file editor and terminal share one virtual disk per platform. The grader
// compares resulting files, not a typed command or a click sequence.
const machines={linux:['Linux','Bash · /home/alex'],win:['Windows','PowerShell aliases · C:\\Users\\Jordan'],mac:['macOS','Zsh · /Users/alex']}
const workOrders=[
 ['Preserve the handoff','Make an exact copy of Documents/notes.txt in a new folder named archive. Use the same filename.','archive/notes.txt','@Documents/notes.txt','mkdir archive && cp Documents/notes.txt archive/'],
 ['Isolate failures','Save only ERROR lines from logs/app.log in errors.txt. Preserve order and duplicates.','errors.txt','08:02 ERROR queue full\n08:04 ERROR db timeout\n08:06 ERROR db timeout\n','grep ERROR logs/app.log > errors.txt'],
 ['Priority dispatch','Read Tickets/inbox.csv and write only the two P1 ticket IDs into priority.txt, one per line in arrival order.','priority.txt','T44\nT46\n','grep ",P1," Tickets/inbox.csv | cut -d, -f1 > priority.txt'],
 ['Restore the worker budget','Create a backup of config/service.conf as config/service.bak, then set workers to 6 in the original. Preserve port, mode and line order.','config/service.conf','port=8000\nworkers=6\nmode=development\n','cp config/service.conf config/service.bak\nOpen the original in Files, change workers and save.'],
 ['Group failing endpoints','Write the unique request paths with status 503 from logs/access.log to unavailable.txt, one per line, sorted.','unavailable.txt','/orders\n','grep " 503$" logs/access.log | cut -d" " -f2 | sort -u > unavailable.txt'],
 ['Normalize asset ownership','Get the unique team names in Downloads/assets.csv, without the header. Alphabetize and uppercase the names in teams.txt.','teams.txt','PLATFORM\nSUPPORT\n','tail -n 2 Downloads/assets.csv | cut -d, -f2 | sort -u | tr a-z A-Z > teams.txt'],
 ['Count timeouts','Write the number of lines containing timeout in logs/app.log into metrics/count.txt. No filename or label.','metrics/count.txt','2\n','mkdir -p metrics && grep timeout logs/app.log | wc -l > metrics/count.txt'],
 ['Create the evidence bundle','Write the first two lines of logs/app.log and the last line of logs/access.log, in that order, to bundle/sample.txt.','bundle/sample.txt','08:00 INFO api ready\n08:02 ERROR queue full\nPOST /orders 503\n','mkdir -p bundle\nhead -n 2 logs/app.log > bundle/sample.txt\ntail -n 1 logs/access.log >> bundle/sample.txt'],
 ['Release manifest','In Projects/release.json create a JSON object with service "desk", port 8000 as a number, and enabled as Boolean true.','Projects/release.json','{"service":"desk","port":8000,"enabled":true}',"echo '{\"service\":\"desk\",\"port\":8000,\"enabled\":true}' > Projects/release.json"],
 ['Build a service list','For all open tickets in Tickets/inbox.csv, save the service names in alphabetical order to report/services.txt. Skip the header.','report/services.txt','api\ndb\nmail\nqueue\n','mkdir -p report && grep -v "^id," Tickets/inbox.csv | cut -d, -f3 | sort > report/services.txt'],
 ['Prepare an escalation','Write the earliest error in logs/app.log followed by the final warning, each on its own line in bundle/escalation.txt.','bundle/escalation.txt','08:02 ERROR queue full\n08:05 WARN connection reset\n','mkdir -p bundle\ngrep ERROR logs/app.log | head -n 1 > bundle/escalation.txt\ngrep WARN logs/app.log | tail -n 1 >> bundle/escalation.txt'],
 ['Reconcile a queue','Build a sorted, distinct list of every ticket ID across Tickets/closed.txt and Tickets/inbox.csv in report/all-ids.txt. The header is not a ticket.','report/all-ids.txt','T12\nT26\nT35\nT44\nT45\nT46\nT47\n','mkdir -p report\ncut -d, -f1 Tickets/inbox.csv | grep -v "^id$" > open.txt\ncat open.txt Tickets/closed.txt | sort -u > report/all-ids.txt']
]
function checkOrder(s,index){
 const [title,desc,file,expected]=workOrders[index],base=s.home+'/'
 const v=s.fs[base+file]
 if(typeof v!=='string')return 'Missing '+file+' under your home folder.'
 if(expected.startsWith('@')){
   const original=vSh.seed(s.os).fs[base+expected.slice(1)]
   if(v!==original||s.fs[base+expected.slice(1)]!==original)return 'Both copies must match the original, including line endings.'
 }else if(file.endsWith('.json')){
   try{if(!jsonEqual(JSON.parse(v),JSON.parse(expected)))return 'Check the field names and value types.'}catch(e){return 'The manifest is not valid JSON.'}
 }else{
   const norm=t=>t.replace(/\r\n/g,'\n').replace(/\n$/,'')
   const actual=norm(v).split('\n'),wanted=norm(expected).split('\n')
   if(actual.length!==wanted.length)return 'Found '+actual.length+' lines. Expected '+wanted.length+'.'
   const i=actual.findIndex((x,i)=>x!==wanted[i]);if(i!==-1)return 'Line '+(i+1)+' differs. Check order, spacing and case.'
   if(file==='config/service.conf'&&s.fs[base+'config/service.bak']!==vSh.seed(s.os).fs[base+file])return 'Keep an exact copy of the original configuration in config/service.bak.'
 }
 return ''
}
function validateMachines(d){
 if(d.machines===undefined)d.machines={}
 if(!d.machines||typeof d.machines!=='object'||Array.isArray(d.machines))throw Error('Invalid machine profile')
 for(const [key,v] of Object.entries(d.machines)){
   if(!Object.hasOwn(machines,key)||!v||!vSh.valid(v.shell)||v.shell.os!==key||typeof v.input!=='string'||!Number.isInteger(v.order)||!workOrders[v.order]||!Array.isArray(v.done)||v.done.some(i=>!Number.isInteger(i)||!workOrders[i]))throw Error('Invalid virtual machine')
 }
}
function activeDesk(){
 if(route==='vm')return db.vms[arg]
 if(!Object.hasOwn(machines,arg))return null
 if(!db.machines[arg]){db.machines[arg]={shell:vSh.seed(arg),order:0,input:'',done:[]};save()}
 return db.machines[arg]
}
function deskExplorer(s){
 const files=vSh.children(s,s.cwd)
 return `<div class="between"><h3>Files</h3><div class="flex">${btn('desk-home',I('home',16),'iconbtn','Go to home folder')}${btn('desk-parent',I('up',16),'iconbtn','Parent folder')}${btn('desk-folder','+ Folder','textbtn accent')}${btn('desk-new','+ File','textbtn accent')}</div></div>
 <pre class="crumb">${esc(vSh.show(s,s.cwd))}</pre><div class="filelist">${files.map((f,i)=>[f,i]).sort(([a],[b])=>Number(s.fs[b]===null)-Number(s.fs[a]===null)).map(([f,i])=>btn('desk-open '+i,I(s.fs[f]===null?'folder':'note',17)+'<span class="grow">'+esc(vSh.name(f))+'</span>'+(s.fs[f]===null?I('right',14):''),'rowpick')).join('')||'<p>This folder is empty.</p>'}</div>`
}
function deskView(){
 const d=activeDesk()
 if(!d)return back('labs','Practice labs')+heading('Shell workshop','Choose a virtual machine. Each has a separate disk, saved locally between sessions.')+'<div class="pathgrid">'+Object.entries(machines).map(([id,[name,shell]],i)=>goBtn('console/'+id,tile(byTrack.get(['delivery','network','systems'][i]))+'<span class="cardinner"><h3>'+name+'</h3><p>'+esc(shell)+'</p><small>'+(db.machines[id]?.done.length||0)+' / '+workOrders.length+' tasks</small></span>','pathCard')).join('')+'</div><p>Use the shell, the file editor, or both. Windows mode includes common PowerShell aliases alongside the shared text tools. All three emulate a limited set of commands. Your real files stay separate.</p>'
 const s=d.shell,[name,desc,file,expected,hint]=workOrders[d.order],done=d.done.includes(d.order)
 return `<div class="between">${back('console','Switch machine')}${btn('desk-reset',I('review',16)+'Reset disk','textbtn')}</div>
 <div class="between"><h1>${machines[arg][0]} workshop</h1><span class="tag">${d.done.length} / ${workOrders.length} tasks</span></div>
 <section class="panel deskTicket"><div class="between"><div class="eyebrow">${I('flag',15)} Work order ${d.order+1}</div><select aria-label="Work order" id="orderPick">${workOrders.map((x,i)=>`<option value="${i}" ${d.order===i?'selected':''}>${d.done.includes(i)?'✓ ':''}${i+1}. ${esc(x[0])}</option>`).join('')}</select></div>
 <p>${esc(desc)}</p><small>Paths start at your home folder. The check reads the files you produce.</small>
 <div class="actions">${btn('desk-check',I('check',17)+(done?'Check again':'Check files · 25 XP'),'primary')}${done?btn('desk-next','Next task '+I('arrow',16),'soft'):''}${btn('desk-hint',I('lamp',16)+'Show one solution','textbtn')}</div><div id="deskMsg" role="status">${done?'<p class="success">Completed previously</p>':''}</div></section>
 <div class="deskgrid"><div class="panel deskShell"><div class="between"><h3>Terminal</h3><span class="tag">${esc(s.user)} · ${esc(s.host)}</span></div><div id="deskConsole">${termWidget(s,d.input,true)}</div><div class="actions">${btn('run','Run command '+I('play',15),'soft')}${btn('desk-clear','Clear','textbtn')}</div></div><div class="panel" id="deskExplorer">${deskExplorer(s)}</div></div>`
}
function deskAction(op,a){
 const d=activeDesk();if(!d)return
 const s=d.shell
 function refresh(){
   if(route==='vm'){d.checks=null;save();vmRefresh();return}
   $('#deskConsole').innerHTML=termWidget(s,d.input,true);$('#deskExplorer').innerHTML=deskExplorer(s)
   $('#output').scrollTop=$('#output').scrollHeight;$('#cmd').focus({preventScroll:true})
   $('#deskMsg').innerHTML='';save()
 }
 if(op==='run'||op==='desk-clear'){vSh.run(s,op==='run'?d.input:'clear');d.input='';refresh();return}
 if(op==='desk-parent'||op==='desk-home'){s.prev=s.cwd;s.cwd=op==='desk-home'?s.home:vSh.parent(s.cwd);refresh();return}
 if(op==='desk-reset'){confirmAction('Reset this disk?','Recreate the '+machines[arg][0]+' files and clear its terminal history. Completed tasks and XP are preserved.','desk-wipe','Reset disk');return}
 if(op==='desk-wipe'){modal.close();d.shell=vSh.seed(arg);d.input='';save();render(true);return}
 if(op==='desk-hint'){pop('One way to solve it',(d.order===0?'<p>In Files, return home and use + Folder to make archive. Open Documents, select notes.txt, choose Save a copy and pick the new folder.</p>':'')+'<p>From the shell, start in your home folder.</p><pre>'+esc(workOrders[d.order][4])+'</pre>');return}
 if(op==='desk-check'){
   const error=checkOrder(s,d.order)
   if(!error&&!d.done.includes(d.order)){d.done.push(d.order);db.labs.files=(db.labs.files||0)+1;award(25,'labs');render(true);toast('Files verified · +25 XP')}
   $('#deskMsg').innerHTML=error?'<p class="error">'+esc(error)+'</p>':'<p class="success">Verified. The files match this work order.</p>';return
 }
 if(op==='desk-next'){d.order=workOrders.findIndex((x,i)=>!d.done.includes(i));if(d.order<0)d.order=0;save();render(true);return}
 if(op==='desk-folder'){
   pop('Create folder',`<label>Folder name<input id="filePath" maxlength="180" autocapitalize="off"></label><small id="fileError"></small><div class="actions">${btn('desk-save folder','Create folder','primary')}${btn('close','Cancel')}</div>`);return
 }
 if(op==='desk-copy'){
   const file=vSh.name(vSh.path(s,$('#filePath').value))
   const folders=Object.keys(s.fs).filter(p=>s.fs[p]===null&&(p===s.home||p.startsWith(s.home+'/')||p==='/tmp'||p.startsWith('/tmp/'))).sort()
   const body=$('#fileContent').value
   pop('Save a copy',`<label>Destination<select id="copyDestination">${folders.map(p=>`<option value="${esc(p)}" ${p===s.home?'selected':''}>${esc(vSh.show(s,p))}</option>`).join('')}</select></label>
    <label>File name<input id="filePath" value="${esc(file)}" autocapitalize="off" maxlength="180"></label>
    <label>Contents<textarea id="fileContent" rows="6" maxlength="32768" spellcheck="false"></textarea></label>
    <small id="fileError">An existing file cannot be replaced here.</small><div class="actions">${btn('desk-save create','Save a copy','primary')}${btn('close','Cancel')}</div>`)
   $('#fileContent').value=body;return
 }
 if(op==='desk-open'||op==='desk-new'){
   const p=op==='desk-open'?vSh.children(s,s.cwd)[Number(a)]:null
   if(p&&s.fs[p]===null){s.prev=s.cwd;s.cwd=p;refresh();return}
   pop(p?'Edit file':'Create file',`<label>File name<input id="filePath" autocapitalize="off" value="${esc(p?vSh.name(p):'')}" maxlength="180" ${p?'readonly':''}></label><label>Contents<textarea id="fileContent" rows="10" maxlength="32768" spellcheck="false"></textarea></label><small id="fileError"></small><div class="actions">${btn('desk-save '+(p?'edit':'create'),'Save file','primary')}${p?btn('desk-copy','Save a copy'):''}${btn('close','Cancel')}</div>`)
   $('#fileContent').value=p?s.fs[p]:''
   return
 }
 if(op==='desk-save'){
   const file=$('#filePath').value,p=vSh.path(s,file,a==='create'&&$('#copyDestination')?.value||s.cwd)
   try{
     if(!file.trim()||/[\\/]/.test(file)||['.','..','~'].includes(file))throw Error('Enter a single filename in this folder.')
     if(a!=='edit'&&Object.hasOwn(s.fs,p))throw Error('That name is taken.')
     vSh.put(s,p,a==='folder'?null:$('#fileContent').value);modal.close();refresh();toast(a==='folder'?'Folder created':'File saved')
   }catch(e){$('#fileError').textContent=e.message}
 }
}
