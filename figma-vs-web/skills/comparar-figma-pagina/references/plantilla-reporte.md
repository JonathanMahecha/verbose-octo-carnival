# Reporte QA visual — {{nombre del frame}}

| Campo | Valor |
|---|---|
| Fecha | {{AAAA-MM-DD}} |
| Figma | {{FIGMA_URL}} |
| Página | {{PAGE_URL}} |
| Viewport | {{ancho}} × {{alto}} |
| Selector | {{SELECTOR}} |
| Diff de píxeles | {{x.xx}} % ({{n}} px) |
| **Veredicto** | **{{Cumple / Cumple con observaciones / No cumple}}** |

## Resumen
- Hallazgos: {{total}} (Alta: {{a}}, Media: {{m}}, Baja: {{b}})
- Elementos comparados: {{n}} — faltantes en web: {{f}}, sobrantes: {{s}}

## Hallazgos
| # | Severidad | Elemento | Propiedad | Esperado (Figma) | Actual (Web) | Token | Nota |
|---|---|---|---|---|---|---|---|
| 1 | Alta | Botón "Continuar" | background | #0047BB | #0052CC | color/primary/500 | |

## Evidencias
- Figma: `figma.png`
- Web: `web.png`
- Diff: `diff.png` (rojo = píxeles distintos)

## Observaciones
- Contenido dinámico excluido: {{lista}}
- Limitaciones: {{p. ej. fuentes no cargadas, login, datos de prueba}}
