/**
 * GlassKit-Web only: legt die Produktseite (site/) und die gebaute Demo (dist/)
 * so zusammen, wie sie live stehen, nach _site/ oder in den genannten Ordner:
 *
 *   npm run build && node scripts/assemble-site.mjs [ordner]
 *
 * Mit --serve [port] liefert es den Ordner danach auch aus, für die Tests und
 * zum Ansehen. GlassKits Stylesheet kommt aus dem installierten Paket: Die
 * Produktseite lädt nichts von fremden Servern.
 *
 * In abgeleiteten Projekten zusammen mit site/ löschen (SKILL.md §5, Schritt 1).
 */
import { createServer } from 'node:http';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const serve = args.indexOf('--serve');
const port = serve >= 0 ? Number(args[serve + 1] ?? 4322) : 0;
const out = join(root, args.find((arg, i) => !arg.startsWith('--') && i !== serve + 1) ?? '_site');

if (!existsSync(join(root, 'dist/index.html'))) {
  console.error('✗ dist/ fehlt. Erst bauen: npm run build');
  process.exit(1);
}
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'demo'), { recursive: true });
cpSync(join(root, 'site'), out, { recursive: true });
cpSync(join(root, 'dist'), join(out, 'demo'), { recursive: true });
cpSync(join(root, 'node_modules/@jungherz-de/glasskit/glasskit.min.css'), join(out, 'site/glasskit.min.css'));
console.log(`✓ Zusammengelegt: ${out}`);

if (port) {
  const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };
  createServer((request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
    let file = join(out, path);
    if (existsSync(file) && statSync(file).isDirectory()) {
      if (!path.endsWith('/')) { response.writeHead(301, { location: `${path}/` }).end(); return; }
      file = join(file, 'index.html');
    }
    /* Unbekanntes unter /demo/ bekommt die 404-Seite der Demo, wie bei astro preview. */
    const found = existsSync(file);
    if (!found) file = join(out, path.startsWith('/demo/') ? 'demo/404.html' : '404.html');
    response.writeHead(found ? 200 : 404, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    response.end(existsSync(file) ? readFileSync(file) : 'Not found');
  }).listen(port, () => console.log(`  http://localhost:${port}/`));
}
