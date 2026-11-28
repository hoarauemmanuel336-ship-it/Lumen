"""Relevé ponctuel : les deux documents officiels des intentions de prière
du pape (2026 et 2027, en français), tirés du site du Réseau mondial."""
import os, urllib.request
os.makedirs('recu', exist_ok=True)
for nom, u in [('2026.pdf', 'https://www.popesprayer.va/wp-content/uploads/2025/06/FRA-INTENTIONS-DE-PRIERE-DU-SAINT-PERE-2026-1.pdf'),
               ('2027.pdf', 'https://www.popesprayer.va/wp-content/uploads/2026/01/FR-INTENTIONS-2027-PAPE-LEON-XIV-P.-Fabre.pdf')]:
    r = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (Lumen, lumenveritatis.net)'}), timeout=60)
    open('recu/' + nom, 'wb').write(r.read())
