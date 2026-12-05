import requests,concurrent.futures,json
from bs4 import BeautifulSoup
from urllib.parse import urljoin,urlsplit
from pathlib import Path
ROOT='https://norfolkwineandspirits.com'
urls=['/','/shop/','/wp-json/','/wp-json/wc/store/v1/products?per_page=1','/wp-json/wc/store/v1/products/categories?per_page=1','/wp-sitemap.xml','/sitemap_index.xml','/robots.txt']
def inspect(path):
 try:
  r=requests.get(ROOT+path,timeout=18)
  info={'path':path,'url':r.url,'status':r.status_code,'headers':{k:v for k,v in r.headers.items() if k.lower() in {'server','content-type','link','x-wp-total','x-wp-totalpages'}}}
  if 'application/json' in r.headers.get('content-type',''):
   j=r.json()
   info['data']=({k:j[k] for k in ('name','namespaces') if k in j} or {k:j[k] for k in ('code','message') if k in j}) if isinstance(j,dict) else j
  elif path in ('/','/shop/') and r.ok:
   s=BeautifulSoup(r.text,'html.parser')
   nav=s.select_one('header nav') or s.select_one('nav')
   info['navigation']=[{'label':a.get_text(' ',strip=True),'href':a.get('href'),'depth':len(a.find_parents('ul'))} for a in nav.select('a[href]')] if nav else []
   info['footer']=[{'label':a.get_text(' ',strip=True),'href':a.get('href')} for a in s.select('footer a[href]') if a.get_text(' ',strip=True)]
   info['products']=[{'label':a.get_text(' ',strip=True),'href':a.get('href')} for a in s.select('a.woocommerce-LoopProduct-link')][:15]
   info['mpn']=[x.get('data-product_id') for x in s.select('[data-product_id]') if x.get('data-product_id')]
  else: info['data']=r.text[:4000]
  return info
 except Exception as e: return {'path':path,'error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool: data=list(pool.map(inspect,urls))
Path('artifacts/audit/public-stack.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
for x in data: print(x.get('path'),x.get('status'),x.get('url'), x.get('headers'),len(x.get('navigation',[])),str(x.get('data',''))[:450])
