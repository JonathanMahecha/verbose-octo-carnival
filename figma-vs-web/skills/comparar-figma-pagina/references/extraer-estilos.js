// Función para pasar a browser_evaluate (Playwright MCP).
// Devuelve los elementos visibles bajo el selector raíz con estilos computados y caja.
// Cambia ROOT si el usuario indicó un selector.
() => {
  const ROOT = 'body';
  const root = document.querySelector(ROOT) || document.body;
  const rootBox = root.getBoundingClientRect();
  const toHex = (c) => {
    const m = c && c.match(/rgba?\(([^)]+)\)/);
    if (!m) return c;
    const [r, g, b, a = '1'] = m[1].split(/[ ,/]+/).filter(Boolean);
    if (parseFloat(a) === 0) return 'transparent';
    return '#' + [r, g, b].map((v) => parseInt(v, 10).toString(16).padStart(2, '0')).join('').toUpperCase();
  };
  const visible = (el, s, r) =>
    r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && parseFloat(s.opacity) > 0;
  const ownText = (el) =>
    [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim();

  const out = [];
  for (const el of root.querySelectorAll('*')) {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (!visible(el, s, r)) continue;
    const texto = ownText(el);
    const relevante =
      texto ||
      ['IMG', 'SVG', 'BUTTON', 'INPUT', 'A', 'SELECT', 'TEXTAREA'].includes(el.tagName) ||
      toHex(s.backgroundColor) !== 'transparent' ||
      s.borderStyle !== 'none' ||
      s.boxShadow !== 'none';
    if (!relevante) continue;
    out.push({
      tag: el.tagName.toLowerCase(),
      rol: el.getAttribute('role') || null,
      texto: texto || el.getAttribute('aria-label') || el.getAttribute('alt') || el.value || null,
      caja: {
        x: Math.round(r.left - rootBox.left),
        y: Math.round(r.top - rootBox.top),
        width: Math.round(r.width),
        height: Math.round(r.height),
      },
      estilos: {
        color: toHex(s.color),
        background: toHex(s.backgroundColor),
        fontFamily: s.fontFamily.split(',')[0].replace(/["']/g, '').trim(),
        fontSize: parseFloat(s.fontSize),
        fontWeight: Number(s.fontWeight),
        lineHeight: s.lineHeight,
        letterSpacing: s.letterSpacing,
        padding: [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].map(parseFloat).join(' '),
        gap: s.gap,
        borderRadius: s.borderRadius,
        border: s.borderStyle !== 'none' ? `${s.borderWidth} ${s.borderStyle} ${toHex(s.borderColor)}` : null,
        boxShadow: s.boxShadow !== 'none' ? s.boxShadow : null,
      },
    });
  }
  return {
    viewport: { width: innerWidth, height: innerHeight },
    fuentesCargadas: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight}`),
    elementos: out,
  };
}
