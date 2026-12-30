/* Run with Node 18+. No dependencies. Exercises the source logic and the
 * embedded script in the portable build, using in-memory storage. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const root=path.join(__dirname,'..')
const page=fs.readFileSync(path.join(root,'dist/index.html'),'utf8')
assert(!/<(?:img|script|link)\b[^>]*(?:src|href)="(?:https?:|\.\/)/i.test(page))
assert(!page.includes('@studio.webp'))
const program=page.split('<script>')[1].split('</script>')[0]
new vm.Script(program)
let memory=''
const env={assert,console,TextEncoder,localStorage:{getItem:()=>memory,setItem:(_,v)=>{memory=v}},document:{querySelector:()=>null},navigator:{platform:'MacIntel'}}
vm.runInNewContext(program.slice(0,program.indexOf('const modal='))+fs.readFileSync(path.join(__dirname,'cases.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'expanded.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'academy.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'coaching.js'),'utf8')+['reader','start','mobile','phones','five'].map(n=>'\n'+fs.readFileSync(path.join(__dirname,n+'.js'),'utf8')).join(''),env)
