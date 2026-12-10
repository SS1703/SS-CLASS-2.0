const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
for (const file of ['app.js', 'teacher.js']) {
  const src = path.join(root, 'src', file);
  const dest = path.join(root, file);
  execFileSync('terser', [src, '--compress', '--mangle', '-o', dest], { stdio: 'inherit' });
}
fs.copyFileSync(path.join(root, 'src', 'index.html'), path.join(root, 'index.html'));
fs.copyFileSync(path.join(root, 'src', 'styles.css'), path.join(root, 'styles.css'));
console.log('Build complete.');
