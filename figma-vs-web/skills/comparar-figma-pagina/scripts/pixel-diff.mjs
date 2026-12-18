#!/usr/bin/env node
// Diff de píxeles entre el render de Figma y el screenshot de la página.
// Uso:
//   node pixel-diff.mjs --web web.png --figma figma.png --out diff.png [--threshold 0.03]
//   node pixel-diff.mjs --web web.png --figma-url "<link figma con node-id>" --out diff.png   (requiere FIGMA_TOKEN)
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => (a.startsWith('--') ? [...acc, [a.slice(2), arr[i + 1]]] : acc), [])
);
if (!args.web || !(args.figma || args['figma-url'])) {
  console.error('Uso: --web <png> (--figma <png> | --figma-url <url>) [--out diff.png] [--threshold 0.03]');
  process.exit(2);
}
const out = args.out || path.join(path.dirname(args.web), 'diff.png');
const threshold = Number(args.threshold ?? 0.03);

async function descargarFigma(url, destino) {
  const token = process.env.FIGMA_TOKEN;
  if (!token) throw new Error('Falta FIGMA_TOKEN para usar --figma-url. Exporta el frame a PNG y usa --figma.');
  const u = new URL(url);
  const fileKey = u.pathname.split('/').filter(Boolean)[1];
  const nodeId = (u.searchParams.get('node-id') || '').replace('-', ':');
  if (!fileKey || !nodeId) throw new Error('El link de Figma debe incluir el archivo y node-id.');
  const api = `https://api.figma.com/v1/images/${fileKey}?ids=${encodeURIComponent(nodeId)}&format=png&scale=1`;
  const res = await fetch(api, { headers: { 'X-Figma-Token': token } });
  if (!res.ok) throw new Error(`Figma API ${res.status}: ${await res.text()}`);
  const imgUrl = (await res.json()).images?.[nodeId];
  if (!imgUrl) throw new Error('Figma no devolvió imagen para ese nodo.');
  const png = Buffer.from(await (await fetch(imgUrl)).arrayBuffer());
  fs.writeFileSync(destino, png);
  return destino;
}

// Recorta/rellena a un tamaño común (blanco) para poder comparar.
function ajustar(img, w, h) {
  const o = new PNG({ width: w, height: h });
  o.data.fill(255);
  for (let y = 0; y < Math.min(h, img.height); y++) {
    const n = Math.min(w, img.width) * 4;
    img.data.copy(o.data, y * w * 4, y * img.width * 4, y * img.width * 4 + n);
  }
  return o;
}

// Agrupa píxeles distintos en una grilla para indicar zonas afectadas.
function regiones(diff, w, h, celda = 32) {
  const zonas = [];
  for (let cy = 0; cy < h; cy += celda)
    for (let cx = 0; cx < w; cx += celda) {
      let n = 0;
      for (let y = cy; y < Math.min(cy + celda, h); y++)
        for (let x = cx; x < Math.min(cx + celda, w); x++) {
          const i = (y * w + x) * 4;
          if (diff.data[i] === 255 && diff.data[i + 1] === 0 && diff.data[i + 2] === 0) n++;
        }
      if (n / (celda * celda) > 0.15) zonas.push({ x: cx, y: cy, w: celda, h: celda, pct: +((n / (celda * celda)) * 100).toFixed(1) });
    }
  return zonas.sort((a, b) => b.pct - a.pct).slice(0, 20);
}

const figmaPath = args.figma || (await descargarFigma(args['figma-url'], path.join(path.dirname(out), 'figma.png')));
const web = PNG.sync.read(fs.readFileSync(args.web));
const fig = PNG.sync.read(fs.readFileSync(figmaPath));
const w = Math.max(web.width, fig.width);
const h = Math.max(web.height, fig.height);
const a = ajustar(fig, w, h);
const b = ajustar(web, w, h);
const diff = new PNG({ width: w, height: h });
const distintos = pixelmatch(a.data, b.data, diff.data, w, h, { threshold, diffColor: [255, 0, 0], alpha: 0.2 });
fs.writeFileSync(out, PNG.sync.write(diff));

const resultado = {
  figma: { archivo: figmaPath, width: fig.width, height: fig.height },
  web: { archivo: args.web, width: web.width, height: web.height },
  tamanoCoincide: fig.width === web.width && fig.height === web.height,
  pixelesDistintos: distintos,
  porcentaje: +((distintos / (w * h)) * 100).toFixed(2),
  diff: out,
  zonasPrincipales: regiones(diff, w, h),
};
console.log(JSON.stringify(resultado, null, 2));
