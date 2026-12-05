import sys
from PIL import Image
out=sys.argv[1]; t=sys.argv[2]; names=sys.argv[3:]
ims=[Image.open(f'/work/ds/shots/{n}_{t}.png') for n in names]
W=max(i.width for i in ims); H=sum(i.height+8 for i in ims)
S=Image.new('RGB',(W,H),(255,0,255)); y=0
for i in ims: S.paste(i,(0,y)); y+=i.height+8
S.save(out); print(S.size)
