// Miniature isolated command interpreter. All files are virtual, commands
// use an allowlist of built-ins. No execution on the learner's device.
const vSh=(()=>{
 const commands='ls ll dir pwd cd tree cat less more head tail grep sort uniq cut tr wc echo printf mkdir touch cp mv rm rmdir date whoami hostname uname history clear find df du stat file id env printenv export unset which true false help basename dirname realpath diff who ps'.split(' ')
 const aliases={'get-location':'pwd','get-childitem':'ls','set-location':'cd','get-content':'cat','new-item':'touch','copy-item':'cp','move-item':'mv','remove-item':'rm','write-output':'echo','clear-host':'clear',cls:'clear',dir:'ls',type:'cat',less:'cat',more:'cat',chdir:'cd',copy:'cp',move:'mv',del:'rm'}
 const parent=p=>p.slice(0,p.lastIndexOf('/'))||'/',name=p=>p.split('/').pop()||'/'
 const ref=(s,p)=>Object.hasOwn(s.fs,p)?s.fs[p]:undefined
 const isDir=(s,p)=>ref(s,p)===null
 const children=(s,p)=>Object.keys(s.fs).filter(k=>k!=='/'&&parent(k)===p).sort((a,b)=>name(a).localeCompare(name(b)))
 const show=(s,p)=>s.os==='win'?'C:'+p.replaceAll('/','\\'):p
 function path(s,key='.',base=s.cwd){
   if(s.os==='win')key=key.replace(/^C:/i,'').replaceAll('\\','/')
   key=key.replace(/^~(?=\/|$)/,s.home)
   const parts=key.startsWith('/')?[]:base.split('/').filter(Boolean)
   for(const n of key.split('/')){
     if(n==='..')parts.pop()
     else if(n&&n!=='.')parts.push(n)
   }
   const p='/'+parts.join('/')
   if(s.os==='linux'||Object.hasOwn(s.fs,p))return p
   let result=''
   for(const part of parts){
     const next=result+'/'+part
     result=Object.keys(s.fs).find(k=>k.toLowerCase()===next.toLowerCase())||next
   }
   return result||'/'
 }
 const cmdPrompt=s=>s.os==='win'?'PS '+show(s,s.cwd)+'>':s.user+'@'+s.host+':'+(s.cwd===s.home?'~':s.cwd.startsWith(s.home+'/')?'~'+s.cwd.slice(s.home.length):s.cwd)+(s.os==='mac'?' %':' $')
 function seed(os='linux',id='free'){
   const user=id==='disk-space'?'maya':os==='win'?'Jordan':'alex',home=(os==='linux'?'/home/':'/Users/')+user
   const host=id==='systemd-dropin'?'worker-3':{win:'DESK-07',mac:'studio',linux:'node-01'}[os]
   const s={os,user,home,host,cwd:home,prev:'',fs:{'/':null},env:{HOME:home,USER:user,PATH:os==='win'?'C:\\Windows\\System32':'/usr/local/bin:/usr/bin:/bin',SHELL:os==='win'?'pwsh':os==='mac'?'/bin/zsh':'/bin/bash'},log:[],hist:[],last:0}
   function add(key,text=null){
     const p=path(s,key)
     if(p!=='/'&&!isDir(s,parent(p)))add(parent(p))
     s.fs[p]=text
   }
   for(const d of [home,'Desktop','Documents','Downloads','Pictures','Music','Projects','Documents/Reports','.config','/tmp'])add(d)
   if(os!=='win'){
     for(const item of ['/usr/local/bin','/bin','/etc','/var/log','/opt','/srv'])add(item)
     add('/etc/hosts','127.0.0.1 localhost\n::1 localhost\n')
     add('/etc/hostname',host+'\n')
     add('/var/log/system.log','08:30 boot complete\n08:31 network ready\n08:32 desk-agent ready\n')
     add(os==='mac'?'.zshrc':'.bashrc','# TechQuest practice account\n')
     if(os==='mac'){add('/Applications');add('Library');add('Movies')}
     else add('/etc/os-release','NAME="Ubuntu"\nVERSION_ID="24.04"\n')
   }else{add('/Windows/System32');add('/Program Files');add('/Users/Public');add('AppData/Local');s.env.USERPROFILE=show(s,home);s.env.HOME=s.env.USERPROFILE;s.env.USERNAME=user;s.env.COMPUTERNAME=host}
   add('Documents/notes.txt','Team handoff\nCheck the queue before restarting workers.\nRecord the result.\n')
   add('Downloads/assets.csv','host,team\nnode-01,support\nnode-02,platform\n')
   add('Projects/status.json','{"service":"desk","state":"healthy"}\n')
   add('README.txt','TechQuest local lab\nTry pwd, ls -la, cd Documents, cat notes.txt and help.\n')
   if(id==='disk-space'){
     for(const d of ['Movies/Render Cache','Movies/Exports','Movies/Source','Library/Caches'])add(d)
     add('Movies/Render Cache/project.index','project=Orchid\nlast_build=2026-07-01\n')
     add('Movies/Source/shot-list.csv','scene,clip\n1,A1\n')
   }
   if(id==='systemd-dropin'){
     add('/etc/systemd/system/ledger.service','[Service]\nExecStart=/opt/ledger --root /srv/ledger/v1\n')
     add('/etc/systemd/system/ledger.service.d/root.conf','[Service]\nExecStart=\nExecStart=/opt/ledger --root /srv/ledger/v2\n')
     add('/srv/ledger/v1');add('/srv/ledger/v2')
   }
   if(id==='inode-pressure')for(const d of ['incoming','retry'])add('/var/spool/metrics/'+d)
   if(id==='trace-handoff')for(const [i,f] of ['gateway','export','storage','billing'].entries())add(f+'.log','14:01:44Z trace=tx-905 status=200\n'+(i<3?byId.get(id).lab.steps[i][2]+'\n':'')+'14:02:13Z trace=tx-914 status=200\n')
   if(id==='secret-inventory')for(const [i,f] of ['declared','live','next'].entries())add(f+'.txt',byId.get(id).lab.steps[i][2]+'\n'+(i?'':'nightly    export:v1   finance\n')+'reporter   stats:v1    data\n')
   if(id==='bash-path'){s.env.report='/tmp/Field Ops/daily.csv';add(s.env.report,'id,status\n'+Array.from({length:131},(_,i)=>(i+1)+',ok\n').join(''))}
   if(id==='git-index'){add('.git/HEAD','ref: refs/heads/main\n');add('worker.py','timeout = 90\n');add('scratch.txt','Recheck timeout\n')}
   if(id==='git-inverse'){add('.git/HEAD','ref: refs/heads/repair\n');add('desk.ini','alerts = off\n')}
   if(id==='terraform-first-plan')add('main.tf','resource "aws_instance" "desk" {\n  tags = { Owner = "service-desk" }\n}\n')
   if(id==='free'){
     add('logs/app.log','08:00 INFO api ready\n08:02 ERROR queue full\n08:03 INFO retry pending\n08:04 ERROR db timeout\n08:05 WARN connection reset\n08:06 ERROR db timeout\n')
     add('logs/access.log','GET / 200\nPOST /orders 503\nGET /health 200\nPOST /orders 503\n')
     add('config/service.conf','port=8000\nworkers=2\nmode=development\n')
     add('Tickets/inbox.csv','id,priority,service\nT44,P1,api\nT45,P2,db\nT46,P1,queue\nT47,P3,mail\n')
     add('Tickets/closed.txt','T12\nT26\nT35\n')
   }
   return s
 }
 function ensure(q,d){
   if(!d.shell){
     d.shell=seed(['pwsh','PowerShell'].includes(q.lab.shell)?'win':q.id==='disk-space'?'mac':'linux',q.id)
     if(d.history.length){
       const inputs=d.history.slice()
       d.history=[]
       for(const input of inputs)run(d.shell,input,q,d)
     }
   }
   return d.shell
 }
 function valid(s){
   const str=v=>typeof v==='string',list=v=>Array.isArray(v)&&v.length<=150
   return s&&['linux','mac','win'].includes(s.os)&&[s.cwd,s.home,s.user,s.host,s.prev].every(str)&&typeof s.fs==='object'&&s.fs!==null&&!Array.isArray(s.fs)&&isDir(s,s.cwd)&&isDir(s,s.home)&&isDir(s,'/')&&Object.keys(s.fs).length<=350&&Object.entries(s.fs).every(([p,c])=>p.startsWith('/')&&p.length<=512&&(c===null||str(c)&&c.length<=32768))&&s.env&&typeof s.env==='object'&&!Array.isArray(s.env)&&Object.values(s.env).every(str)&&list(s.hist)&&s.hist.every(str)&&list(s.log)&&s.log.every(x=>Array.isArray(x)&&x.length===4&&x.slice(0,3).every(str))&&Number.isInteger(s.last)
 }
 const bytes=t=>encodeURIComponent(t.replace(/[\uD800-\uDFFF]/g,'?')).replace(/%[0-9A-F]{2}/g,'x').length
 const lines=x=>x?x.replace(/\n$/,'').split('\n'):[]
 const join=x=>x.length?x.join('\n')+'\n':''
 function wild(pattern,v){
   let i=0,j=0,star=-1,mark=0
   while(j<v.length){
     if(pattern[i]==='?'||pattern[i]===v[j]){i++;j++}
     else if(pattern[i]==='*'){star=i++;mark=j}
     else if(star>=0){i=star+1;j=++mark}
     else return false
   }
   return /^\**$/.test(pattern.slice(i))
 }
 function fail(msg,code=1){const e=Error(msg);e.code=code;throw e}
 function requireEntry(s,p,cmd){
   if(ref(s,p)===undefined)fail(cmd+': '+show(s,p)+': No such file or directory')
   return s.fs[p]
 }
 function canWrite(s,p){
   if(!p.startsWith(s.home+'/')&&!p.startsWith('/tmp/'))fail('Permission denied: '+show(s,p))
   if(p.length>512||p.includes('\0'))fail('Invalid path or name too long')
   if(!isDir(s,parent(p)))fail(show(s,parent(p))+': No such directory')
 }
 function put(s,p,value){
   canWrite(s,p)
   if(isDir(s,p))fail(show(s,p)+': Is a directory')
   if(value===null&&ref(s,p)!==undefined)fail(show(s,p)+': File exists')
   if((value||'').length>32768||Object.keys(s.fs).length>=340||JSON.stringify(s.fs).length+(value||'').length>108000)fail('Lab storage limit reached. Remove a scratch file or reset this lab.')
   s.fs[p]=value
 }
 function tokens(s,src){
   const out=[]
   let word='',quote='',used=false,glob=false
   function flush(){
     if(!used)return
     if(s.os==='win'&&glob)word=word.replaceAll('\\','/')
     const opts=glob?children(s,parent(path(s,word))).filter(p=>wild(name(word),name(p))&&(!name(p).startsWith('.')||name(word).startsWith('.'))).map(p=>word.slice(0,word.lastIndexOf('/')+1)+name(p)):[]
     out.push(...(opts.length?opts:[word]))
     if(out.length>500)fail('Too many arguments')
     word='';used=false;glob=false
   }
   for(let i=0;i<src.length;i++){
     const c=src[i]
     if(!quote&&/\s/.test(c)){flush();continue}
     if(!quote&&(c==="'"||c==='"')){quote=c;used=true;continue}
     if(c===quote){quote='';continue}
     if(c==='\\'&&quote!=="'"&&s.os!=='win'){
       const ch=src[++i]
       if(!ch)fail('Missing character after backslash',2)
       word+=quote&&!'$"\\'.includes(ch)?'\\'+ch:ch;used=true;continue
     }
     if(c==='$'&&quote!=="'"){
       const m=src.slice(i).match(/^\$(?:\{([a-zA-Z_]\w*)\}|(?:env:)?([a-zA-Z_]\w*|\?))/i)
       if(m){
         const typed=m[1]||m[2],k=s.os==='win'?Object.keys(s.env).find(v=>v.toLowerCase()===typed.toLowerCase())||typed.toUpperCase():typed,v=k==='?'?String(s.last):k==='PWD'?show(s,s.cwd):Object.hasOwn(s.env,k)?s.env[k]:''
         if(!quote&&s.os!=='win'){
           const parts=v.split(/\s+/)
           for(let j=0;j<parts.length;j++){if(j)flush();word+=parts[j];used||=!!parts[j]}
         }else{word+=v;used=true}
         i+=m[0].length-1;continue
       }
     }
     if(!quote&&'*?'.includes(c))glob=true
     word+=c;used=true
   }
   if(quote)fail('Unterminated quote',2)
   flush();return out
 }
 function split(s,src){
   const a=[];let start=0,quote=''
   for(let i=0;i<src.length;i++){
     const c=src[i]
     if(c==='\\'&&s.os!=='win'&&quote!=="'"){i++;continue}
     if(quote){if(c===quote)quote='';continue}
     if(c==="'"||c==='"'){quote=c;continue}
     if(c==='#'&&(i===0||/\s/.test(src[i-1]))){src=src.slice(0,i);break}
     if(!'|;&<>'.includes(c))continue
     const op=src[i+1]===c&&'|&>'.includes(c)?c+c:c
     a.push(src.slice(start,i).trim(),op);i+=op.length-1;start=i+1
   }
   a.push(src.slice(start).trim())
   if(a.length>65)fail('Maximum 32 operators in one line',2)
   return a
 }
 function readFile(s,p,cmd){
   const value=requireEntry(s,p,cmd)
   if(value===null)fail(cmd+': '+show(s,p)+': Is a directory')
   return value
 }

 function runSimple(s,args,stdin,piped=false){
   let [cmd,...a]=args
   if(!cmd)return ''
   if(s.os==='win'){
     cmd=cmd.toLowerCase()
     if(cmd==='select-string'){
       let query,paths=[]
       for(let i=0;i<a.length;i++){
         if(/^-pattern$/i.test(a[i]))query=a[++i]
         else if(/^-path$/i.test(a[i]))paths.push(a[++i])
         else if(!query)query=a[i]
         else paths.push(a[i])
       }
       if(!query||paths.some(x=>!x))fail('Select-String: supply a pattern and file')
       return runSimple(s,['grep','-in',query,...paths],stdin,piped)
     }
     if(['get-childitem','set-location','get-content','copy-item','move-item','remove-item','new-item'].includes(cmd)){
       a=a.filter(key=>!/^-(path|literalpath|destination)$/i.test(key))
       if(cmd==='new-item'){
         const at=a.findIndex(key=>/^-(itemtype|type)$/i.test(key))
         if(at!==-1){
           const type=a.splice(at,2)[1]
           if(/^directory$/i.test(type))cmd='mkdir'
           else if(!/^file$/i.test(type))fail('New-Item: choose File or Directory')
         }
       }
     }
   }
   if(cmd==='ll'){cmd='ls';a.unshift('-la')}
   if(Object.hasOwn(aliases,cmd))cmd=aliases[cmd]
   const resolve=x=>path(s,x)
   const flags=a.filter(x=>x[0]==='-'&&x!=='-').join(''),operands=a.filter(x=>!x.startsWith('-')||x==='-')
   const input=(ps=operands)=>{
     if(!ps.length){if(stdin!==null)return stdin;fail(cmd+': supply a file or pipe input')}
     let res=''
     for(const f of ps){
       res+=f==='-'?(stdin??''):readFile(s,resolve(f),cmd)
       if(res.length>180000)fail('Lab output limit exceeded')
     }
     return res
   }
   const missing=k=>fail(cmd+': '+k+': No such file or directory')
   if(/^[A-Za-z_]\w*=/.test(cmd)){a=[cmd];cmd='export'}
   switch(cmd){
     case 'help':case 'man':return 'Local virtual shell · '+s.os+'\n'+commands.join(' ')+(s.os==='win'?'\nPowerShell subset: Get-Location Get-ChildItem Get-Content Set-Location New-Item Set-Content Add-Content Out-File Select-String Copy-Item Move-Item Remove-Item Get-Process':'')+'\n\nUse quotes for spaces. Supports ~, $HOME, *, ?, pipes, ;, &&, ||, <, >, >> and basic flags. Try:\n  ls -la\n  cat Documents/notes.txt | head -n 2\n  echo "test" > check.txt && cat check.txt\n  mkdir work && cd work && pwd\nTab completes paths, ↑ recalls history, Ctrl+L clears output.\nOnly the training filesystem is accessible. Some utilities and flags are simplified.\n'
     case 'true':return ''
     case 'false':fail('',1);break
     case 'clear':s.log=[];return ''
     case 'pwd':return show(s,s.cwd)+'\n'
     case 'who':return s.user+'   '+(s.os==='mac'?'ttys000':'pts/0')+'  '+day()+' 08:00\n'
     case 'ps':case 'get-process':{
       const shell=name(s.env.SHELL||'sh')
       if(s.os==='win')return 'Handles   CPU(s)    Id  ProcessName\n    214     0.11  2208  pwsh\n    322     0.94  1644  explorer\n'
       if(a.some(x=>/[ae]/.test(x)))return 'USER        PID  %CPU  %MEM  COMMAND\nroot          1   0.0   0.2  '+(s.os==='mac'?'/sbin/launchd':'/sbin/init')+'\n'+s.user+'        221   0.0   0.3  '+shell+'\n'+s.user+'        277   0.1   0.1  ps '+a.join(' ')+'\n'
       return '  PID TTY      TIME     CMD\n  221 pts/0    00:00:00 '+shell+'\n  277 pts/0    00:00:00 ps\n'
     }
     case 'realpath':return join(operands.map(x=>{const p=resolve(x);requireEntry(s,p,cmd);return show(s,p)}))
     case 'basename':case 'dirname':{
       if(!operands.length)fail(cmd+': missing operand')
       const p=operands[0].replace(/\/+$/,'')||'/'
       return (cmd==='basename'?name(p):p.includes('/')?parent(p):'.')+'\n'
     }
     case 'diff':{
       if(operands.length!==2)fail('diff: supply two file names',2)
       const [a1,a2]=operands.map(x=>lines(readFile(s,resolve(x),'diff')))
       const delta=[]
       for(let i=0;i<Math.max(a1.length,a2.length);i++)if(a1[i]!==a2[i]){
         if(a1[i]===undefined)delta.push(a1.length+'a'+(i+1),'> '+a2[i])
         else if(a2[i]===undefined)delta.push(i+1+'d'+a2.length,'< '+a1[i])
         else delta.push(i+1+'c'+(i+1),'< '+a1[i],'---','> '+a2[i])
       }
       return {text:join(delta),code:delta.length?1:0}
     }
     case 'set-content':case 'add-content':case 'out-file':{
       if(s.os!=='win')fail(cmd+': command not found',127)
       const opts=a.filter(item=>!/^-(path|literalpath|value|filepath|append)$/i.test(item))
       const file=opts.shift()
       if(!file||!opts.length&&stdin===null)fail(cmd+': supply a path and text')
       const p=resolve(file),text=opts.length?opts.join(' ')+'\n':stdin
       put(s,p,(cmd==='add-content'||/-append/i.test(flags)?ref(s,p)||'':'')+text)
       return ''
     }
     case 'whoami':return (s.os==='win'?s.host.toLowerCase()+'\\':'')+s.user+'\n'
     case 'id':return 'uid=1000('+s.user+') gid=1000('+s.user+') groups=1000('+s.user+')\n'
     case 'hostname':return s.host+'\n'
     case 'date':return new Date().toString()+'\n'
     case 'uname':return ({win:'Windows_NT',mac:'Darwin',linux:'Linux'}[s.os])+(flags.includes('a')?' '+s.host+' '+({win:'10.0.22631 x86_64',mac:'23.5.0 arm64',linux:'6.8.0 x86_64 GNU/Linux'}[s.os]):'')+'\n'
     case 'history':return join(s.hist.map((x,i)=>String(i+1).padStart(4)+'  '+x))
     case 'which':return join(a.map(v=>commands.includes(v)?'/usr/bin/'+v:v+' not found'))
     case 'env':case 'printenv':return a.length?join(a.filter(k=>Object.hasOwn(s.env,k)).map(k=>s.env[k])):join([...Object.entries(s.env).map(([k,v])=>k+'='+v),'PWD='+show(s,s.cwd)])
     case 'export':for(const part of a){const k=part.split('=')[0];if(!/^[A-Za-z_]\w*$/.test(k)||['__proto__','constructor','prototype'].includes(k)||part.length>2048||Object.keys(s.env).length>40)fail('Invalid variable name or environment limit');s.env[k]=part.slice(k.length+1)}return ''
     case 'unset':for(const part of a)delete s.env[part];return ''
     case 'cd':{
       if(a.length>1)fail('cd: too many arguments')
       const p=a[0]==='-'?s.prev:resolve(a[0]||s.home)
       if(!p||ref(s,p)===undefined)missing(a[0])
       if(!isDir(s,p))fail('cd: '+a[0]+': Not a directory')
       s.prev=s.cwd;s.cwd=p;return a[0]==='-'?show(s,p)+'\n':''
     }
     case 'ls':case 'tree':{
       const paths=operands.length?operands:['.'],all=/[aA]/.test(flags)||/-force/i.test(flags),long=flags.includes('l')
       const out=[]
       for(const x of paths){
         const p=resolve(x);requireEntry(s,p,cmd)
         if(cmd==='tree'){
           out.push(x)
           function visit(dir,pre){
             if(out.length>500)fail('Tree too large')
             for(const child of children(s,dir).filter(k=>all||!name(k).startsWith('.'))){
               out.push(pre+'└─ '+name(child));if(isDir(s,child))visit(child,pre+'   ')
             }
           }
           visit(p,'');continue
         }
         const listing=isDir(s,p)&&!flags.includes('d')
         let items=listing?children(s,p).filter(k=>all||!name(k).startsWith('.')).map(k=>[name(k),k]):[[x,p]]
         if(listing&&flags.includes('a')&&s.os!=='win')items.unshift(['.',p],['..',parent(p)])
         if(paths.length>1&&listing)out.push(x+':')
         if(s.os==='win')out.push('    Directory: '+show(s,p),'','Mode    Length  Name','----    ------  ----')
         const names=items.map(([n,k])=>{
           const dir=isDir(s,k),size=dir?0:bytes(s.fs[k])
           if(s.os==='win')return (dir?'d----':'-a---')+String(dir?'':size).padStart(9)+'  '+n
           return (long?(dir?'drwxr-xr-x':'-rw-r--r--')+'  1 '+s.user+'  staff  '+String(size).padStart(6)+'  '+day()+'  ':'')+n+(flags.includes('F')&&dir?'/':'')
         })
         if(piped||long||s.os==='win'||flags.includes('1'))out.push(...names)
         else if(names.length)out.push(names.join('  '))
       }
       return join(out)
     }
     case 'find':{
       const base=resolve(a[0]&&!a[0].startsWith('-')?a[0]:'.');requireEntry(s,base,cmd)
       const patt=a.includes('-name')?a[a.indexOf('-name')+1]:'*',type=a.includes('-type')?a[a.indexOf('-type')+1]:''
       return join(Object.keys(s.fs).filter(k=>(k===base||k.startsWith(base==='/'?'/':base+'/'))&&wild(patt||'*',name(k))&&(!type||(type==='d')===isDir(s,k))).map(k=>show(s,k)))
     }
     case 'touch':case 'mkdir':{
       if(!operands.length)fail(cmd+': missing operand')
       for(const x of operands){
         const p=resolve(x)
         if(cmd==='touch'){canWrite(s,p);if(ref(s,p)===undefined)put(s,p,'');continue}
         if(flags.includes('p')){
           let cur=''
           for(const part of p.split('/').filter(Boolean)){cur+='/'+part;if(!isDir(s,cur))put(s,cur,null)}
         }else put(s,p,null)
       }return ''
     }
     case 'mv':case 'cp':{
       if(operands.length!==2)fail(cmd+': supply source and destination')
       const src=resolve(operands[0]);let dest=resolve(operands[1])
       if(isDir(s,dest))dest=path(s,name(src),dest)
       if(src===dest)fail(cmd+': source and destination are identical')
       const contents=readFile(s,src,cmd)
       if(cmd==='mv')canWrite(s,src)
       put(s,dest,contents)
       if(cmd==='mv')delete s.fs[src];return ''
     }
     case 'rm':case 'rmdir':{
       if(!operands.length)fail(cmd+': missing operand')
       for(const item of operands){
         const p=resolve(item);canWrite(s,p)
         if(ref(s,p)===undefined){if(flags.includes('f'))continue;missing(item)}
         if(isDir(s,p)){
           if(cmd==='rm')fail('rm: use rmdir for empty directories in this lab')
           if(children(s,p).length||s.cwd===p)fail('Directory not empty or in use')
         }else if(cmd==='rmdir')fail('Not a directory')
         delete s.fs[p]
       }return ''
     }
     case 'echo':return (a[0]==='-n'?a.slice(1):a).join(' ')+(a[0]==='-n'?'':'\n')
     case 'printf':{
       const f=(a.shift()||'').replaceAll('\\n','\n').replaceAll('\\t','\t')
       let out='';do{out+=f.replace(/%s/g,()=>a.shift()??'')}while(a.length&&f.includes('%s')&&out.length<32000)
       return out
     }
     case 'cat':{const txt=input();return flags.includes('n')?join(lines(txt).map((x,i)=>String(i+1).padStart(6)+'  '+x)):txt}
     case 'head':case 'tail':{
       const n=Number(a.join(' ').match(/-(?:n\s*)?(\d+)/)?.[1]??10)
       const x=lines(input(operands.filter((v,i)=>i!==0||!a.includes('-n'))))
       return join(cmd==='head'?x.slice(0,n):n?x.slice(-n):[])
     }
     case 'wc':{
       function count(text,label){
         const counts=[],all=!flags
         if(all||flags.includes('l'))counts.push(text.split('\n').length-1)
         if(all||flags.includes('w'))counts.push(text.match(/\S+/g)?.length||0)
         if(all||flags.includes('c'))counts.push(bytes(text))
         if(flags.includes('m'))counts.push(Array.from(text).length)
         return counts.join(' ')+(label?' '+label:'')
       }
       return join(operands.length?operands.map(x=>count(readFile(s,resolve(x),cmd),x)):[count(input(),null)])
     }
     case 'grep':{
       const [pat,...files]=operands
       if(pat===undefined)fail('grep: supply a search term',2)
       const fmt=x=>flags.includes('i')?x.toLowerCase():x
       const start=pat.startsWith('^')&&!flags.includes('F'),end=pat.endsWith('$')&&!flags.includes('F')
       const needle=fmt(pat.slice(start?1:0,end?-1:undefined)),out=[]
       let matches=0
       for(const f of files.length?files:[null]){
         const text=f?readFile(s,resolve(f),cmd):input([])
         const prefix=files.length>1?f+':':''
         let n=0
         lines(text).forEach((line,i)=>{
           const t=fmt(line),hit=start&&end?t===needle:start?t.startsWith(needle):end?t.endsWith(needle):t.includes(needle)
           if(hit!==flags.includes('v')){
             matches++;n++;if(!flags.includes('c'))out.push(prefix+(flags.includes('n')?(i+1)+':':'')+line)
             if(out.length>5000)fail('Too many matches')
           }
         })
         if(flags.includes('c'))out.push(prefix+n)
       }
       return {text:join(out),code:matches?0:1}
     }
     case 'cut':{
       const args=a.slice()
       function option(f,def){const i=args.findIndex(x=>x.startsWith(f));if(i<0)return def;const x=args.splice(i,1)[0];return x.slice(2)||args.splice(i,1)[0]}
       const delim=option('-d','\t'),field=option('-f','1')
       if(!delim||!field)fail('cut: use -d, -f1')
       return join(lines(input(args)).map(x=>x.includes(delim)?x.split(delim).filter((v,i)=>field.split(',').includes(String(i+1))).join(delim):x))
     }
     case 'sort':{
       let r=lines(input()).sort(flags.includes('n')?(a,b)=>parseFloat(a)-parseFloat(b):undefined)
       if(flags.includes('r'))r.reverse()
       return join(flags.includes('u')?[...new Set(r)]:r)
     }
     case 'uniq':{
       const out=[]
       for(const line of lines(input())){
         if(out.at(-1)?.v===line)out.at(-1).n++
         else out.push({v:line,n:1})
       }
       return join(out.filter(r=>!flags.includes('d')||r.n>1).map(r=>(flags.includes('c')?String(r.n).padStart(5)+' ':'')+r.v))
     }
     case 'tr':{
       if(stdin===null||a.length!==2)fail('tr: pipe input and specify two alphabets')
       if(a[0]==='a-z'&&a[1]==='A-Z')return stdin.toUpperCase()
       if(a[0]==='A-Z'&&a[1]==='a-z')return stdin.toLowerCase()
       return Array.from(stdin).map(c=>a[0].includes(c)?a[1][a[0].indexOf(c)]||a[1].slice(-1):c).join('')
     }
     case 'file':case 'stat':return join(operands.map(f=>{const v=requireEntry(s,resolve(f),cmd);return f+': '+(v===null?'directory':bytes(v)+' bytes, text file')}))
     case 'df':return 'Filesystem   Size  Used Avail Use% Mounted on\n/dev/root    100G   38G   62G  38% /\n'
     case 'du':{
       const p=resolve(operands.at(-1)||'.');requireEntry(s,p,cmd)
       const n=Object.entries(s.fs).filter(([k])=>k===p||k.startsWith(p==='/'?'/':p+'/')).reduce((a,[k,v])=>a+bytes(v||''),0)
       return Math.ceil(n/1024)+'K\t'+show(s,p)+'\n'
     }
     default:fail(cmd+': command not found in this lab. Type help for supported commands.',127)
   }
 }

 // A command can change the case's state, but unrelated commands never
 // advance or invalidate a successful investigation.
 function mappedInput(s,q,d,line){
   if(!q)return null
   const l=q.lab,i=d.history.length
   const match=(step,src)=>step&&step[1].find(k=>commandEqual(l,k,src))
   let cmd=match(l.steps[i],line)
   if(!cmd&&q.id!=='sql-transfer'&&split(s,line).length>1)return null
   let parts=tokens(s,line)
   const full=parts.length?path(s,parts.at(-1)):''
   if(['disk-space','inode-pressure'].includes(q.id)){
     const src=parts[0],dest=parts.at(-1)?.startsWith('-')?s.cwd:full
     if(q.id==='disk-space'){
       if(src==='df'&&s.cwd.startsWith('/Users/')&&/^-.*h/.test(parts[1])&&dest.startsWith(s.home))cmd=l.steps[0][1][0]
       if(src==='du'&&/^-/.test(parts[1])&&line.includes('h')&&(line.includes('1')||line.includes('--max-depth'))){
         if(dest===s.home)cmd=l.steps[1][1][0]
         if(dest===s.home+'/Movies')cmd=l.steps[2][1][0]
       }
     }else if(dest.startsWith('/var/spool/metrics')){
       if(src==='df'&&parts[1]?.includes('h'))cmd=l.steps[0][1][0]
       if(src==='df'&&parts[1]?.includes('i'))cmd=l.steps[1][1][0]
       if(src==='du'&&dest==='/var/spool/metrics'&&parts.includes('--inodes')&&line.includes('1'))cmd=l.steps[2][1][0]
     }
   }
   if(['trace-handoff','secret-inventory'].includes(q.id)&&['grep','awk'].includes(parts[0])&&parts.length>2){
     if(parent(full)!==s.home)return null
     const step=l.steps[i]
     if(step&&name(full)===step[1][0].split(' ').at(-1)){
       if(q.id==='trace-handoff'&&parts.includes('trace=tx-910'))cmd=step[1][0]
       if(q.id==='secret-inventory'&&parts[1].replaceAll(' ','')===tokens(s,step[1][0])[1].replaceAll(' ',''))cmd=step[1][0]
     }
   }
   if(q.id==='sql-transfer'&&l.steps[i]&&line.replace(/\s/g,'').toLowerCase()===l.steps[i][1][0].replace(/\s/g,'').toLowerCase())cmd=l.steps[i][1][0]
   const index=match(l.steps[i],cmd||line)?i:l.steps.findIndex(x=>match(x,cmd||line))
   if(q.id==='print-queue'&&index===0&&i>=2)return {text:l.steps[2][2],advance:false}
   if(index<0||index>i&&!(q.id==='disk-space'||q.id==='inode-pressure'||q.id==='trace-handoff'))return null
   const step=l.steps[index]
   let text=step[2]
   if(q.id==='git-inverse'&&index===2)s.fs[s.home+'/desk.ini']='alerts = on\n'
   if(q.id==='terraform-first-plan'){
     if(index===0)s.fs[s.home+'/.terraform']=null
     if(index===2)s.fs[s.home+'/review.tfplan']='Binary plan · use terraform show review.tfplan\n'
   }
   if(q.id==='trace-handoff'){
     const result=runSimple(s,parts,null)
     if(!result.text?.includes(step[2]))return {text:result.text||'',advance:false}
     text=result.text
   }
   if(q.id==='secret-inventory'&&readFile(s,full,'awk')){
     text=join(lines(s.fs[full]).filter(x=>x.split(/\s+/)[1]===parts[1].split('"')[1]))
   }
   return {text,advance:index===i,canonical:step[1][0]}
 }
 function contextual(s,q,d,args){
   if(!q)return
   const n=d.history.length,cmd=args[0],id=q.id
   if(id==='systemd-dropin'&&cmd==='systemctl'&&args[1]==='status')return n>=3?q.lab.steps[3][2]:'ledger.service   active (running)\nMain PID: 410\n  410 /opt/ledger --root /srv/ledger/v1'
   if(id==='docker-local'&&cmd==='docker'&&args[1]==='ps')return 'CONTAINER ID   IMAGE       PORTS\n'+(n&&n<3?'4913c278df38   desk:demo   127.0.0.1:9000->8080/tcp\n':'')
   if(id==='docker-local'&&cmd==='curl'&&!n)fail('curl: (7) Failed to connect to 127.0.0.1 port 9000',7)
   if(id==='git-index'&&cmd==='git'&&args[1]==='status')return 'On branch main\nChanges to be committed:\n  modified: worker.py\nChanges not staged for commit:\n  modified: worker.py\nUntracked files:\n  scratch.txt'
   if(id==='print-queue'&&cmd?.toLowerCase()==='get-service')return q.lab.steps[n>=2?2:0][2]
   if(id==='api-read'&&cmd==='curl'){
     const link=args.at(-1)
     if(!['https://desk.example/tickets/203','https://desk.example/teams/T9'].includes(link))fail('curl: no fixture for this URL',6)
     return q.lab.steps[link.includes('/teams/')?1:0][2].split('\n\n').at(-1)+'\n'
   }
   if(id==='compare-dns'&&cmd==='dig'&&args.some(x=>/^status\.example\.?$/i.test(x))){
     const record=q.lab.steps[args.includes('@192.0.2.53')?1:n>=2?2:0][2]
     return (args.includes('+short')?record.trim().split(/\s+/).at(-1):record)+'\n'
   }
   if(id==='disk-space'&&cmd==='df')return q.lab.steps[0][2]
   if(id==='disk-space'&&cmd==='du'){
     const dest=path(s,args.at(-1).startsWith('-')||args.length===1?'.':args.at(-1))
     const line=q.lab.steps.slice(1).map(x=>x[2]).join('\n').split('\n').find(x=>x.trim().replace(/^\S+\s+/,'')===dest)
     if(line)return line
   }
 }
 function run(s,raw,q=null,d=null,extension=null){
   const line=raw.trim(),prompt=cmdPrompt(s)
   if(!line)return {advanced:false,passed:false}
   s.hist.push(line);s.hist=s.hist.slice(-90)
   let code=0,out='',advanced=false,canonical=''
   try{
     if(line.length>1500)fail('Command too long',2)
     const task=mappedInput(s,q,d,line)
     if(task){
       out=task.text;advanced=task.advance;canonical=task.canonical
     }else{
       const pieces=split(s,line)
       let prev=';',stdin=null,skipping=false
       for(let i=0;i<pieces.length;i+=2){
         if(prev!=='|')skipping=prev==='&&'&&code!==0||prev==='||'&&code===0
         let redir='',target='',source=''
         const rawCommand=pieces[i]
         while(['<','>','>>'].includes(pieces[i+1])){
           const sym=pieces[i+1],to=tokens(s,pieces[i+2]||'')
           if(to.length!==1)fail('Supply one file for redirection',2)
           if(sym==='<')source=path(s,to[0])
           else{redir=sym;target=path(s,to[0])}
           i+=2
         }
         const next=pieces[i+1]
         if(!skipping){
           if(!rawCommand&&prev===';')break
           if(!rawCommand)fail('Missing command',2)
           if(next==='&')fail('Background jobs are unavailable in this workshop.',2)
           try{
             const args=tokens(s,rawCommand)
             // Run mission tools in pipelines too. Record only the first
             // eligible step of a chain so a ticket cannot skip its next prompt.
             const probe=q&&pieces.length>1?mappedInput(s,q,d,rawCommand):null
             if(probe?.advance&&!advanced){advanced=true;canonical=probe.canonical}
             const ctx=probe?probe.text.replace(/\n?$/,'\n'):extension?.(args)??contextual(s,q,d,args)
             let result=ctx??runSimple(s,args,source?readFile(s,source,'input'):stdin,next==='|'||!!target)
             let txt=typeof result==='string'?result:result.text
             code=typeof result==='string'?0:result.code
             if(txt.length>150000)fail('Lab output limit exceeded')
             if(target){put(s,target,(redir==='>>'?ref(s,target)||'':'')+txt);txt=''}
             if(next==='|')stdin=txt
             else{out+=txt;stdin=null}
           }catch(e){code=e.code||1;out+=e.message+'\n';stdin=next==='|'?'':null}
           s.last=code
         }
         prev=next
       }
     }
   }catch(e){code=e.code||1;out+=e.message}
   if(advanced)d.history.push(canonical)
   s.last=code
   if(!/^(clear|cls|clear-host)$/i.test(line)){
     const display=out.length>12500?out.slice(0,12500)+'\n… display capped, use a filter or redirect the output.':out.replace(/\n$/,'')
     s.log.push([prompt,line,display,code])
     while(s.log.length>75||s.log.length>1&&JSON.stringify(s.log).length>54000)s.log.shift()
   }
   return {advanced,passed:!!q&&d.history.length===q.lab.steps.length,code,out,checks:[],message:''}
 }
 function completeWord(s,txt){
   const m=txt.match(/(?:^|\s)([^\s]*)$/),w=m?.[1]||'',pre=txt.slice(0,txt.length-w.length)
   let opts
   if(!pre)opts=commands.filter(c=>c.startsWith(w))
   else{
     const sep=Math.max(w.lastIndexOf('/'),s.os==='win'?w.lastIndexOf('\\'):-1)
     const dir=w.slice(0,sep+1),base=w.slice(sep+1)
     opts=children(s,path(s,dir||'.')).filter(p=>name(p).startsWith(base)).map(p=>dir+name(p)+(isDir(s,p)?'/':''))
   }
   if(opts.length!==1)return txt
   const opt=opts[0]
   return pre+(opt.includes(' ')?'"'+opt+'"':opt)+(opt.endsWith('/')?'':' ')
 }
 return {seed,ensure,run,valid,show,path,name,parent,children,put,cmdPrompt,completeWord}
})()

