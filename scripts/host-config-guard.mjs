#!/usr/bin/env node
/**
 * Runs before `next build`.
 *
 * Hostinger's Node.js "Next.js" preset renames our next.config.ts to
 * `<hash>.next.config.ts` and writes a wrapper next.config.ts that forces
 * `output: "standalone"`. This site must be a static export (out/), so when
 * that wrapper is detected the original config is restored. Elsewhere this
 * script does nothing. postbuild.mjs then provides the standalone launcher the
 * host expects (.next/standalone/server.js), which serves out/.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const CONFIG = path.join(ROOT, 'next.config.ts');

const src = fs.existsSync(CONFIG) ? fs.readFileSync(CONFIG, 'utf8') : '';
const wrapped = src.match(/from\s+["']\.\/([0-9a-f]+\.next\.config)(?:\.ts)?["']/);
if (wrapped && /output:\s*["']standalone["']/.test(src)) {
  const original = path.join(ROOT, `${wrapped[1]}.ts`);
  if (!fs.existsSync(original)) {
    console.error(`host-config-guard: wrapper found but ${wrapped[1]}.ts is missing`);
    process.exit(1);
  }
  fs.copyFileSync(original, CONFIG);
  console.log(`host-config-guard: host wrapper forced output "standalone"; restored the original config from ${wrapped[1]}.ts (static export)`);
}
