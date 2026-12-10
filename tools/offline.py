# Mete adentro de www/ las letras (Google Fonts) y los lectores de Excel/PDF, para que la app funcione sin señal.
import re, os, sys, hashlib, urllib.request
www = sys.argv[1] if len(sys.argv) > 1 else 'www'
idx = os.path.join(www, 'index.html')
html = open(idx, encoding='utf-8').read()
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'}
def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return r.read()
# 1) librerías
CDN = 'https://cdnjs.cloudflare.com/ajax/libs/'
for rel in ['xlsx/0.18.5/xlsx.full.min.js', 'pdf.js/3.11.174/pdf.min.js', 'pdf.js/3.11.174/pdf.worker.min.js', 'leaflet/1.9.4/leaflet.min.js', 'leaflet/1.9.4/leaflet.min.css']:
    dst = os.path.join(www, 'lib', rel); os.makedirs(os.path.dirname(dst), exist_ok=True)
    open(dst, 'wb').write(get(CDN + rel)); print('lib', rel)
html = html.replace("const CDN='https://cdnjs.cloudflare.com/ajax/libs/';", "const CDN='lib/';")
# 2) letras
m = re.search(r'<link href="(https://fonts\.googleapis\.com/css2\?[^"]+)" rel="stylesheet">', html)
if m:
    css = get(m.group(1).replace('&amp;', '&')).decode('utf-8')
    os.makedirs(os.path.join(www, 'fonts'), exist_ok=True)
    def fetch_font(mm):
        url = mm.group(1); name = hashlib.sha1(url.encode()).hexdigest()[:16] + '.woff2'
        p = os.path.join(www, 'fonts', name)
        if not os.path.exists(p): open(p, 'wb').write(get(url))
        return 'url(' + name + ')'
    css = re.sub(r'url\((https://fonts\.gstatic\.com/[^)]+)\)', fetch_font, css)
    open(os.path.join(www, 'fonts', 'fonts.css'), 'w', encoding='utf-8').write(css)
    html = html.replace(m.group(0), '<link href="fonts/fonts.css" rel="stylesheet">')
    html = html.replace('<link rel="preconnect" href="https://fonts.googleapis.com">', '')
    print('fonts', len(os.listdir(os.path.join(www, 'fonts'))))
open(idx, 'w', encoding='utf-8').write(html)
print('offline ok')
