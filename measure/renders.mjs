// Counts rendered components and React render time per action in the profiling build.
import { writeFile } from 'node:fs/promises';
import { DIRECTORIES, launch, median, scenario, serve, wait } from './lib.mjs';

// Uses the same hook as React DevTools: React calls onCommitFiberRoot after every commit.
function installHook() {
  const COMPONENT_TAGS = new Set([0, 1, 11, 14, 15]);
  const PERFORMED_WORK = 1;
  window.commits = [];
  const count = (fiber, previous, names) => {
    if (COMPONENT_TAGS.has(fiber.tag) && fiber.flags & PERFORMED_WORK) {
      const type = fiber.type?.type ?? fiber.type?.render ?? fiber.type;
      names[type?.name || 'Anonymous'] = (names[type?.name || 'Anonymous'] ?? 0) + 1;
    }
    if (previous && fiber.child === previous.child) return;
    for (let child = fiber.child; child; child = child.sibling) count(child, child.alternate, names);
  };
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    renderers: new Map(),
    supportsFiber: true,
    inject: () => 1,
    onCommitFiberUnmount() {},
    onPostCommitFiberRoot() {},
    onCommitFiberRoot(id, root) {
      const names = {};
      count(root.current, root.current.alternate, names);
      window.commits.push({ duration: root.current.actualDuration, names });
    },
  };
}

const browser = await launch();
const results = {};
for (const version of process.argv[2] ? [process.argv[2]] : Object.keys(DIRECTORIES)) {
  const server = await serve(version, 'dist-profiling');
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(installHook);
  await page.goto(server.url);
  await page.waitForSelector('.table__body [role=row]');
  await wait(300);

  const read = () =>
    page.evaluate(() => {
      const commits = window.commits;
      window.commits = [];
      const names = {};
      for (const commit of commits) for (const [name, n] of Object.entries(commit.names)) names[name] = (names[name] ?? 0) + n;
      return { commits: commits.length, duration: commits.reduce((sum, { duration }) => sum + duration, 0), names };
    });
  const mount = await read();
  await wait(5050);
  const idle = await read();
  // The session timer is stopped here, so that its commits do not get into the results of the actions.
  await page.evaluate(() => { for (let id = 1; id < 1000; id++) clearInterval(id); });
  const actions = {};
  await scenario(page, async (name, action) => {
    await wait(name ? 60 : 400);
    await read();
    if (!name) return;
    await action();
    await wait(60);
    (actions[name] ??= []).push(await read());
  });
  const total = ({ names }) => Object.values(names).reduce((a, b) => a + b, 0);
  results[version] = {
    mount: { components: total(mount), ms: mount.duration, names: mount.names },
    idle5s: { components: total(idle), ms: idle.duration, names: idle.names },
    ...Object.fromEntries(Object.entries(actions).map(([name, items]) => [
      name,
      { components: median(items.map(total)), ms: median(items.map((item) => item.duration)), names: items[0].names },
    ])),
  };
  console.log(version);
  for (const [name, { components, ms }] of Object.entries(results[version])) console.log(' ', name, components, ms.toFixed(1), 'ms');
  await page.close();
  server.close();
}
await browser.close();
await writeFile(new URL('results/renders.json', import.meta.url), JSON.stringify(results, null, 2));
