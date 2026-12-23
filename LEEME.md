# Fuerza · Plan Illapel: paquete listo para publicar

Estado: **preparado, sin publicar**. Nada se sube a GitHub ni a Firebase sin tu visto bueno explícito.

## Contenido de esta carpeta (`fuerza/`)
- `index.html`: la app completa (32 ejercicios, rutinas, reproductor guiado, pulsómetro Bluetooth, exportación .tcx, 13 videos 3D incrustados).
- `manifest.json`, `icon-*.png`, `icon.svg`: instalación en Android como app.
- `sw.js`: uso sin red (probado en modo avión tras la primera carga).
- `fonts/`: Barlow (licencia OFL) e íconos Phosphor (MIT), con sus licencias.
- `CREDITOS.md`: orígenes y licencias de lo que usa la app.

## Cómo publicar (cuando tú lo apruebes)
1. Respaldar el repositorio de GitHub Pages.
2. Copiar la carpeta `fuerza/` completa en la raíz del sitio, como subcarpeta propia, **sin tocar Camino ni GRNT**. Copiar también `.nojekyll` si el sitio aún no lo tiene.
3. Esperar a que Pages termine (1 a 2 minutos) y abrir `https://<tu-sitio>/fuerza/` en Chrome del teléfono.
4. Menú ⋮ → Instalar app.
5. Probar: abrir una rutina; activar modo avión y repetir; probar el pulsómetro Bluetooth (solo funciona con HTTPS, que Pages ya da).

## Qué no funciona en el visor de Claude (sí al publicar)
- Pulsómetro por Bluetooth, instalación como app, uso sin red y descargas: el visor las bloquea.

## Pendiente de verificar en tu teléfono
- Voces en español, pantalla que no se bloquee, banda de pulsómetro real, instalación.
- Resistencias de bandas sugeridas: por confirmar antes de comprar.
