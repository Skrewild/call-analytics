// Builds every measured version twice: a normal production build and a build with React profiling enabled.
import { exec } from 'node:child_process';
import { cp, rm } from 'node:fs/promises';
import { promisify } from 'node:util';

const run = promisify(exec);
const root = new URL('..', import.meta.url);
const path = (relative) => new URL(relative, root);
const variants = [
  { name: 'virtual', base: 'initial' },
  { name: 'memo', base: 'optimized' },
];

for (const { name, base } of variants) {
  const target = `${base}/.tmp/${name}`;
  await rm(path(target), { recursive: true, force: true });
  for (const item of ['src', 'index.html', 'vite.config.ts', 'package.json']) {
    await cp(path(`${base}/${item}`), path(`${target}/${item}`), { recursive: true });
  }
  await cp(path(`measure/variants/CallTable.${name}.tsx`), path(`${target}/src/components/CallTable.tsx`));
}

const apps = ['initial', 'optimized', ...variants.map(({ name, base }) => `${base}/.tmp/${name}`)];
await Promise.all(
  apps.flatMap((app) => [
    run('npx vite build', { cwd: path(app) }),
    run('npx vite build --mode profiling --outDir dist-profiling --minify false', { cwd: path(app) }),
  ]),
);
console.log('built', apps.join(', '));
