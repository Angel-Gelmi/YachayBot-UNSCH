"""Local grid analysis; no remote services. Input image + cached OCR boxes.
Morphological horizontal/vertical lines follow the OpenCV primary tutorial.
The output never implies that table contents or dates are correct.
"""
import sys,json,cv2,numpy as np
from pathlib import Path
image=cv2.imread(sys.argv[1]); h,w=image.shape[:2]
gray=cv2.cvtColor(image,cv2.COLOR_BGR2GRAY)
binary=cv2.adaptiveThreshold(~gray,255,cv2.ADAPTIVE_THRESH_MEAN_C,cv2.THRESH_BINARY,25,-12)
horizontal=cv2.morphologyEx(binary,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_RECT,(max(40,w//7),1)))
vertical=cv2.morphologyEx(binary,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_RECT,(1,max(30,h//20))))
ys=np.where((horizontal>0).sum(axis=1)>w*.42)[0]
groups=[]
for y in ys:
 if not groups or y-groups[-1][-1]>6:groups.append([int(y)])
 else:groups[-1].append(int(y))
boundaries=[int(np.mean(g)) for g in groups]
bands=[{'y':a/h,'h':(b-a)/h,'x':0,'w':1} for a,b in zip(boundaries,boundaries[1:]) if b-a>h*.008]
out={'method':'opencv-grid','version':cv2.__version__,'width':w,'height':h,'horizontalBoundaries':[y/h for y in boundaries],'bands':bands,'verticalPixels':int((vertical>0).sum())}
print(json.dumps(out))
