"""Arma la app completa a partir de src/template.html.

Uso (desde la raíz del repo):  python3 src/build.py
Genera:
  build/Go-Trips.html  -> la página sola (la que se publica como artifact web)
  www/index.html       -> la versión para teléfono y PC (con el puente nativo), que usan los builds de GitHub
"""
import os, subprocess, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = lambda n: open(os.path.join(root, 'src', n), encoding='utf-8').read()
t = src('template.html').replace('__DATA__', src('items.json')).replace('__WELCOME__', src('welcome.b64')).replace('__ICON__', src('icon.b64'))
os.makedirs(os.path.join(root, 'build'), exist_ok=True)
page = os.path.join(root, 'build', 'Go-Trips.html')
open(page, 'w', encoding='utf-8').write(t)
subprocess.run([sys.executable, os.path.join(root, 'tools', 'build_www.py'), page, os.path.join(root, 'www', 'index.html')], check=True)
print('Listo:', page, 'y www/index.html')
