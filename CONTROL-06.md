# CONTROL 06 — Portada de Fundamentos alineada con NETWORKING Lab

## Objetivo
Reproducir en la portada de NETWORKING — Fundamentos el lenguaje visual de la portada de NETWORKING Lab, conservando la alineación a la izquierda solicitada.

## Cambios aplicados
- Se toma como referencia directa la composición de `.sx-hero` de `Networking-Lab/docs/stylesheets/nl.css`.
- Se conserva el panel exterior oscuro/translúcido y el fondo animado de partículas que ya implementa `portada-lab-flow.js`.
- Se eliminan las bandas diagonales y los pseudo-elementos de portada editorial morada heredados de `extra.css`.
- Se igualan escala y tratamiento del logotipo, título, subtítulo, descripción, botones y metadatos con NETWORKING Lab.
- Todos los elementos de texto y los botones quedan alineados a la izquierda. Los botones permanecen en fila y no se expanden a ancho completo.
- Se iguala el tratamiento de los indicadores numéricos al panel de NETWORKING Lab.
- No se modifica `docs/index.md`, los temas, la navegación ni el contenido editorial.
- No se modifica el repositorio NETWORKING Lab.

## Archivos modificados
- `docs/stylesheets/portada-lab.css`
- `CONTROL-06.md`

## Punto de partida
Este paquete parte del archivo completo `NETWORKING-Fundamentos-CONTROL-05-ALINEACION-RESTAURADA.zip` y conserva el resto del proyecto sin cambios.
