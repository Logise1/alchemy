# Clon de Infinite Craft

Este es un clon totalmente funcional de Infinite Craft que corre localmente en tu navegador.

## Cómo Jugar
1. Abre el archivo `index.html` en tu navegador (Chrome, Edge, Firefox).
2. Arrastra los elementos (Agua, Fuego, Tierra, Viento) desde la barra lateral al área principal.
3. Arrastra un elemento sobre otro para combinarlos.
4. ¡Descubre nuevas combinaciones!

## Cómo Extender
Puedes añadir tus propias recetas editando el archivo `data.js`.
El formato es:
```javascript
'input1_id+input2_id': { id: 'resultado_id', name: 'Nombre', emoji: '🌟' }
```
Asegúrate de ordenar los inputs alfabéticamente en la clave (key) para que el sistema los encuentre correctamente (o el sistema usa IDs, así que usa los IDs ordenados).
Nota: El sistema actual ordena automáticamente los IDs antes de buscar, así que en `data.js` define las claves como `id1+id2` donde `id1` es alfabéticamente menor o igual que `id2` (o simplemente sigue el patrón existente).

## Tecnologías
- HTML5
- CSS3 (Animaciones, Glassmorphism)
- Vanilla JavaScript (Sin frameworks)
