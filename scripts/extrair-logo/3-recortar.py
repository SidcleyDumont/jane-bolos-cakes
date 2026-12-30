# 3/3. Recorta a logo e o chapéu.
import numpy as np,cv2
from scipy import ndimage as nd
from PIL import Image
m=np.load("med.npy"); H,W=m.shape[:2]; G=m[...,1]
def pol(p,k=1.):
    z=np.zeros((H,W),"u1"); cv2.fillPoly(z,[np.round(np.array(p)/k).astype(int)],1); return z>0
ouro=pol([(400,200),(980,200),(980,480),(870,560),(870,720),(660,720),(600,860),(1190,870),(1215,980),(1215,1130),(1240,1270),(1240,1390),(290,1390),(290,1262),(120,1262),(120,1080),(290,1000),(300,700),(520,680),(520,500),(400,500)],.62)
ouro&=~pol([(985,540),(1262,870),(1216,905),(1180,880),(985,830)],.62)
g=cv2.GaussianBlur(G,(0,0),1.6); viz=cv2.GaussianBlur(cv2.erode(g,np.ones((61,61))),(0,0),15)
mk=np.zeros((H,W),"i4"); mk[g<38]=1; mk[(g>112)&(g>viz+50)]=2; mk[~ouro]=1
w=cv2.watershed(cv2.cvtColor(np.clip(g*1.3,0,255).astype("u1"),cv2.COLOR_GRAY2BGR),mk); M=(w==2)&ouro
M=(cv2.GaussianBlur(G,(0,0),3.2)>62)&ouro; M=cv2.GaussianBlur(M.astype('f4'),(0,0),4.5)>.5
l,k=nd.label(M); z=nd.sum(M,l,range(1,k+1)); M=np.isin(l,[i+1 for i,q in enumerate(z) if q>1500])
h=~M; l,k=nd.label(h); z=nd.sum(h,l,range(1,k+1)); M|=np.isin(l,[i+1 for i,q in enumerate(z) if q<260])
# chapeu: as dobras e o coracao ficam opacos, como no filme
cz=pol([(400,200),(980,200),(980,505),(860,505),(860,708),(640,708),(520,690),(520,505),(400,505)],.62); ch=nd.binary_fill_holes(nd.binary_closing(np.pad(M&cz,60),iterations=22))[60:-60,60:-60]; ch&=cz; M|=ch
def macio(M,s=3.):
    a=cv2.GaussianBlur(M.astype("f4"),(0,0),s); a=np.clip((a-.36)/.34,0,1); return a*a*(3-2*a)
def limpa(M,n=4):
    d=nd.binary_erosion(M,iterations=n); i=nd.distance_transform_edt(~d,return_distances=False,return_indices=True); return np.where(d[...,None],m,m[i[0],i[1]])
cor=limpa(M); A=macio(M)
# chocolate e cabo
doce=pol([(1610,1100),(1623,1173),(1620,1325),(1632,1337),(1656,1330),(1660,1315),(1652,1205),(1693,1233),(1717,1253),(1709,1370),(1722,1382),(1745,1375),(1748,1360),(1743,1262),(1783,1280),(1788,1342),(1802,1350),(1816,1342),(1813,1293),(1836,1300),(1760,1207),(1693,1147),(1660,1100),(1633,1080)])
cabo=pol([(1954,1450),(2000,1425),(2025,1408),(2071,1456),(2292,1808),(2293,1842),(2278,1867),(2285,1975),(2272,1987),(2256,1983),(2248,1908),(2234,1935),(2231,2125),(2215,2152),(2199,2130),(2191,1950),(2171,1892),(2144,1852),(2139,1995),(2124,2016),(2106,2014),(2102,1983),(2112,1833),(2087,1733),(1979,1512)])
E2=doce|cabo; a2=macio(E2,3.5); A=np.maximum(A,a2); cor=np.where((a2>0)[...,None]&~M[...,None],m,cor)
# arames: transparencia pela propria luz do metal
gaiola=pol([(1590,1085),(1590,985),(1640,910),(1740,878),(1830,895),(1930,985),(1975,1140),(2035,1415),(1960,1460),(1810,1310),(1690,1160),(1640,1110)]); gm=cv2.GaussianBlur(gaiola.astype("f4"),(0,0),4)
fio=np.clip((g-34)/62,0,1)*gm*(~M); novo=fio>A; cor=np.where(novo[...,None],np.maximum(m,0),cor); A=np.maximum(A,fio)
o=np.dstack([np.clip(cor,0,255),A*255]).round().astype("u1"); ys,xs=np.where(A>.05); y0,y1,x0,x1=ys.min()-12,ys.max()+12,xs.min()-12,xs.max()+12; print("caixa",x0,y0,x1-x0,y1-y0)
cv2.imwrite("logo.png",o[y0:y1,x0:x1]); oh=o.copy(); oh[...,3]=(macio(ch|(M&cz))*255).astype("u1"); ys,xs=np.where(oh[...,3]>12); cv2.imwrite("chapeu.png",oh[ys.min()-8:ys.max()+8,xs.min()-8:xs.max()+8])
L=Image.open("logo.png"); C=Image.open("chapeu.png"); P=Image.new("RGB",(1900,1080),(36,4,16)); P.paste((195,20,95),(1130,0,1900,520)); w=1110; a=L.resize((w,round(w*L.height/L.width)),Image.LANCZOS); P.paste(a,(5,5),a)
x=1140
for w in (420,150,90): b=L.resize((w,round(w*L.height/L.width)),Image.LANCZOS); P.paste(b,(x,60),b); P.paste(b,(x,560),b); x+=w+20
for i,w in enumerate((130,48,24)): b=C.resize((w,round(w*C.height/C.width)),Image.LANCZOS); P.paste(b,(1600+i*100+(i>0)*50,850),b)
P.save("p.png")

# tira do chapéu a ponta solta do J: fica só o maior pedaço
a = cv2.imread("chapeu.png", -1); n, l, s, _ = cv2.connectedComponentsWithStats((a[..., 3] > 40).astype("u1"))
a[..., 3] *= cv2.dilate((l == 1 + s[1:, 4].argmax()).astype("u1"), np.ones((5, 5), "u1")); cv2.imwrite("chapeu.png", a)
