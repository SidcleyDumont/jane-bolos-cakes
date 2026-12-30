# 2/3. Soma os quadros em uma placa nítida.
import numpy as np,cv2
from concurrent.futures import ThreadPoolExecutor
o=np.load("al.npy",allow_pickle=True).item(); Z=5; H,W=470*Z,480*Z
ids=[i for i in range(90,146,2) if o[i][0]>.95]; print(len(ids))
U=np.array([[1/Z,0,0],[0,1/Z,0],[0,0,1]])
f=lambda i:cv2.warpAffine(cv2.imread(f"q/{i:03d}.png"),(np.vstack([o[i][1],[0,0,1]])@U)[:2].astype("f4"),(W,H),flags=cv2.INTER_LANCZOS4|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
S=np.stack(list(ThreadPoolExecutor(4).map(f,ids))); med=np.empty((H,W,3),"f4")
def b(y): med[y:y+100]=np.median(S[:,y:y+100],axis=0)
list(ThreadPoolExecutor(4).map(b,range(0,H,100)))
for s,a in ((6,.7),(2.6,.5)): med+=a*(med-cv2.GaussianBlur(med,(0,0),s))
med=np.clip(med,0,255); np.save("med.npy",med); m=med.astype("u1"); cv2.imwrite("v.jpg",cv2.resize(m,None,fx=.62,fy=.62,interpolation=cv2.INTER_AREA))
def z(n,x,y,w,h,k):
    c=np.clip(cv2.resize(m[y:y+h,x:x+w],None,fx=k,fy=k).astype("f4")*2.2,0,255).astype("u1")
    for i in range(0,w,100): cv2.line(c,(int(i*k),0),(int(i*k),9999),(90,90,90),1); cv2.putText(c,str(x+i),(int(i*k)+2,12),0,.42,(255,255,255),1)
    for j in range(0,h,100): cv2.line(c,(0,int(j*k)),(9999,int(j*k)),(90,90,90),1); cv2.putText(c,str(y+j),(2,int(j*k)+12),0,.42,(0,255,255),1)
    cv2.imwrite(n,c)
z("w1.png",1560,880,800,640,1.5); z("w2.png",1900,1400,500,950,1.2)
