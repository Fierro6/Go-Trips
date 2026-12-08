# Arma www/index.html a partir de la página de Go-Trips (Go-Nihon.html) + el adaptador nativo.
import sys,os
src,out=sys.argv[1],sys.argv[2]
page=open(src,encoding='utf-8').read()
shim=open(os.path.join(os.path.dirname(__file__),'native-shim.html'),encoding='utf-8').read()
head='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#c6e2ed"><style>body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}:root{padding:env(safe-area-inset-top) 0 0}</style></head><body>'
i=page.index('<script>')
html=head+page[:i]+shim+page[i:]+'</body></html>'
open(out,'w',encoding='utf-8').write(html)
print('ok',len(html))
