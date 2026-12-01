import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';

const paths = (await readdir('dist', { recursive: true })).sort().filter(path => /\.(css|js|html|svg|webmanifest)$/.test(path));
const hash = createHash('sha256');
for (const path of paths) hash.update(path).update(await readFile('dist/' + path));
const worker = await readFile('dist/sw.js', 'utf8');
await writeFile('dist/sw.js', worker.replace('__SHIFT_RELEASE__', hash.digest('hex').slice(0,16)));
