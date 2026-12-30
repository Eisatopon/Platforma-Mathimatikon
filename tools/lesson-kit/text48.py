import json,sys
S='/tmp/claude-0/s/296683783253/scratchpad/'; out=S+sys.argv[1]
l=json.load(open('src/data/content.json'))['lessonDetails']['g7-b2-3']
def w(o,p,f):
    if isinstance(o,dict):
        for k,v in o.items(): w(v,p+'.'+k,f)
    elif isinstance(o,list):
        for i,v in enumerate(o): w(v,p+f'[{i}]',f)
    else: f.write(f'{p[1:]}: {o}\n')
with open(out+'/lesson.txt','w') as f: w(l,'',f)
