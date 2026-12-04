import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const webDir = path.join(rootDir, 'web');
const wwwDir = path.join(rootDir, 'www');

const INCLUDE_FILES = ['index.html', 'manifest.json', 'sw.js', 'privacy.html'];
const INCLUDE_DIRS = ['css', 'js', 'assets'];

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      if (entry.startsWith('.')) continue;
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

fs.rmSync(wwwDir, { recursive: true, force: true });
fs.mkdirSync(wwwDir, { recursive: true });

for (const file of INCLUDE_FILES) {
  const src = path.join(webDir, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(wwwDir, file));
  }
}

for (const dir of INCLUDE_DIRS) {
  const src = path.join(webDir, dir);
  if (fs.existsSync(src)) {
    copyRecursive(src, path.join(wwwDir, dir));
  }
}

console.log(`Synced production web bundle to ${wwwDir}`);
