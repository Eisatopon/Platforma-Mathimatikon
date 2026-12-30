import json
S = '/tmp/claude-0/s/230882255545/scratchpad/'
n = json.load(open('/home/user/Platforma-Mathimatikon/frontend/src/data/content.json'))['lessonDetails']
o = json.load(open(S + 'old.json'))['lessonDetails']
json.dump(n['g7-b1-3'], open(S + 'g7-b1-3-full.json', 'w'), ensure_ascii=False, indent=1)
print('changed', [k for k in n if n[k] != o.get(k)])
print('sticks', [k for k in n if 'ξυλάκι' in json.dumps(n[k], ensure_ascii=False)])
