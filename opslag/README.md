# Opslag voor de galerij

Bewaart lampen die bezoekers van bean.vugldigital.nl insturen. Draait op Vercel met een afgesloten (private) Blob-opslag.

- `/` is de goedkeurpagina, met een wachtwoord (instelling `WACHTWOORD`, minstens 10 tekens).
- Een lamp staat pas in de galerij als iemand op Plaatsen tikt.
- Bewaard wordt alleen: de ingevulde naam, de afbeelding en de dag.
- `lib/naam.js` is het naamfilter van de site zelf en wordt door `build.py` gemaakt.
- De teller (`api/tel.js`) bewaart alleen optelsommen per dag in Upstash Redis: bekeken pagina's en soort herkomst. Geen cookies, geen IP-adressen. Zonder gekoppelde database doet hij niets.
