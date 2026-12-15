import json, re, sys
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit, unquote, parse_qs
import xml.etree.ElementTree as ET

ROOT = Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve()
BASE = 'https://s2030vip-hub.github.io/s2030/'
errors=[]
def check(ok, msg):
    if not ok: errors.append(msg)
class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True); self.links=[]; self.ids=set(); self.tags=[]; self.text=[]
        self.feed(path.read_text(encoding='utf-8'))
    def handle_starttag(self, tag, attrs):
        a=dict(attrs); self.tags.append((tag,a))
        if 'id' in a: self.ids.add(a['id'])
        for k in ('href','src'):
            if k in a: self.links.append(a[k])
    def handle_data(self, data): self.text.append(data)

def main():
    services=json.loads((ROOT/'services.json').read_text(encoding='utf-8'))
    assert isinstance(services,list) and services, 'Expected nonempty service list'
    slugs=[]
    for s in services:
        for key in ('slug','name','summary','detail','icon'):
            assert isinstance(s[key],str) and s[key].strip(), f'Invalid {key}'
        assert re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',s['slug']), 'Invalid slug'
        slugs.append(s['slug'])
    assert len(slugs)==len(set(slugs)), 'Duplicate slug'
    routes=['services/'+s+'.html' for s in slugs]
    expected={'index.html',*routes}
    actual={'index.html'} if (ROOT/'index.html').is_file() else set()
    actual.update(p.relative_to(ROOT).as_posix() for p in (ROOT/'services').rglob('*.html'))
    check(actual==expected,f'Page set mismatch: missing={expected-actual}, extra={actual-expected}')
    ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
    xml=ET.parse(ROOT/'sitemap.xml').getroot()
    locs=[e.text for e in xml.findall('s:url/s:loc',ns)]
    urls=[BASE]+[urljoin(BASE,r) for r in routes]
    check(len(locs)==len(urls) and set(locs)==set(urls),'Sitemap mismatch or duplicate')
    pages={r:Page(ROOT/r) for r in actual}
    home=pages.get('index.html')
    if home:
        service_links=[a.get('href') for t,a in home.tags if t=='a' and 'service-link' in a.get('class','').split()]
        check(sorted(service_links)==sorted(routes),'Home service links mismatch')
    for s,r in zip(services,routes):
        for p,fields in [(home,('name','summary')),(pages.get(r),('name','summary','detail'))]:
            if p:
                for field in fields: check(s[field] in p.text,f'{r}: missing {field}')
                wa=[urlsplit(a.get('href','')) for t,a in p.tags if t=='a' and 'data-whatsapp' in a]
                check(any(u.hostname=='wa.me' and s['name'] in parse_qs(u.query).get('text',[''])[0] for u in wa),f'{r}: missing service WhatsApp message')
    for r,p in pages.items():
        page_url=BASE if r=='index.html' else urljoin(BASE,r)
        canon=[a.get('href') for t,a in p.tags if t=='link' and a.get('rel')=='canonical']
        check(canon==[page_url],f'{r}: invalid canonical')
        for t,a in p.tags:
            if t=='a' and 'data-whatsapp' in a:
                u=urlsplit(a.get('href',''))
                check(u.scheme=='https' and u.netloc=='wa.me' and u.path=='/966502945852' and bool(parse_qs(u.query).get('text')),f'{r}: invalid WhatsApp URL')
        for link in p.links:
            u=urlsplit(urljoin(page_url,link)); base=urlsplit(BASE)
            if u.netloc!=base.netloc or u.scheme not in ('http','https'): continue
            check(u.scheme=='https' and u.path.startswith(base.path),f'{r}: link outside site: {link}')
            if not u.path.startswith(base.path): continue
            rel=unquote(u.path[len(base.path):]); rel=rel+'index.html' if not rel or rel.endswith('/') else rel
            target=(ROOT/rel).resolve()
            check(target.is_relative_to(ROOT) and target.is_file(),f'{r}: broken link {link}')
            if u.fragment and target.is_file() and target.suffix=='.html':
                dest=pages.get(rel) or Page(target)
                check(unquote(u.fragment) in dest.ids,f'{r}: missing anchor {link}')
    if errors: raise ValueError('\n'.join(errors))
    print(f'PASS: {len(services)} services, {len(pages)} pages, {len(locs)} sitemap URLs; internal links and WhatsApp format')
if __name__=='__main__':
    try: main()
    except Exception as e: print(f'FAIL: {e}',file=sys.stderr); sys.exit(1)
