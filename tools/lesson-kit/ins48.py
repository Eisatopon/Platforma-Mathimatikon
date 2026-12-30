import ast,re
S='/tmp/claude-0/s/296683783253/scratchpad/'; P='../backend/seed_content.py'; s=open(P).read()
new='LESSONS = _upgrade_g7_b2_3_next_generation(LESSONS)\n'
if new in s: i=s.index('def _upgrade_g7_b2_3_next'); j=s.index(new)+len(new); s=s[:i].rstrip('\n')+'\n'+s[j:]
old=s[s.index('def _upgrade_g7_b2_2_next'):s.index('LESSONS = _upgrade_g7_b2_2_next')]
head=old[:old.index("        'theory': [")].replace('b2_2','b2_3').replace('b2-2','b2-3'); tail=old[old.index('    # The punctuation mark goes'):]
a='LESSONS = _upgrade_g7_b2_2_next_generation(LESSONS)\n'; assert s.count(a)==1
s=s.replace(a,a+'\n\n'+(head+open(S+'body48.py').read()+tail).rstrip()+'\n\n\n'+new); ast.parse(s); open(P,'w').write(s)
