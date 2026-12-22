// The initial version never becomes idle, so a run is limited to 15 seconds.
// Lighthouse: desktop screen, 10 Mbps, 40 ms latency, CPU really slowed down 4 times. Median of three runs.
import { writeFile } from 'node:fs/promises';
import lighthouse, { desktopConfig } from 'lighthouse';
import { DIRECTORIES, launch, median, serve } from './lib.mjs';

const RUNS = 3;
const settings = { ...desktopConfig.settings, onlyCategories: ['performance'], throttlingMethod: 'devtools', maxWaitForLoad: 15_000 };
settings.throttling = {
  ...settings.throttling,
  requestLatencyMs: 40,
  downloadThroughputKbps: 10_000,
  uploadThroughputKbps: 10_000,
  cpuSlowdownMultiplier: 4,
};
const results = {};

for (const version of Object.keys(DIRECTORIES)) {
  const server = await serve(version);
  const runs = [];
  let failedRuns = 0;
  while (runs.length < RUNS && failedRuns < RUNS) {
    const browser = await launch({ defaultViewport: null });
    const page = await browser.newPage();
    const { lhr, report } = await lighthouse(server.url, { output: 'html' }, { ...desktopConfig, settings }, page);
    await browser.close();
    if (lhr.runtimeError) {
      failedRuns++;
      await writeFile(new URL(`results/lighthouse-${version}-failed.html`, import.meta.url), report);
      continue;
    }
    const value = (id) => lhr.audits[id].numericValue;
    runs.push({
      report,
      score: lhr.categories.performance.score * 100,
      fcp: value('first-contentful-paint'),
      lcp: value('largest-contentful-paint'),
      tbt: value('total-blocking-time'),
      speedIndex: value('speed-index'),
      mainThread: value('mainthread-work-breakdown'),
      transferKb: value('total-byte-weight') / 1024,
    });
  }
  const keys = Object.keys(runs[0]).filter((key) => key !== 'report');
  results[version] = Object.fromEntries(
    // Lighthouse returns no TBT (and score 0) when the page never becomes idle.
    keys.map((key) => [key, runs.some((run) => run[key] == null) ? null : Math.round(median(runs.map((run) => run[key])))]),
  );
  const middle = runs.toSorted((a, b) => a.lcp - b.lcp)[RUNS >> 1];
  await writeFile(new URL(`results/lighthouse-${version}.html`, import.meta.url), middle.report);
  results[version].failedRuns = failedRuns;
  results[version].runs = runs.map(({ report: _, ...run }) => run);
  console.log(version, JSON.stringify({ ...results[version], runs: undefined }));
  server.close();
}
await writeFile(new URL('results/loading.json', import.meta.url), JSON.stringify(results, null, 2));
