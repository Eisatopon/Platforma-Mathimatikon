import sys
from PIL import Image
def row(im,out):
    W=sum(i.width for i in im)+30*(len(im)-1); H=max(i.height for i in im); c=Image.new('RGB',(W,H),'white'); x=0
    for i in im: c.paste(i,(x,0)); x+=i.width+30
    c.save(out); print(out,c.size)
o=lambda n:Image.open(n).convert('RGB')
for k in ['phone','desk','dark']: row([o(f'{k}-lab{i}.png') for i in range(3)],f'labs-{k}.png')
t=o('desk-2.png'); L=lambda i,a,b:i.crop((560,a,2170,b)); h=t.height-250; a,b=map(int,sys.argv[1:3]); row([L(t,780,a),L(t,b,h)],'theory.png')
a,b=o('desk-3.png'),o('desk-6.png'); row([L(a,780,a.height-250),L(b,780,b.height-250)],'ex.png'); print(t.size)
