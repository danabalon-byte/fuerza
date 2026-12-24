# Animaciones 3D (cuádriceps de pie y postura del niño)

1. Descargar Universal Animation Library [Standard] (Quaternius, CC0) y copiar `Unreal-Godot/UAL1_Standard.glb` aquí como `m.glb`.
2. `npm i --ignore-scripts three` (requiere además Playwright y Chrome; ajustar la ruta en `run.js`).
3. `node run.js quad all` o `node run.js child all` (sin `all`: cuatro cuadros de prueba).
4. `ffmpeg -framerate 30 -i quad/f%03d.jpg -c:v libx264 -pix_fmt yuv420p -movflags +faststart quad.mp4`

## Sentadilla goblet y peso muerto rumano (espalda neutra)

En `neutro/`: copiar ahí `m.glb` y `node_modules`, y correr `node go.js all`. La columna no se flexiona: toda la inclinación es la rotación de la pelvis (bisagra de cadera).
