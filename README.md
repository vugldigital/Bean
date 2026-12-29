# Site van Jessie van Vugt

De kant-en-klare site staat in `site/`. Die map kun je op elke webhost zetten.

- `python3 build.py` (nodig: `pip install fonttools uharfbuzz`) maakt `site/index.html`, `robots.txt` en `sitemap.xml` opnieuw. Domein, LinkedIn en e-mail staan bovenaan dat bestand.
- `template.html`: tekst en opmaak. `scene.js`: Jessies eigen keramiek in 3D (vormen in `site/keramiek.bin`, kleur in `site/keramiek.webp`). `lamp.js`: de lamp die bezoekers zelf kleien, glazuren en laten branden. `tattoos.py`: tekent de tattoos naar `symbols.svg.txt`.
- `site/keramiek-*.webp` zijn foto's van de 3D-stukken (gemaakt met `shot.cjs`), voor browsers zonder WebGL en tot iemand scrolt.
- `foto.py <foto>` maakt de zwart-witversie van het portret, `foto_brug.py <foto>` de kleurenfoto in de polaroid.
- `font/`: het kopletter Zacht Tattoo, nagetekend van de zachte hoofdletters onderaan Daans letterplaat (`maak_zacht.py`). Alleen hoofdletters.
- Delen op LinkedIn en WhatsApp: titel en tekst staan in `build.py` (`DEEL`), de afbeelding is `site/og.jpg`. Werkt pas als de site live staat.
- `naam.js` laat de naam bovenaan soepel meebewegen; de h1 zelf blijft gewone tekst.
- Het nummer achter Luister en lees staat als `LIJST` in `build.py`.
- Persoonlijke link per sollicitatie: `https://<domein>/?bij=Naam van organisatie`.
- Live zetten: de tak `live` bevat alleen de inhoud van `site/`, plus `CNAME` en `.nojekyll`. GitHub Pages publiceert die tak op bean.vugldigital.nl.
