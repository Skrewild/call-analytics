import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createGzip } from 'node:zlib';
import puppeteer from 'puppeteer-core';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const root = fileURLToPath(new URL('..', import.meta.url));

export const DIRECTORIES = {
  initial: 'initial',
  virtual: 'initial/.tmp/virtual',
  memo: 'optimized/.tmp/memo',
  optimized: 'optimized',
};

export async function serve(version, build = 'dist', port = 0) {
  const directory = join(root, DIRECTORIES[version], build);
  const server = createServer((request, response) => {
    let file = join(directory, new URL(request.url, 'http://localhost').pathname);
    if (!existsSync(file) || statSync(file).isDirectory()) file = join(directory, 'index.html');
    response.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Content-Encoding': 'gzip' });
    createReadStream(file).pipe(createGzip()).pipe(response);
  });
  await new Promise((resolve) => server.listen(port, resolve));
  return { url: `http://localhost:${server.address().port}/`, close: () => server.close() };
}

export const launch = (options = {}) =>
  puppeteer.launch({
    executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true,
    defaultViewport: { width: 1440, height: 900 },
    ...options,
  });

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

// The user scenario. Each action is repeated and is one real mouse or keyboard event.
export async function scenario(page, onAction) {
  const search = await page.$('input[type=search]');
  await search.focus();
  await onAction('searchFirstKey', () => page.keyboard.press('7'));
  for (const key of '0712') await onAction('searchNextKeys', () => page.keyboard.press(key));
  for (let i = 0; i < 5; i++) await page.keyboard.press('Backspace');
  await onAction(null);

  const table = await (await page.$('.table__body')).boundingBox();
  const clickRow = (n) => () => page.mouse.click(table.x + 100, table.y + 17 + 34 * n);
  await clickRow(0)();
  await onAction(null);
  for (let n = 1; n <= 5; n++) await onAction('select', clickRow(n));
  const flag = await page.$('.table__body input[type=checkbox]');
  const flagBox = await flag.boundingBox();
  for (let n = 0; n < 5; n++) {
    await onAction('flag', () => page.mouse.click(flagBox.x + 6, flagBox.y + 6 + 34 * n));
  }

  await (await page.$('input[type=range]')).focus();
  for (let i = 0; i < 5; i++) await onAction('threshold', () => page.keyboard.press('ArrowRight'));

  const [idHeader, , , , , centroid] = await page.$$('.row--head [role=columnheader]');
  for (const header of [centroid, idHeader, centroid, idHeader, centroid]) await onAction('sort', () => header.click());
}
