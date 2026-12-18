# Criterios de comparación Figma vs Web

Aplican siempre que este power esté activo.

## Tolerancias por defecto (ajustables si el usuario lo pide)
| Propiedad | Tolerancia | Severidad si se excede |
|---|---|---|
| Color (texto, fondo, borde) | ΔE ≤ 2 o igual en HEX | Alta si es color de marca/CTA, si no Media |
| Tipografía: familia | Exacta | Alta |
| Tipografía: tamaño | ±1 px | Media |
| Tipografía: peso | Exacto | Media |
| Line-height / letter-spacing | ±1 px / ±0.2 px | Baja |
| Espaciados (padding, margin, gap) | ±2 px | Media (Alta si > 8 px) |
| Tamaño de elementos (ancho/alto) | ±2 px o ±1 % | Media |
| Border-radius | ±1 px | Baja |
| Sombras | Presencia y color aproximado | Baja |
| Textos / copy | Exacto (ignorar espacios dobles) | Alta (ortografía, montos, legales) |
| Elementos faltantes o sobrantes | — | Alta |
| Diff de píxeles | ≤ 1 % de píxeles distintos = OK | Informativo, no decide solo |

## Reglas
- Nunca reportar como defecto algo causado por datos dinámicos (nombres, fechas, montos reales) sin marcarlo como "contenido dinámico".
- Antialiasing y renderizado de fuentes generan ruido en el diff de píxeles: el veredicto se basa en la comparación de propiedades, el diff solo localiza zonas.
- Si una variable/token de Figma tiene nombre (p. ej. `color/primary/500`), reportarlo junto al valor esperado.
- Comparar en el mismo viewport que el frame de Figma. Si el frame es mobile, usar ese ancho.
- No iniciar sesión con credenciales reales del usuario; si la página exige login, pedir que lo haga él en el navegador o usar un ambiente de pruebas.
- Reportes en español, con la plantilla `references/plantilla-reporte.md`.
