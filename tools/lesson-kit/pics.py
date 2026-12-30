from PIL import Image
def side(fs,o):
    im=[Image.open(f).convert('RGB') for f in fs];c=Image.new('RGB',(sum(i.width+20 for i in im),max(i.height for i in im)),'white');x=0
    for i in im:c.paste(i,(x,0));x+=i.width+20
    c.save(o)
side(['desk-1.png','desk-4.png','desk-5.png','desk-7.png'],'rest.png')
def cols(f,o,n,t=0):
    i=Image.open(f).convert('RGB');h=-(-(i.height-t)//n);c=Image.new('RGB',((i.width+20)*n,h),'white')
    for k in range(n):c.paste(i.crop((0,t+k*h,i.width,min(i.height,t+(k+1)*h))),(k*(i.width+20),0))
    c.save(o)
cols('phone-2.png','ph.png',5);cols('phone-6.png','sol.png',4,1150);cols('phone-3.png','ph3.png',4,1150)
