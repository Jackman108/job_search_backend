#!/usr/bin/env node
/**
 * Retention-lite: delete aged HH job artifacts under HH_JOBS_DIR / .hh-jobs.
 * No cron — run manually or from Task Scheduler.
 *
 * Env: HH_JOBS_DIR, HH_JOB_TTL_DAYS (default 14), PURGE_DRY_RUN=1
 */
import fs from 'fs';
import path from 'path';

const dir = process.env.HH_JOBS_DIR
    ? path.resolve(process.env.HH_JOBS_DIR)
    : path.resolve(process.cwd(), '.hh-jobs');
const ttlDays = Number(process.env.HH_JOB_TTL_DAYS);
const ttlMs = (Number.isFinite(ttlDays) && ttlDays > 0 ? ttlDays : 14) * 24 * 60 * 60 * 1000;
const dryRun = /^(1|true|yes)$/i.test(String(process.env.PURGE_DRY_RUN || '').trim());
const cutoff = Date.now() - ttlMs;

if (!fs.existsSync(dir)) {
    console.log(`purge-hh-jobs: no dir ${dir}`);
    process.exit(0);
}

/** @param {string} id */
function siblingPaths(id) {
    return [
        path.join(dir, `${id}.json`),
        path.join(dir, `${id}.captcha-answer`),
        path.join(dir, `${id}-captcha.png`),
    ];
}

let removed = 0;
let skipped = 0;
for (const name of fs.readdirSync(dir)) {
    if (!name.endsWith('.json')) continue;
    const full = path.join(dir, name);
    let mtimeMs = 0;
    try {
        mtimeMs = fs.statSync(full).mtimeMs;
    } catch {
        continue;
    }
    if (mtimeMs > cutoff) {
        skipped += 1;
        continue;
    }
    const id = name.slice(0, -'.json'.length);
    for (const p of siblingPaths(id)) {
        if (!fs.existsSync(p)) continue;
        if (dryRun) {
            console.log(`[dry-run] would remove ${path.basename(p)}`);
        } else {
            try {
                fs.unlinkSync(p);
                console.log(`removed ${path.basename(p)}`);
            } catch (err) {
                console.warn(`fail ${path.basename(p)}`, err instanceof Error ? err.message : err);
                continue;
            }
        }
        removed += 1;
    }
}

console.log(
    `purge-hh-jobs: ${dryRun ? 'dry-run ' : ''}done removed=${removed} kept_json=${skipped} ttlDays=${ttlMs / 86400000} dir=${dir}`,
);
