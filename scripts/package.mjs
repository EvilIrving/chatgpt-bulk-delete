import { cp, mkdir, readFile, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const root = process.cwd();
const manifest = JSON.parse(await readFile(path.join(root, 'manifest.json'), 'utf8'));
const runtimeFiles = [
  'content.js',
  'content.css',
  'icons/icon16.png',
  'icons/icon32.png',
  'icons/icon48.png',
  'icons/icon128.png',
  'LICENSE',
];

const buildRoot = path.join(root, 'build', 'package');
const releaseRoot = path.join(root, 'releases');
await rm(buildRoot, { recursive: true, force: true });
await mkdir(buildRoot, { recursive: true });
await mkdir(releaseRoot, { recursive: true });

for (const target of ['chrome', 'edge']) {
  const stage = path.join(buildRoot, target);
  await mkdir(path.join(stage, 'icons'), { recursive: true });
  for (const file of runtimeFiles) {
    await cp(path.join(root, file), path.join(stage, file));
  }
  await cp(path.join(root, 'manifest.json'), path.join(stage, 'manifest.json'));
  const zipPath = path.join(releaseRoot, `chatgpt-bulk-delete-${target}-v${manifest.version}.zip`);
  await rm(zipPath, { force: true });
  execFileSync('zip', ['-X', '-q', '-r', zipPath, '.'], { cwd: stage });
  console.log(`已生成 releases/${path.basename(zipPath)}`);
}
