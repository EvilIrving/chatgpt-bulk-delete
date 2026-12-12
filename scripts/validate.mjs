import { access, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const manifest = JSON.parse(await readFile(path.join(root, 'manifest.json'), 'utf8'));
const packageMeta = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));

if (manifest.manifest_version !== 3) throw new Error('仅支持 Manifest V3');
if (!/^\d+\.\d+\.\d+$/.test(manifest.version)) throw new Error('manifest 版本必须为 x.y.z');
if (manifest.version !== packageMeta.version) throw new Error('manifest 与 package 版本不一致');
if ((manifest.permissions || []).length > 0) throw new Error('不应声明额外 permissions');
if ((manifest.host_permissions || []).length > 0) throw new Error('不应声明额外 host_permissions');

const required = new Set([
  'LICENSE',
  ...Object.values(manifest.icons || {}),
  ...Object.values(manifest.action?.default_icon || {}),
  ...(manifest.content_scripts || []).flatMap((entry) => [...(entry.js || []), ...(entry.css || [])]),
  'docs/index.html',
  'docs/install.html',
  'docs/privacy.html',
  'docs/support.html',
  'docs/site.css',
  'release-docs/store-listing.md',
  'release-docs/release-checklist.md',
]);

for (const file of required) {
  await access(path.join(root, file));
}

console.log(`校验通过：MV3 v${manifest.version}`);
