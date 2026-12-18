# Figma vs Web

Compara un frame de Figma contra una página implementada y reporta las diferencias.

## Herramientas
- **figma** (MCP remoto, OAuth): `get_metadata`, `get_design_context`, `get_variable_defs`, `get_screenshot`. Requiere un link a un frame/capa (`...?node-id=X-Y`); el servidor remoto no ve la selección del canvas.
- **playwright** (MCP local): `browser_navigate`, `browser_resize`, `browser_take_screenshot`, `browser_snapshot`, `browser_evaluate`.
- **scripts/pixel-diff.mjs**: diff de píxeles entre la imagen de Figma y el screenshot de la página.

## Qué pedirle al usuario si falta
1. Link de Figma del frame (con `node-id`).
2. URL de la página (y si requiere login, que inicie sesión él o dé un ambiente de pruebas).
3. Selector CSS del contenedor equivalente al frame (opcional; si no, página completa).
4. Viewport (por defecto: el ancho/alto del frame de Figma).

Para el flujo completo, usa el skill **comparar-figma-pagina**. Las tolerancias están en el steering `criterios-comparacion.md`.
