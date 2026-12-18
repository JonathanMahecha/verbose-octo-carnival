---
name: comparar-figma-pagina
description: Compara un frame de Figma contra una página web implementada (estilos, layout, textos y diff de píxeles) y genera un reporte de diferencias con severidad. Usar cuando el usuario pida comparar Figma con una página, validar pixel perfect o hacer QA visual.
---

# Comparar Figma vs página

## Entradas
- `FIGMA_URL`: link al frame (debe tener `node-id`). Extrae `fileKey` (segmento tras `/design/`) y `nodeId` (`node-id=12-34` → `12:34`).
- `PAGE_URL`: página a validar.
- `SELECTOR` (opcional): contenedor de la página equivalente al frame. Por defecto `body`.
- `VIEWPORT` (opcional): por defecto el tamaño del frame.

Si falta FIGMA_URL o PAGE_URL, pídelo antes de empezar. Crea la carpeta `qa-figma/<nombre-frame>/` en el workspace para los artefactos.

## Paso 1 — Leer el diseño (MCP figma)
1. `get_metadata` sobre el nodo: obtén nombre, ancho/alto del frame y árbol de capas. Si el frame es muy grande, trabaja por secciones (hijos directos).
2. `get_design_context` sobre el nodo (o cada sección): extrae por elemento visible: texto, color de texto, fondo, familia/tamaño/peso/line-height de fuente, padding, gap, ancho/alto, border, radius, sombra. Ignora el código React/Tailwind generado; solo interesan los valores.
3. `get_variable_defs`: mapea tokens (nombre → valor) para citarlos en el reporte.
4. `get_screenshot` del nodo para tener la referencia visual.
5. Guarda lo extraído en `qa-figma/<frame>/figma-spec.json` con la forma:
   ```json
   [{ "id": "btn-primario", "texto": "Continuar", "tipo": "button",
      "estilos": { "color": "#FFFFFF", "background": "#0047BB", "fontFamily": "Inter",
                   "fontSize": 16, "fontWeight": 600, "padding": "12 24 12 24",
                   "borderRadius": 8, "width": 320, "height": 48 },
      "token": { "background": "color/primary/500" } }]
   ```

## Paso 2 — Inspeccionar la página (MCP playwright)
1. `browser_resize` al viewport del frame.
2. `browser_navigate` a PAGE_URL. Si aparece login, detente y pide al usuario que inicie sesión o dé un ambiente de pruebas; no escribas credenciales.
3. Espera a que cargue (sin spinners) y cierra banners de cookies rechazando lo no esencial.
4. `browser_snapshot` para ubicar los elementos equivalentes (por texto, rol o selector).
5. `browser_evaluate` con la función de `references/extraer-estilos.js`, pasando el selector raíz, para obtener estilos computados y cajas de cada elemento visible.
6. `browser_take_screenshot` del SELECTOR (o página completa) y guárdalo como `qa-figma/<frame>/web.png`.

## Paso 3 — Emparejar y comparar propiedades
1. Empareja cada elemento de Figma con su par web: primero por texto exacto, luego por rol/tipo y posición relativa (orden y cercanía de la caja).
2. Elementos sin pareja → "Faltante en web" o "Sobrante en web".
3. Compara propiedad por propiedad con las tolerancias del steering `criterios-comparacion.md`. Normaliza antes: `rgb()` → HEX, `px` → número, padding a 4 valores, fuentes sin fallbacks.
4. Asigna severidad según el steering.

## Paso 4 — Diff de píxeles (opcional pero recomendado)
1. Obtén el PNG de Figma:
   - Si existe la variable de entorno `FIGMA_TOKEN`, el script lo descarga por la API REST.
   - Si no, pide al usuario exportar el frame a PNG @1x y guardarlo en `qa-figma/<frame>/figma.png`.
2. Instala dependencias una vez: `npm install --prefix <ruta-del-power>/skills/comparar-figma-pagina/scripts`.
3. Ejecuta:
   ```bash
   node <ruta>/scripts/pixel-diff.mjs \
     --web qa-figma/<frame>/web.png \
     --figma qa-figma/<frame>/figma.png \        # o --figma-url "<FIGMA_URL>"
     --out qa-figma/<frame>/diff.png
   ```
4. Usa el % de diferencia y las regiones reportadas para señalar zonas; no declares defecto solo por el diff.

## Paso 5 — Reporte
Genera `qa-figma/<frame>/reporte.md` con `references/plantilla-reporte.md`. Incluye veredicto (Cumple / Cumple con observaciones / No cumple), tabla de hallazgos ordenada por severidad, y enlaces a `figma.png`, `web.png`, `diff.png`.

Regla de veredicto: cualquier hallazgo Alta → No cumple; solo Media/Baja → Cumple con observaciones; ninguno → Cumple.

## Errores comunes
- Link sin `node-id`: pide el link del frame (clic derecho → Copy link to selection).
- `get_design_context` falla por tamaño: usa `get_metadata` y consulta por secciones.
- Rate limit de Figma: reduce llamadas, reutiliza `figma-spec.json`.
- Fuentes distintas por no estar cargadas en la web: repórtalo como Alta indicando la fuente renderizada real (`document.fonts`).
