import numpy as np
from PIL import Image
from scipy import ndimage as nd
P="/home/user/jane-bolos-cakes/"
im=Image.open(P+"fotos-originais/bolo-happy-birthday.webp").convert("RGB"); A=np.asarray(Image.open(__import__("sys").argv[1]).getchannel("A")).astype("f4")
A=np.where(A>140,A,0); l,k=nd.label(A>0); z=nd.sum(A>0,l,range(1,k+1)); A=np.where(l==1+int(np.argmax(z)),A,0); A=nd.gaussian_filter(nd.grey_erosion(np.clip((A-140)*2.3,0,255),3),.8)
ys,xs=np.where(A>40); y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max(); c=(x0+x1)//2; h=y1-y0; w=x1-x0; L=max(h,w)+24; bx=(c-L//2,(y0+y1)//2-L//2); print("bbox",w,h,L)
def rec(a,f=0):
    o=np.full((L,L)+a.shape[2:],f,"f4"); sy,sx=max(0,bx[1]),max(0,bx[0]); ey,ex=min(1440,bx[1]+L),min(1440,bx[0]+L); o[sy-bx[1]:ey-bx[1],sx-bx[0]:ex-bx[0]]=a[sy:ey,sx:ex]; return o
rgb=np.asarray(im).astype("f4"); m=(A>200).astype("f4")
# estende a cor para fora do recorte, sem halo claro
i=nd.distance_transform_edt(m<.5,return_distances=False,return_indices=True); rgb=rgb[i[0],i[1]]
D=np.load(__import__("sys").argv[2]); D=D[i[0],i[1]]; D=nd.gaussian_filter(D,4); v=D[m>0]; lo,hi=np.percentile(v,[1,99]); D=np.clip((D-lo)/(hi-lo),0,1)
lum=rgb.mean(2)/255; det=nd.gaussian_filter(lum,1.6)-nd.gaussian_filter(lum,12); H=nd.gaussian_filter(D,7)*120+nd.gaussian_filter(det,1.2)*7
gy,gx=np.gradient(H); n=np.dstack([-gx,gy,np.full_like(gx,1.1)]); n/=np.linalg.norm(n,axis=2,keepdims=True)
# volume de cilindro nas laterais do bolo
X=(np.arange(1440)-c)/(w/2); cx=np.clip(X,-.98,.98)[None,:].repeat(1440,0); n[...,0]=n[...,0]*.75+cx*.62; n/=np.linalg.norm(n,axis=2,keepdims=True)
N=1024; f=lambda a:Image.fromarray(np.clip(rec(a),0,255).astype("u1")).resize((N,N),Image.LANCZOS)
c0=f(rgb).convert("RGB"); c0.putalpha(f(A)); 
import os; os.makedirs(P+"public/estudio",exist_ok=True)
c0.save(P+"public/estudio/bolo.webp",quality=86,method=6)
f(np.dstack([n[...,0]*127+128,n[...,1]*127+128,D*255])).save(P+"public/estudio/mapa.webp",quality=88,method=6)
