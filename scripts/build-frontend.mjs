import { cpSync, mkdirSync, readdirSync, rmSync, statSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = join(root, 'edtech-platform', 'frontend');
const destination = join(root, 'dist');
const allowedDirectories = ['components', 'scripts', 'styles', 'pages'];
if (!existsSync(join(source, 'public', 'index.html'))) throw new Error('Frontend entry point missing');
rmSync(destination, { recursive: true, force: true });
mkdirSync(destination, { recursive: true });

function safeCopy(from, to) {
  cpSync(from, to, { recursive: true, filter: (file) => {
    const name = file.split(/[\\/]/).pop();
    return !name.startsWith('.') && !/\.(?:pem|key|env|zip|lock)$/i.test(name) && !/service.?account/i.test(name);
  }});
}

for (const entry of readdirSync(resolve(source, 'public'))) {
  safeCopy(join(source, 'public', entry), join(destination, entry));
}
for (const dir of allowedDirectories) {
  const path = join(source, dir);
  if (statSync(path).isDirectory()) safeCopy(path, join(destination, dir));
}
console.log('SkillTrix public frontend built to dist. Admin panel, backend and environment files are not published.');
