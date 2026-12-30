import ast
S='/tmp/claude-0/s/230882255545/scratchpad/'; P='../backend/seed_content.py'; s=open(P).read()
assert '_upgrade_g7_b2_2_next' not in s
old=s[s.index('def _upgrade_g7_b2_1_next'):s.index('LESSONS = _upgrade_g7_b2_1_next')]
head=old[:old.index("        'theory': [")].replace('b2_1','b2_2').replace('b2-1','b2-2'); tail=old[old.index('    # The punctuation mark goes'):]
a='LESSONS = _upgrade_g7_b2_1_next_generation(LESSONS)\n'; assert s.count(a)==1
s=s.replace(a,a+'\n\n'+(head+open(S+'body47.py').read()+tail).rstrip()+'\n\n\nLESSONS = _upgrade_g7_b2_2_next_generation(LESSONS)\n'); ast.parse(s); open(P,'w').write(s)

