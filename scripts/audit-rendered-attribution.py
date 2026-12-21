from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlparse,parse_qs
class Links(HTMLParser):
 def __init__(self): super().__init__(); self.links=[]
 def handle_starttag(self,tag,attrs):
  if tag=='a': self.links.append(dict(attrs))
issues=[];count=0;articles=0
for file in Path('.next/server/app').rglob('*.html'):
 parser=Links();parser.feed(file.read_text());slug=file.stem
 isarticle=file.parent.name=='blog' and Path('src/content/blog',slug+'.mdx').exists()
 if isarticle:
  articles+=1
  if not any(x.get('href')=='/newsletter?source='+slug for x in parser.links):issues.append([str(file),'missing newsletter'])
 for a in parser.links:
  u=urlparse(a.get('href',''));q=parse_qs(u.query)
  if isarticle and not u.netloc and u.path in ['/start-a-shopify-store','/shopify-free-trial-deal','/is-shopify-right-for-you','/topics/start-a-store','/tools/shopify-startup-cost-calculator','/tools/shopify-whop-square-calculator','/resources/shopify-launch-checklist','/tools/shopify-first-year-profit-calculator','/tools/shopify-launch-planner'] and q.get('from_article')!=[slug]: issues.append([str(file),'missing article bridge',a])
  if u.hostname=='shopify.pxf.io':
   count+=1
   if u.path!='/c/6318547/3797171/13624' or not q.get('subId1') or not q.get('subId2') or 'sponsored' not in a.get('rel',''):issues.append([str(file),'bad affiliate',a])
   if isarticle and q.get('subId1')!=[slug]:issues.append([str(file),'wrong article',q])
print({'articles':articles,'affiliateLinks':count,'issues':issues[:15],'issueCount':len(issues)})
assert not issues
