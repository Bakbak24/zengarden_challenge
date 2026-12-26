# CSS Zen Garden: gotische architectuur

Link van site: https://zengarden-challenge.vercel.app/

## Twee versies

- **2024** staat in de root (`index.html` en `style.css`). Probeer zelf te zoeken waar de content (teksten) verstopt ligt bij de Notre-Dame. Tip: hover over de gargoyle-standbeeldjes 🦇 of de raampjes 🪟! Tussen de torens hangt nu een klok. Luid hem om naar de nieuwe versie te gaan.
- **2026** staat in `remastered/`. Je vliegt door het rozetraam naar binnen, loopt door de kerk en komt uit in een echte zentuin.

Zengarden Guide Youtube Video: https://youtu.be/MOIYGfvfBwI?feature=shared

## De regel van de challenge

Bij CSS Zen Garden mag je alleen de CSS veranderen. Daar houdt de versie van 2026 zich aan: `remastered/index.html` is byte voor byte de HTML van 2024 en er is geen JavaScript. De 3D-kerk, de wandeling en de knop terug zijn allemaal `remastered/style.css`.

De wandeling gebruikt scroll-driven animations. Kan een browser dat niet, of staat "minder beweging" aan, dan krijg je dezelfde pagina zonder camerabeweging.

## Lokaal draaien

Geen build nodig. Start een server in deze map, bijvoorbeeld `npx http-server`, en open de pagina. De links naar andere Zen Garden-ontwerpen en de knop terug naar 2024 lopen via `vercel.json` en werken dus alleen op Vercel.

## Onderdelen

`remastered/art/` is getekend op basis van de originele SVG's. `bell.css` en `bell.js` zijn de klok op de oude pagina. Lettertypes: Old London en Grenze (OFL).
