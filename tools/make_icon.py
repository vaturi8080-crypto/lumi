import numpy as np, math
from PIL import Image, ImageDraw, ImageFilter
S=2048
def radial(size,center,r,c0,c1):
    y,x=np.mgrid[0:size[1],0:size[0]].astype(np.float32)
    d=np.sqrt((x-center[0])**2+(y-center[1])**2)/r; d=np.clip(d,0,1)[...,None]
    a=np.array(c0,np.float32);b=np.array(c1,np.float32)
    return Image.fromarray((a*(1-d)+b*d).astype(np.uint8))
def glow(size,center,r,color,alpha):
    y,x=np.mgrid[0:size[1],0:size[0]].astype(np.float32)
    d=np.sqrt((x-center[0])**2+(y-center[1])**2)/r; a=np.clip(1-d,0,1)**2*alpha
    im=np.zeros((size[1],size[0],4),np.uint8); im[...,:3]=color; im[...,3]=(a*255).astype(np.uint8)
    return Image.fromarray(im,'RGBA')
def star(d,cx,cy,r,fill):
    pts=[]
    for i in range(8):
        ang=i*math.pi/4; rr=r if i%2==0 else r*0.28
        pts.append((cx+rr*math.sin(ang),cy-rr*math.cos(ang)))
    d.polygon(pts,fill=fill)
def mascot(img,cx,cy,R,shadow=True,face=False):
    """lamp face + open book, drawn onto RGBA img"""
    W,H=img.size
    if shadow:
        sh=Image.new('RGBA',img.size,(0,0,0,0));sd=ImageDraw.Draw(sh)
        sd.ellipse([cx-R*1.02,cy-R*0.9,cx+R*1.02,cy+R*1.2],fill=(0,30,26,120))
        img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(R*0.12)))
    # flat lamp: red-pen circle with a warm light centre (same as the in-app logo)
    d=ImageDraw.Draw(img)
    for k in range(8):   # short light rays, like a hand-drawn lamp
        a=k*math.pi/4+math.pi/8; r0,r1=R*1.18,R*1.42
        if math.sin(a)>0.5: continue   # no rays under the book
        d.line([(cx+r0*math.cos(a),cy+r0*math.sin(a)),(cx+r1*math.cos(a),cy+r1*math.sin(a))],fill=(217,74,61,255),width=max(3,int(R*0.11)))
        for rr in (r0,r1): d.ellipse([cx+rr*math.cos(a)-R*0.055,cy+rr*math.sin(a)-R*0.055,cx+rr*math.cos(a)+R*0.055,cy+rr*math.sin(a)+R*0.055],fill=(217,74,61,255))
    d.ellipse([cx-R,cy-R,cx+R,cy+R],fill=(217,74,61,255))
    d.ellipse([cx-R*0.5,cy-R*0.5,cx+R*0.5,cy+R*0.5],fill=(255,243,214,255))
    if face:
        # eyes
        ink=(36,20,12,255)
        for ex in (-0.36,0.36):
            d.ellipse([cx+ex*R-R*0.12,cy-R*0.2-R*0.17,cx+ex*R+R*0.12,cy-R*0.2+R*0.17],fill=ink)
            d.ellipse([cx+ex*R-R*0.02,cy-R*0.31,cx+ex*R+R*0.07,cy-R*0.22],fill=(255,255,255,235))
        # cheeks
        ck=Image.new('RGBA',img.size,(0,0,0,0));cd=ImageDraw.Draw(ck)
        for ex in (-0.58,0.58): cd.ellipse([cx+ex*R-R*0.16,cy+R*0.02,cx+ex*R+R*0.16,cy+R*0.22],fill=(255,120,130,150))
        img.alpha_composite(ck.filter(ImageFilter.GaussianBlur(R*0.04)))
        # smile
        d.arc([cx-R*0.3,cy-R*0.08,cx+R*0.3,cy+R*0.36],start=20,end=160,fill=ink,width=max(2,int(R*0.075)))
    # open book under the face
    bw=R*1.25; by=cy+R*1.02
    for side in (-1,1):
        top=[(cx+side*(i/40)*bw, by-math.sin(i/40*math.pi)*R*0.22) for i in range(41)]
        th=R*0.2
        page=top+[(x,y+th) for x,y in reversed(top)]
        d.polygon([(x,y+R*0.07) for x,y in page],fill=(31,79,191,255))   # page edge (depth)
        d.polygon(page,fill=(255,255,255,255))
        for k in (0.35,0.6): # text lines
            pts=[(cx+side*(i/40)*bw*0.86+side*bw*0.08, by-math.sin(i/40*math.pi)*R*0.22+th*k) for i in range(4,37)]
            d.line(pts,fill=(170,190,235,255),width=max(1,int(R*0.025)))
    d.ellipse([cx-R*0.05,by-R*0.02,cx+R*0.05,by+R*0.24],fill=(31,79,191,255))
def make(full=True,bg=True,scale=1.0,size=S):
    """notebook-paper icon: cream page, blue rules, red margin, lamp over an open book"""
    img=Image.new('RGBA',(size,size),(0,0,0,0))
    if bg:
        img.alpha_composite(Image.new('RGBA',(size,size),(246,242,231,255)))
        ln=Image.new('RGBA',(size,size),(0,0,0,0));d=ImageDraw.Draw(ln)
        step=size/12
        for i in range(1,12): d.line([(0,i*step),(size,i*step)],fill=(31,79,191,40),width=max(2,int(size/420)))
        d.line([(size*0.15,0),(size*0.15,size)],fill=(217,74,61,120),width=max(3,int(size/260)))
        img.alpha_composite(ln)
    mascot(img,size*0.53,size*0.42,size*0.2*scale,shadow=False)
    return img
if __name__=='__main__':
    import os;make().save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','store','icon-master-2048.png'))
