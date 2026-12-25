#!/usr/bin/env python3
"""Joue les niveaux et les grottes du jour en suivant seulement le bouton Indice.

    python3 tests/jouer.py niveaux          # les 16 niveaux
    python3 tests/jouer.py jours            # les 1001 grottes du jour (environ 4 minutes)
    python3 tests/jouer.py jours 0 100      # une partie seulement

A relancer apres toute modification de la physique (app.js) ou de Grottes.jour (grottes.js).
Demande Playwright pour Python ; CHROME=/chemin/vers/chrome pour choisir le navigateur.
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright

ici = pathlib.Path(__file__).resolve().parent
robot = (ici / 'robot.js').read_text()
quoi = sys.argv[1] if len(sys.argv) > 1 else 'niveaux'
de, a = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (0, 1001)
rates = []
with sync_playwright() as p:
    nav = p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
    page = nav.new_page(viewport={'width': 844, 'height': 390})
    page.on('pageerror', lambda e: rates.append(('erreur', str(e))))
    page.add_init_script("localStorage.setItem('minelings:vu-zoom','true')")
    page.goto((ici.parent / 'index.html').as_uri())
    page.wait_for_function('window.minelings')
    if quoi == 'niveaux':
        for n in range(1, 17):
            page.evaluate("n=>document.getElementById('lv'+n).click()", n)
            r = page.evaluate(robot)
            print(n, r.split(' | ')[:3])
            if not r.startswith('end | sauvés 20'):
                rates.append((n, r))
    else:
        for n in range(de, a):
            r = page.evaluate("n=>{minelings.playCave({t:'j',d:'2026-01-01',def:Grottes.jour(n)});(" + robot + ")();return minelings.s.saved}", n)
            if r < 12:
                rates.append((n, r))
        print(a - de, 'grottes jouées')
    nav.close()
print('OK' if not rates else rates)
sys.exit(bool(rates))
