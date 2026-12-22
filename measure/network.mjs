// First contentful paint on a slow mobile network: 1.6 Mbps, 150 ms latency, CPU not slowed down. Median of five runs.
import { writeFile } from 'node:fs/promises';
import { DIRECTORIES, launch, median, serve } from './lib.mjs';

const browser = await launch();
const results = {};
for (const version of Object.keys(DIRECTORIES)) {
  const server = await serve(version);
  const runs = [];
  for (let i = 0; i < 5; i++) {
    const page = await browser.newPage();
    await page.setCacheEnabled(false);
    await page.emulateNetworkConditions({ download: (1.6 * 1024 * 1024) / 8, upload: (750 * 1024) / 8, latency: 150 });
    await page.goto(server.url);
    await page.waitForSelector('.table__body [role=row]');
    runs.push(
      await page.evaluate(
        () =>
          new Promise((resolve) => {
            new PerformanceObserver((list) => {
              const paint = list.getEntriesByName('first-contentful-paint')[0];
              if (paint) resolve(paint.startTime);
            }).observe({ type: 'paint', buffered: true });
          }),
      ),
    );
    await page.close();
  }
  results[version] = { fcp: Math.round(median(runs)), runs: runs.map(Math.round) };
  console.log(version, JSON.stringify(results[version]));
  server.close();
}
await browser.close();
await writeFile(new URL('results/network.json', import.meta.url), JSON.stringify(results, null, 2));
