def lesson_edit(fn,pairs):
    P='../backend/seed_content.py';s=open(P).read();i=s.index('def '+fn);b=s[i:]
    for x,y in pairs:
        assert b.count(x)==1,(b.count(x),x); b=b.replace(x,y)
    open(P,'w').write(s[:i]+b)
def edit(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
