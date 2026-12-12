import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const manifest = JSON.parse(await readFile(path.join(root, 'manifest.json'), 'utf8'));
const forbidden = [
  /^\.git\//,
  /^\.github\//,
  /^docs\//,
  /^scripts\//,
  /^build\//,
  /^releases\//,
  /^test\//,
  /^release-docs\//,
  /^store\//,
  /^icons\/remix\//,
  /\.svg$/i,
  /\.md$/i,
  /(^|\/)\.DS_Store$/,
];
const mustInclude = [
  'manifest.json',
  'content.js',
  'content.css',
  'icons/icon16.png',
  'icons/icon32.png',
  'icons/icon48.png',
  'icons/icon128.png',
  'LICENSE',
];

for (const target of ['chrome', 'edge']) {
  const filename = `chatgpt-bulk-delete-${target}-v${manifest.version}.zip`;
  const zipPath = path.join(root, 'releases', filename);
  const entries = execFileSync('unzip', ['-Z1', zipPath], { encoding: 'utf8' })
    .split('\n')
    .filter(Boolean)
    .map((file) => file.replace(/^\.\//, ''))
    .filter((file) => !file.endsWith('/'));

  for (const req of mustInclude) {
    if (!entries.includes(req)) throw new Error(`${filename} 缺少 ${req}`);
  }
  const leaked = entries.find((file) => forbidden.some((pattern) => pattern.test(file)));
  if (leaked) throw new Error(`${filename} 包含不应发布的文件：${leaked}`);
  if (entries.length !== mustInclude.length) {
    throw new Error(`${filename} 包含未预期的文件：${entries.filter((e) => !mustInclude.includes(e)).join(', ')}`);
  }

  const packed = JSON.parse(execFileSync('unzip', ['-p', zipPath, 'manifest.json'], { encoding: 'utf8' }));
  if (packed.version !== manifest.version || packed.manifest_version !== 3) {
    throw new Error(`${filename} manifest 无效`);
  }
  console.log(`产物通过：${filename}`);
}
