// Writes dist/sw.js after the build, listing every file the game needs offline.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => `${entry.parentPath}/${entry.name}`.replaceAll('\\', '/').replace(/^dist\//, ''))
  // Every browser that can run the game reads woff2, so the older font format is not stored.
  .filter((file) => file !== 'sw.js' && !file.endsWith('.woff'))
  .sort();
for (const needed of ['index.html', 'manifest.webmanifest', 'icons/icon-192.png']) {
  if (!files.includes(needed)) throw new Error(`The build is missing ${needed}`);
}

// The testing panel shows everything the story hides, so a build that contains it must never be published.
for (const file of files.filter((name) => /\.(js|css|html)$/.test(name))) {
  if (/Testing panel|test-panel/.test(readFileSync(`dist/${file}`, 'utf8'))) throw new Error(`The testing panel is in ${file}`);
}

const source = readFileSync('scripts/sw.js', 'utf8');
const hash = createHash('sha256').update(source);
for (const file of files) hash.update(file).update(readFileSync(`dist/${file}`));
writeFileSync('dist/sw.js', source.replace('__VERSION__', hash.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(files, null, 2)));
console.log(`sw.js stores ${files.length} files`);
