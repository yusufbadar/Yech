# Fills RESULTS.md from the tables that run.js printed in out/, so every number in RESULTS.md comes from the code.
import re,os
d=os.path.dirname(os.path.abspath(__file__)); rd=lambda f: open(os.path.join(d,'out',f)).read().strip()
s=open(os.path.join(d,'RESULTS_template.md')).read()
fz=rd('frozen.md'); m=re.search(r'40-name list: (.*)',fz); list40=m.group(1).strip(); fz=fz[:m.start()].strip()
for k,v in {'scoreboard':rd('scoreboard.md'),'summary':rd('summary.md'),'luck':rd('luck.md'),'checks':rd('checks.md'),'frozen':fz,'list40':list40}.items(): s=s.replace('@@'+k+'@@',v)
assert '@@' not in s
open(os.path.join(d,'RESULTS.md'),'w').write(s)
