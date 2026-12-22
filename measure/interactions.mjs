// Interaction delay, main thread load, memory and scrolling in the production build.
import { writeFile } from 'node:fs/promises';
import { DIRECTORIES, launch, median, scenario, serve, wait } from './lib.mjs';

const RUNS = 3;
const results = {};

async function measure(browser, url) {
  const page = await browser.newPage();
  const client = await page.createCDPSession();
  await client.send('Performance.enable');
  const metrics = async () =>
    Object.fromEntries((await client.send('Performance.getMetrics')).metrics.map(({ name, value }) => [name, value]));

  await page.evaluateOnNewDocument(() => {
    window.events = [];
    new PerformanceObserver((list) => window.events.push(...list.getEntries().map((entry) => entry.duration)))
      .observe({ type: 'event', durationThreshold: 16, buffered: true });
  });
  await page.goto(url);
  await page.waitForSelector('.table__body [role=row]');
  await wait(1500);

  await client.send('HeapProfiler.collectGarbage');
  const loaded = await metrics();
  const domNodes = await page.evaluate(() => document.querySelectorAll('*').length);
  await wait(5000);
  const idle = ((await metrics()).TaskDuration - loaded.TaskDuration) / 5;

  // Waits until the page is painted, then reads the longest event of the action (Event Timing API).
  const settle = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 60))));
  const delays = {};
  await scenario(page, async (name, action) => {
    await settle();
    if (!name) return wait(500);
    await page.evaluate(() => { window.events = []; });
    await action();
    await settle();
    const delay = await page.evaluate(() => Math.max(16, ...window.events));
    (delays[name] ??= []).push(delay);
  });

  const box = await (await page.$('.table__body')).boundingBox();
  await page.mouse.move(box.x + 200, box.y + 200);
  await page.evaluate(() => {
    window.frames = [];
    let last = performance.now();
    const next = (now) => { window.frames.push(now - last); last = now; window.frameId = requestAnimationFrame(next); };
    window.frameId = requestAnimationFrame(next);
  });
  const beforeScroll = await metrics();
  for (let i = 0; i < 40; i++) { await page.mouse.wheel({ deltaY: 400 }); await wait(30); }
  const scrollTask = (await metrics()).TaskDuration - beforeScroll.TaskDuration;
  const frames = await page.evaluate(() => { cancelAnimationFrame(window.frameId); return window.frames.slice(1); });
  await page.close();

  return {
    ...Object.fromEntries(Object.entries(delays).map(([name, values]) => [name, median(values)])),
    idleMsPerSecond: idle * 1000,
    domNodes,
    heapMb: loaded.JSHeapUsedSize / 1024 / 1024,
    scrollTaskMs: scrollTask * 1000,
    scrollLongestFrame: Math.max(...frames),
  };
}

const browser = await launch();
for (const version of Object.keys(DIRECTORIES)) {
  const server = await serve(version);
  const runs = [];
  for (let i = 0; i < RUNS; i++) runs.push(await measure(browser, server.url));
  results[version] = Object.fromEntries(Object.keys(runs[0]).map((key) => [key, Number(median(runs.map((run) => run[key])).toFixed(1))]));
  results[version].runs = runs;
  console.log(version, JSON.stringify({ ...results[version], runs: undefined }));
  server.close();
}
await browser.close();
await writeFile(new URL('results/interactions.json', import.meta.url), JSON.stringify(results, null, 2));
