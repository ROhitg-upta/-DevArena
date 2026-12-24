import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { maskMongoSecrets } from '../config/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(__dirname, '../..');
const repoRoot = path.resolve(serverDir, '..');
const clientDir = path.resolve(repoRoot, 'client');

const walkJs = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walkJs(full);
    return entry.name.endsWith('.js') ? [full] : [];
  });

const results = [];

const runCheck = async (name, fn) => {
  try {
    const details = await fn();
    results.push({ name, status: 'PASS', details: details || 'OK' });
  } catch (error) {
    const raw =
      error?.stderr?.toString?.().trim() ||
      error?.stdout?.toString?.().trim() ||
      error?.message ||
      String(error);
    const cleaned = maskMongoSecrets(
      raw
        .split(/\r?\n/)
        .filter(Boolean)
        .slice(-1)[0] || 'Failed'
    )
      .split(env.CLOUDINARY_API_KEY || '\0')
      .join('****')
      .split(env.CLOUDINARY_API_SECRET || '\0')
      .join('****');
    results.push({ name, status: 'FAIL', details: cleaned.slice(0, 110) });
  }
};

// 1. Server syntax check (no shell spawned)
await runCheck('Server syntax check', () => {
  const files = walkJs(path.join(serverDir, 'src'));
  for (const file of files) {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  }
  return `All ${files.length} server/src/*.js files valid`;
});

// 2. Client production build (direct Vite CLI via Node)
await runCheck('Client build', () => {
  const viteBin = path.join(clientDir, 'node_modules', 'vite', 'bin', 'vite.js');
  execFileSync(process.execPath, [viteBin, 'build'], {
    cwd: clientDir,
    stdio: 'pipe',
  });
  return 'Vite production build succeeded';
});

// 3. Cloudinary connectivity check
await runCheck('Cloudinary ping', () => {
  const out = execFileSync(process.execPath, ['src/scripts/checkCloudinary.js'], {
    cwd: serverDir,
    stdio: 'pipe',
  })
    .toString()
    .trim();
  return out || 'Cloudinary OK';
});

// 4. MongoDB ping
await runCheck('MongoDB ping', async () => {
  if (!env.MONGODB_URI) {
    throw new Error('MONGODB_URI is empty in server/.env');
  }
  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  try {
    await mongoose.connection.db.admin().ping();
    return `Connected & ping OK (${mongoose.connection.name})`;
  } finally {
    await mongoose.disconnect();
  }
});

// 5. Git .env tracking check
await runCheck('Git .env safety', () => {
  const tracked = execFileSync('git', ['ls-files'], {
    cwd: repoRoot,
    stdio: 'pipe',
  })
    .toString()
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /(^|\/)\.env($|\.)/.test(line) && !line.endsWith('.env.example'));

  if (tracked.length > 0) {
    throw new Error(`Tracked env files found: ${tracked.join(', ')}`);
  }
  return 'No .env files tracked by git';
});

const nameWidth = Math.max(20, ...results.map((r) => r.name.length));
const header = `| ${'Check'.padEnd(nameWidth)} | Status | Details |`;
const divider = `| ${'-'.repeat(nameWidth)} | ------ | ------- |`;

process.stdout.write('\nDevArena Pre-Deploy Check\n');
process.stdout.write(`${header}\n${divider}\n`);
for (const row of results) {
  process.stdout.write(`| ${row.name.padEnd(nameWidth)} | ${row.status.padEnd(6)} | ${row.details} |\n`);
}

const failed = results.filter((r) => r.status === 'FAIL').length;
process.stdout.write(`\nSummary: ${results.length - failed}/${results.length} passed, ${failed} failed\n`);
process.exit(failed > 0 ? 1 : 0);
