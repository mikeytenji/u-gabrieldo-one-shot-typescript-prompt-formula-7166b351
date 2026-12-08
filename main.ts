const fs = require('fs');
const path = require('path');

const NL = String.fromCharCode(10);

const TEXT = 'ROLE: senior TS engineer shipping [APP] in one pass. BUILD [FEATURES] with strict TS (tsconfig strict true; no any, unknown casts, ts-ignore, or non-null assertions). STRUCTURE: src/ modules by feature, pure functions, Result<T,E> errors, never throw across boundaries. TESTS: vitest, one test per public function, edge + unhappy paths, coverage >=80% lines. GATE (non-negotiable): npm run build (tsc --noEmit), eslint flat config, prettier --check, npm test - all green or it is not shipped. VERIFY: run gate, fix failures, re-run until green; show proof: test summary + build log + lint output. VARIANTS: [SCOPE: minimal|full]; [STYLE: terse|verbose]. Output: file list, then code, then proof.';

const outDirEnv = process.env.MAKEFUN_OUTPUT_DIR;
const botDir = process.env.MAKEFUN_BOT_DIR || __dirname;
let outDir;
if (outDirEnv && path.isAbsolute(outDirEnv)) {
  outDir = outDirEnv;
} else if (outDirEnv) {
  outDir = path.join(botDir, outDirEnv);
} else {
  outDir = botDir;
}
fs.mkdirSync(outDir, { recursive: true });

if (TEXT.length < 1 || TEXT.length > 1000) {
  throw new Error('entry text length out of range: ' + TEXT.length);
}

const outPath = path.join(outDir, 'entry.txt');
fs.writeFileSync(outPath, TEXT, 'utf8');

const roundTrip = fs.readFileSync(outPath, 'utf8');
if (roundTrip !== TEXT) {
  throw new Error('entry.txt round-trip mismatch');
}

const buf = fs.readFileSync(outPath);
for (let i = 0; i < buf.length; i++) {
  const b = buf[i];
  if ((b < 32 && b !== 10) || b === 127) {
    throw new Error('forbidden byte ' + b + ' at offset ' + i);
  }
}

process.stdout.write(TEXT + NL);
