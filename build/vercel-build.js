/**
 * Vercel build entry point.
 *
 * Vercel needs one fixed output directory, but this repo builds two portals into
 * FE/<portal>. Pick the portal with the PORTAL environment variable (set it in the
 * Vercel project settings) and this copies the result to dist/vercel, which
 * vercel.json points at.
 */
const {execSync} = require('child_process');
const fs = require('fs');
const path = require('path');

const PORTALS = ['company-portal', 'customer-portal'];
const portal = process.env.PORTAL || 'company-portal';

if (!PORTALS.includes(portal)) {
  console.error(`Unknown PORTAL "${portal}". Expected one of: ${PORTALS.join(', ')}`);
  process.exit(1);
}

const root = path.join(__dirname, '..');
const buildOutput = path.join(root, 'FE', portal);
const vercelOutput = path.join(root, 'dist', 'vercel');

function run(command) {
  console.log(`\n$ ${command}`);
  execSync(command, {
    cwd: root,
    stdio: 'inherit',
    env: {...process.env, NODE_OPTIONS: process.env.NODE_OPTIONS || '--max-old-space-size=4096'}
  });
}

console.log(`Building ${portal} for Vercel`);
// webpack.partial.js is skipped on purpose: the JSDefender obfuscation step it adds
// needs a licence server and buys nothing for a hosted demo build.
run(`npx ng build ${portal} --configuration production`);
run(`node ./build/post-build-${portal.replace('-portal', '')}.js`);

fs.rmSync(vercelOutput, {recursive: true, force: true});
fs.mkdirSync(path.dirname(vercelOutput), {recursive: true});
fs.cpSync(buildOutput, vercelOutput, {recursive: true});

console.log(`\nCopied ${path.relative(root, buildOutput)} -> ${path.relative(root, vercelOutput)}`);
