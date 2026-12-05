import sys; sys.path.insert(0,'/Users/danial/Documents/Project/Shrimp/brand/logo/wordmark/src')
import wordmark as W, render as Rn
from shapely.ops import unary_union
from PIL import Image
wd,dot=W.word()
b=unary_union([wd,dot]).bounds
im=Rn.raster([(wd,Rn.INK),(dot,Rn.AQ)],b,1400,pad=0.05)
ref=Image.open('/Users/danial/Documents/Project/Shrimp/brand/logo/explore/round-16/G4.png').crop((40,360,990,660)).resize((1400,int(300*1400/950)))
out=Image.new('RGB',(1400,im.height+ref.height+20),'white'); out.paste(ref,(0,0)); out.paste(im,(0,ref.height+20)); out.save(sys.argv[1]); print(b)
