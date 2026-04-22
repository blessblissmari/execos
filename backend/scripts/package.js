#!/usr/bin/env node
/**
 * Packages the compiled backend into function.zip for deployment to
 * Yandex Cloud Functions. Includes dist/, node_modules (production), and
 * a minimal package.json.
 *
 * Usage: npm run package --workspace=backend
 */
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const cwd = path.resolve(__dirname, '..');
const buildDir = path.join(cwd, '.build');
const zipPath = path.join(cwd, 'function.zip');

fs.rmSync(buildDir, { recursive: true, force: true });
fs.rmSync(zipPath, { force: true });
fs.mkdirSync(buildDir, { recursive: true });

// Copy compiled JS
execSync(`cp -r ${path.join(cwd, 'dist')} ${path.join(buildDir, 'dist')}`);

// Write minimal package.json for the function
const pkg = JSON.parse(fs.readFileSync(path.join(cwd, 'package.json'), 'utf8'));
const runtimePkg = {
  name: pkg.name,
  version: pkg.version,
  main: 'dist/handler.js',
  dependencies: pkg.dependencies ?? {},
};
fs.writeFileSync(path.join(buildDir, 'package.json'), JSON.stringify(runtimePkg, null, 2));

// Install production deps
execSync('npm install --omit=dev --no-audit --no-fund --silent', { cwd: buildDir, stdio: 'inherit' });

// Zip
execSync(`cd ${buildDir} && zip -qr ${zipPath} .`);
console.log(`Packaged: ${zipPath}`);
