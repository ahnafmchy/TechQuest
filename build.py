"""Build one portable app file with the Python standard library."""
from pathlib import Path
import base64
import json

root=Path(__file__).resolve().parent
def read(path):
    return (root/path).read_text(encoding='utf-8')
def uri(name):
    mime='font/woff' if name.endswith('woff') else 'image/jpeg' if name.endswith('.jpg') else 'image/webp'
    return 'data:'+mime+';base64,'+base64.b64encode((root/'assets'/name).read_bytes()).decode('ascii')
css=read('src/style.css')+'\n'+read('src/v2.css')+'\n'+read('src/academy.css')+'\n'+read('src/workstation.css')
css+='\n'+'\n'.join(read('src/'+name+'.css') for name in ('coaching','reader','experience','start','mobile','phones','layout'))
css=css.replace('url("@mobile.webp")','var(--phone-art)')+'\n:root{--phone-art:url("@mobile.webp")}'
for path in sorted((root/'assets').iterdir()):
    if '@'+path.name in css:
        css=css.replace('@'+path.name,uri(path.name))
order=['src/core.js','curriculum/systems.js','curriculum/software.js','curriculum/infra.js','src/shell.js','src/desktop.js','src/ui.js','src/quests.js','src/sim.js','src/studio.js','curriculum/projects.js','src/cases.js','src/shift.js','curriculum/enterprise2.js','curriculum/automation2.js','curriculum/platform2.js','src/portfolio.js','curriculum/roadmap.js','src/plan.js','src/welcome.js','src/lessons.js','curriculum/learn_core.js','curriculum/learn_build.js','curriculum/learn_ops.js','curriculum/scenes_core.js','curriculum/scenes_build.js','curriculum/scenes_ops.js','src/workstation.js','src/coaching.js','curriculum/fieldbook.js','src/reader.js','src/experience.js','src/start.js','src/mobile.js','src/phones.js','src/compass.js','src/boot.js']
credits=json.loads(read('CREDITS.json'))
photos={p.stem[4:]:uri('labs/'+p.name) for p in sorted((root/'assets/labs').glob('lab-*.jpg'))}
assert len(photos)==12
js='const creditData='+json.dumps(credits)+';\nconst labPhotos='+json.dumps(photos)+';\n'
phone_photos={p.stem:uri('phones/'+p.name) for p in sorted((root/'assets/phones').glob('*.jpg'))}
assert len(phone_photos)==12
js+='const phonePhotos='+json.dumps(phone_photos)+';\n'
js+='\n'.join(read(path) for path in order)
assert '</script' not in js.lower()
app=read('src/frame.html').replace('/*CSS*/',css).replace('/*JS*/',js).replace('<!--OFL-->','<!--\n'+read('assets/OFL.txt')+'\n-->')
out=root/'dist/index.html'
out.parent.mkdir(exist_ok=True)
out.write_bytes(app.encode('utf-8'))
pages=root/'docs'
pages.mkdir(exist_ok=True)
(pages/'index.html').write_bytes(out.read_bytes())
(pages/'.nojekyll').touch()
print(out,out.stat().st_size,'bytes')
