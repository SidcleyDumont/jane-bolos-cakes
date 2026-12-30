# 1/3. Alinha a logo em todos os quadros. Rode numa pasta com q/%03d.png (ffmpeg -i video-original/logo-reveal-vertical.mp4 q/%03d.png).
import numpy as np,cv2
from concurrent.futures import ThreadPoolExecutor
R=lambda i:cv2.imread(f"q/{i:03d}.png")
REF=100; ref=R(REF); G=lambda a:cv2.GaussianBlur(a[...,1],(0,0),1.).astype("f4")
K=(ref[...,1]>90).astype("u1"); K[470:]=0; K[:40]=0; K=cv2.dilate(K,np.ones((7,7),np.uint8))*255
Z=5; H,W=470*Z,480*Z
def serie(ids):
    M=np.eye(2,3,dtype="f4"); o={}
    for i in ids:
        try: c,M=cv2.findTransformECC(G(ref),G(R(i)),M.copy(),cv2.MOTION_AFFINE,(3,150,1e-6),K,5); o[i]=(c,M.copy())
        except cv2.error: print("falhou",i); break
    return o
with ThreadPoolExecutor(2) as e: a,b=e.map(serie,[range(REF,241),range(REF,77,-1)])
o={**a,**b}; print([(i,round(o[i][0],3),round(float(o[i][1][0,0]),3)) for i in sorted(o) if i%8==0])
np.save("al.npy",o,allow_pickle=True)
