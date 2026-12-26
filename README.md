# CSS Zen Garden: gotische architectuur

Link van site: https://zengarden-challenge.vercel.app/

## Twee versies

- **2024** staat in de root (`index.html` en `style.css`). Probeer zelf te zoeken waar de content (teksten) verstopt ligt bij de Notre-Dame. Tip: hover over de gargoyle-standbeeldjes 🦇 of de raampjes 🪟! Op een telefoon of tablet past alles op één scherm en tik je op een verlicht raam, een deur, het rozetraam of de gargoyle. Luid de klok om naar de nieuwe versie te gaan.
- **2026** staat in `remastered/`. Je vliegt door het rozetraam naar binnen, loopt door de kerk en komt uit in een echte zentuin.

Zengarden Guide Youtube Video: https://youtu.be/MOIYGfvfBwI?feature=shared

## Hoe het werkt

De teksten van CSS Zen Garden zijn in beide versies gelijk gebleven. De kerk van 2026 wordt met WebGL op één canvas getekend (`remastered/walk.js`). Eerst was dat alleen CSS, maar de grote 3D-lagen waren te zwaar voor telefoons. Alle plaatjes zijn nu geladen voordat het eerste beeld verschijnt, en een langzaam toestel krijgt minder pixels in plaats van minder beelden per seconde. Zonder WebGL, of met "minder beweging" aan, zie je dezelfde pagina zonder wandeling.

## Lokaal draaien

Geen build nodig. Start een server in deze map, bijvoorbeeld `npx http-server`, en open de pagina. De links naar andere Zen Garden-ontwerpen en de knop terug naar 2024 lopen via `vercel.json` en werken dus alleen op Vercel.

## Onderdelen

`remastered/art/` is getekend op basis van de originele SVG's. `bell.css` en `bell.js` zijn de klok en de weergave op elk scherm van de oude pagina. Lettertypes: Old London en Grenze (OFL).
