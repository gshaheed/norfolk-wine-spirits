import sys, json, requests, importlib.util
from pathlib import Path
spec=importlib.util.spec_from_file_location('baseline', 'scripts/capture-baseline.py')
c=importlib.util.module_from_spec(spec); spec.loader.exec_module(c)
info=json.loads(Path('artifacts/audit/public-stack.json').read_text(encoding='utf8'))
for row in info[:2]:
 print(row['path'],row['navigation'][:8],row['products'][:3])
if len(sys.argv)>1:
 for n,u,w in [('product',info[0]['products'][1]['href'],1440),('checkout',c.SITE+'/checkout/',390),('wine',c.SITE+'/product-category/wine/',1440)]:
  try:
   v=c.scan(n,u,w,'live',False)
   Path('artifacts/audit/'+n+'-live.json').write_text(json.dumps(v,ensure_ascii=False,indent=2),encoding='utf8')
   print(n,v['status'],v['url'],v['headings'][:8],flush=True)
  except Exception as e: print(n,e,flush=True)
