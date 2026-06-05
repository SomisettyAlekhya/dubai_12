import { cp, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const files = ['index.html', 'styles.css', 'app.js', '_redirects'];

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });

for (const file of files) {
  if (existsSync(file)) {
    await cp(file, `dist/${file}`);
  }
}

if (existsSync('assets')) {
  await cp('assets', 'dist/assets', { recursive: true });
}

console.log('Static site copied to dist/');