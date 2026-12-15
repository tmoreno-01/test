from pathlib import Path
from PIL import Image
import numpy as np, json
src=Path('/tmp/presence-stills')
out=Path('media/aiming-to-present')
out.mkdir(parents=True,exist_ok=True)
names=['flock','nobody-lives-forever','unbound','soft-contact','critical-mass','chromatic-reef','pressure-field']
valid=[]
for name in names:
 p=src/(name+'.png')
 if not p.exists(): continue
 im=Image.open(p).convert('RGB')
 a=np.asarray(im)
 if min(im.size)<600 or a.std()<9 or np.unique(a.reshape(-1,3)[::13],axis=0).shape[0]<70:
  print('Rejected blank/low-detail frame',name);continue
 im.thumbnail((1600,800),Image.Resampling.LANCZOS)
 im.save(out/(name+'.webp'),quality=88,method=6)
 valid.append(name)
 if len(valid)==4: break
assert len(valid)==4, 'Need four nonblank original artwork captures'
Path('/tmp/presence-stills/selected.json').write_text(json.dumps(valid))
