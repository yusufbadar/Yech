# Counts the category tags StockSharp puts on each connector class ([MessageAdapterCategory(...)]).
# Usage: python3 -I tally_connectors.py <path to Connectors clone> [Tag ...]   Reads files only.
import os,re,sys,collections
root=sys.argv[1]
rows=[]
for d in sorted(os.listdir(root)):
    p=os.path.join(root,d)
    if not os.path.isdir(p) or d.startswith('.'): continue
    for dp,_,fs in os.walk(p):
        for f in fs:
            if not f.endswith('.cs'): continue
            try: t=open(os.path.join(dp,f),encoding='utf-8',errors='replace').read()
            except: continue
            m=re.search(r'\[MessageAdapterCategory\((.*?)\)\]',t,re.S)
            if m:
                cats=set(re.findall(r'MessageAdapterCategories\.(\w+)',m.group(1)))
                rows.append((d,f,cats))
c=collections.Counter()
for d,f,cats in rows:
    for x in cats: c[x]+=1
print('adapters with category attribute:',len(rows),'in',len(set(r[0] for r in rows)),'folders')
print(sorted(c.items(),key=lambda x:-x[1]))
for want in sys.argv[2:]:
    print(want,':',', '.join(sorted(set(d for d,f,cats in rows if want in cats))))
