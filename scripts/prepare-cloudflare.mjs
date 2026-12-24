import { copyFileSync, mkdirSync, readdirSync, cpSync } from 'node:fs';
copyFileSync('dist-app/index.app.html', 'dist-app/index.html');
mkdirSync('dist-app/website', { recursive: true });
for (const entry of readdirSync('.', { withFileTypes: true })) {
  if (entry.isFile() && /\.(html|css|js|png|jpg|jpeg|svg|webp|ico)$/i.test(entry.name) && entry.name !== 'index.app.html') {
    copyFileSync(entry.name, 'dist-app/website/' + entry.name);
  }
  if (entry.isDirectory() && ['services', 'images', 'assets', 'resources'].includes(entry.name)) {
    cpSync(entry.name, 'dist-app/website/' + entry.name, { recursive: true });
  }
}
