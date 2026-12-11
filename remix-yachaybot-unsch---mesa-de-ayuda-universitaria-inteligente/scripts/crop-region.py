import sys,json
from PIL import Image,ImageOps,ImageFilter
r=json.loads(sys.argv[3]);im=Image.open(sys.argv[1]).convert('RGB');w,h=im.size
box=(max(0,int(r['x']*w)-8),max(0,int(r['y']*h)-8),min(w,int((r['x']+r['w'])*w)+8),min(h,int((r['y']+r['h'])*h)+8))
im=ImageOps.expand(im.crop(box),border=18,fill='white');im.save(sys.argv[2]);print(json.dumps({'crop':box,'size':im.size}))
