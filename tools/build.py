t=open('template.html').read()
t=t.replace('__DATA__',open('items.json').read()).replace('__WELCOME__',open('welcome.b64').read()).replace('__ICON__',open('icon.b64').read())
open('Go-Nihon.html','w').write(t);print(len(t))
