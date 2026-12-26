"""Bundle the game and its local assets into a single offline HTML file."""
from pathlib import Path
from base64 import b64encode
import re, sys
from portrait_privacy import clean_portrait

root = Path(__file__).parent
def read(name):
    return (root/name).read_text(encoding="utf8")
def uri(name, kind):
    data = (root/name).read_bytes()
    if re.fullmatch(r'assets/op[0-5]\.png', name):
        data = clean_portrait(data)
    return 'data:'+kind+';base64,'+b64encode(data).decode()
page=read("index.html").replace('<link rel="stylesheet" href="style.css">','<style>'+read("style.css")+'</style>')
local = '--public' not in sys.argv and (root/'assets/orbit-draw.mp4').exists()
if local:
    page=page.replace('<head>', '<head><script>window.riftLocalMedia=true</script>')
    page=page.replace('data-local-src=', 'src=')
    for i,name in enumerate(('redwolf','wyvern')):
        page=page.replace(f'src="assets/op{i}.png"', f'src="assets/{name}.png"')
for name in ("assets/three.min.js","art.js","arsenal.js","loadout.js","special.js","performance.js","field.js","expedition.js","armory.js","combat.js","pilot.js","raid.js","terminal.js","assets/suits.js","department.js","actions.js","squad.js","encounter.js","foundry.js","deployment.js","viewmodel.js","operations.js","specialdraw.js","game.js"):
    js=read(name).replace('</script>',r'<\/script>')
    page=page.replace(f'<script src="{name}"></script>', '<script>'+js+'</script>')
kinds={'png':'image/png'}
if local:
    kinds.update(mp4='video/mp4', wav='audio/wav', mp3='audio/mpeg')
def inline(match):
    ext=match.group(1)
    return uri(match.group(),kinds[ext]) if ext in kinds else match.group()
page=re.sub(r'assets/[A-Za-z0-9_-]+\.(png|mp4|wav|mp3)',inline,page)
page=page.replace("</body>","<!-- Three.js\n"+read("assets/three.LICENSE.txt")+"-->\n</body>")
dest=root/('rift-public.html' if '--public' in sys.argv else '裂空突袭.html')
dest.write_text(page,encoding='utf8')
print(dest.name, dest.stat().st_size, 'bytes')