function shellOutput(s){
 return s.log.map(([prompt,cmd,reply,code])=>`<div class="cmdline"><b>${esc(prompt)}</b> ${esc(cmd)}</div>${reply?'<pre class="'+(code?'error':'')+'">'+esc(reply)+'</pre>':''}`).join('')
}
function termWidget(s,input,free=false){
 const label=s.os==='win'?'PowerShell':s.os==='mac'?'zsh':'bash'
 return `<div class="terminal virtual"><div class="termbar"><i></i><i></i><i></i><span>${label} · ${s.host} · virtual</span><div class="spacer"></div>${btn('shellHelp',I('help',17),'iconbtn','Shell guide')}</div><div id="output" tabindex="0" role="log" aria-label="Terminal output">${shellOutput(s)}</div>
 <div class="termInput"><b>${esc(vSh.cmdPrompt(s))}</b><input autocomplete="off" autocapitalize="off" spellcheck="false" id="cmd" aria-label="Terminal command" value="${esc(input)}" placeholder="Type a command" maxlength="1500"></div></div>
 <small>Enter to run · ↑ for history · Tab to complete a path · <code>help</code> for tools</small>`
}
function terminalHelp(){
 pop('Using the virtual shell',`<p>Explore the training machine between steps. Commands only affect this sandbox. Course-specific services have scenario data, and utilities support a subset of their real flags.</p>
 <pre>pwd
ls -la
cd Documents
cat notes.txt | head -n 2
cd ..
echo "hello" > test.txt
cat test.txt
history</pre><p>Use quotes around names with spaces. Try <code>ls ~/Downloads</code>, <code>mkdir work</code>, or <code>tree</code>. Type <code>help</code> for a command list. Press Ctrl+L to clear the display. A restart replaces the current sandbox.</p>`)
}
