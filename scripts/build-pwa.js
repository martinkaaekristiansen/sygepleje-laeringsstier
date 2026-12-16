import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { matchesGlob } from 'node:path';
import { activityRuntime } from '../public/activity-runtime.js';
import { cardDetails, coverURL } from '../public/activity-cards.js';
import { builtins } from '../public/model.js';
import { closure, inspectJS } from './ci/module-graph.js';

const digest = (data) => createHash('sha256').update(data).digest('hex');
const manifestFile = 'manifest.webmanifest';
const iconFiles = ['app-icon.svg', 'app-icon-180.png', 'app-icon-192.png', 'app-icon-512.png'];
export const stablePwaFiles = new Set([manifestFile, ...iconFiles]);

export async function buildPwa({ graph, files, assets }) {
  const available = new Set(files);
  const local = (file) => 'public/' + file.replace(/^\.\//, '');
  const asset = (file) => (stablePwaFiles.has(file) ? file : assets + '/' + file);
  const relative = (file) => file.slice('public/'.length);
  const entryFiles = closure(graph, ['public/index.html'], ({ kind }) => kind !== 'dynamic-import');
  const covers = {};
  for (const path of builtins) {
    const name = cardDetails(path).cover;
    const small = new URL(coverURL(name, true)).pathname.split('/').pop();
    const large = new URL(coverURL(name)).pathname.split('/').pop();
    entryFiles.add(local(small));
    if (small !== large) {
      if (!available.has(large)) throw Error('Missing cover: ' + large);
      covers[asset(large)] = asset(small);
    }
  }
  for (const file of ['cover-default.svg', ...iconFiles, manifestFile]) entryFiles.add(local(file));
  const shell = [...entryFiles]
    .map(relative)
    .sort()
    .map((file) => (file === 'index.html' ? file : asset(file)));
  const entries = {};
  const activities = {};
  async function add(file) {
    if (entries[file]) return;
    const source = file.startsWith(assets + '/') ? file.slice(assets.length + 1) : file;
    if (!available.has(source)) throw Error('Missing offline dependency: ' + file);
    const data = await readFile('dist/' + file);
    entries[file] = { bytes: data.length, sha256: digest(data) };
  }
  for (const file of shell) await add(file);

  for (const path of builtins) {
    const runtime = activityRuntime[path.id];
    const roots = [];
    if (runtime) {
      const imports = inspectJS('(' + runtime.load.toString() + ')', 'loader.js').references;
      if (imports.length !== 1 || imports[0].kind !== 'dynamic-import')
        throw Error('Register one literal loader per activity: ' + path.id);
      roots.push(imports[0].value, ...(runtime.styles || []));
      const artwork =
        typeof runtime.artwork === 'function' ? await runtime.artwork() : runtime.artwork;
      for (const pattern of artwork || []) {
        const matches = files.filter((file) => matchesGlob(file, pattern));
        if (!matches.length) throw Error('Missing offline artwork: ' + pattern);
        roots.push(...matches);
      }
    }
    const dependencies = [...closure(graph, roots.map(local))]
      .filter((file) => !entryFiles.has(file))
      .map(relative)
      .sort()
      .map(asset);
    for (const file of dependencies) await add(file);
    activities[path.id] = {
      title: path.title,
      files: dependencies,
      bytes: dependencies.reduce((sum, file) => sum + entries[file].bytes, 0),
      internet: path.steps.some((step) => step.media || /^https?:\/\//i.test(step.image || '')),
    };
  }
  for (const id of Object.keys(activityRuntime))
    if (!Object.hasOwn(activities, id))
      throw Error('Unknown activity ID in offline catalog: ' + id);

  const manifest = JSON.parse(await readFile('dist/' + manifestFile, 'utf8'));
  for (const icon of manifest.icons) {
    const file = icon.src.replace(/^\.\//, '');
    if (!iconFiles.includes(file)) throw Error('Unknown manifest icon: ' + icon.src);
    const png = await readFile('dist/' + file);
    if (icon.sizes !== png.readUInt32BE(16) + 'x' + png.readUInt32BE(20))
      throw Error('Incorrect icon size: ' + file);
  }
  const catalog = { assets, shell, covers, entries, activities };
  const worker = await readFile(new URL('./pwa-worker.js', import.meta.url), 'utf8');
  const version = digest(JSON.stringify(catalog) + worker).slice(0, 20);
  const config = { version, ...catalog };
  await writeFile('dist/offline-catalog.json', JSON.stringify(config) + '\n');
  await writeFile('dist/sw.js', 'const RELEASE = ' + JSON.stringify(config) + ';\n' + worker);
  return {
    version,
    shellFiles: shell.length,
    shellBytes: shell.reduce((sum, file) => sum + entries[file].bytes, 0),
    activities: Object.fromEntries(
      Object.entries(activities).map(([id, value]) => [
        id,
        {
          title: value.title,
          files: value.files.length,
          bytes: value.bytes,
          internet: value.internet,
        },
      ]),
    ),
  };
}
