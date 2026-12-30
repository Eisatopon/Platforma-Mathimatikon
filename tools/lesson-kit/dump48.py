import json
S = '/tmp/claude-0/s/296683783253/scratchpad/'
n = json.load(open('/home/user/Platforma-Mathimatikon/frontend/src/data/content.json'))['lessonDetails']
o = json.load(open(S + 'old.json'))['lessonDetails']
print('changed', [k for k in n if n[k] != o.get(k)])
