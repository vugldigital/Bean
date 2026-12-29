# Site van Jessie van Vugt

De kant-en-klare site staat in `site/`. Die map kun je op elke webhost zetten.

- `python3 build.py` maakt `site/index.html`, `robots.txt` en `sitemap.xml` opnieuw. Domein, LinkedIn en e-mail staan bovenaan dat bestand.
- `template.html`: tekst en opmaak. `scene.js`: de 3D-octopus. `bord.js`: het bord dat bezoekers zelf kleien, bakken en beschilderen. `tattoos.py`: tekent de tattoos naar `symbols.svg.txt`.
- `site/octopus.webp` is een foto van de 3D-scene, voor browsers zonder WebGL.
- `foto.py <foto>` maakt de zwart-witversie van het portret, `foto_brug.py <foto>` die bij het kennismaken.
- `font/`: het kopletter Alles Komt Goed, nagemaakt vanaf een letterplaat (jpeg) met `maak_font.py`. Trema's, accenten, aanhalingstekens, dubbele punt en haakjes stonden niet op de plaat en zijn erbij gemaakt.
- Persoonlijke link per sollicitatie: `https://<domein>/?bij=Naam van organisatie`.
