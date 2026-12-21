const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

const rootDir = path.resolve(__dirname, '..');
const tscBin = path.join(rootDir, 'node_modules', 'typescript', 'bin', 'tsc');
const distEsmDir = path.join(rootDir, 'dist-esm');
const distDir = path.join(rootDir, 'dist');

fs.rmSync(distEsmDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

// 1. Kompilasi TypeScript dengan emitDecoratorMetadata penuh ke ESM (dist-esm/)
execFileSync(process.execPath, [tscBin, '-p', 'tsconfig.vercel.json'], {
  cwd: rootDir,
  stdio: 'inherit',
});

// 2. Bundle aplikasi + dependensi JS (termasuk @nestjs/* & @nestjs/throttler) ke satu berkas ESM
//    agar tidak ada bentrok CJS require() terhadap ESM @nestjs/core/@nestjs/common di Node 20/Vercel.
//    Hanya native addon (bcrypt) & peer deps opsional NestJS yang tidak dipakai yang dibiarkan eksternal.
esbuild
  .build({
    entryPoints: [path.join(distEsmDir, 'vercel.js')],
    outfile: path.join(distDir, 'vercel.mjs'),
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    banner: {
      js: [
        "import { createRequire as __createRequire } from 'node:module';",
        "import { fileURLToPath as __fileURLToPath } from 'node:url';",
        "import { dirname as __dirnameFn } from 'node:path';",
        'const require = __createRequire(import.meta.url);',
        'const __filename = __fileURLToPath(import.meta.url);',
        'const __dirname = __dirnameFn(__filename);',
      ].join('\n'),
    },
    external: [
      'bcrypt',
      'pg-native',
      '@nestjs/microservices',
      '@nestjs/microservices/*',
      '@nestjs/websockets',
      '@nestjs/websockets/*',
      '@nestjs/platform-fastify',
      'cache-manager',
      'class-transformer/storage',
    ],
  })
  .then(() => {
    fs.rmSync(distEsmDir, { recursive: true, force: true });
    console.log('✓ Built self-contained ESM Vercel bundle at dist/vercel.mjs');
  })
  .catch((err) => {
    console.error('Gagal membangun bundle Vercel ESM:', err);
    process.exit(1);
  });
