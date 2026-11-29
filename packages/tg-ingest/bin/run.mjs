#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(here, '../../..');
const tsx = path.join(backendRoot, 'node_modules', 'tsx', 'dist', 'cli.mjs');
const entry = path.join(here, '..', 'src', 'cli.ts');

const r = spawnSync(process.execPath, [tsx, entry], {
    stdio: 'inherit',
    env: process.env,
    cwd: backendRoot,
});
process.exit(r.status ?? 1);
