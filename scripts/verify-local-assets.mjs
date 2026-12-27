import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const errors = [];

function walkFiles(dir, exts) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') continue;
      results.push(...walkFiles(full, exts));
    } else if (!exts || exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

// 1. Check index.html and src/ for external URLs or runtime fetch() calls
const sourceFiles = [
  path.join(ROOT, 'index.html'),
  ...walkFiles(path.join(ROOT, 'src'), ['.ts', '.tsx', '.css', '.html', '.json']),
];

const EXTERNAL_RE = /https?:\/\/|fonts\.googleapis\.com|fonts\.gstatic\.com|\bfetch\s*\(/;

for (const file of sourceFiles) {
  const rel = path.relative(ROOT, file);
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (EXTERNAL_RE.test(line)) {
      errors.push(`External URL or fetch() found in ${rel}:${idx + 1} -> ${line.trim()}`);
    }
  });
}

// 2. Check all local WOFF2 font binaries exist in src/assets/fonts/
const fontsDir = path.join(ROOT, 'src/assets/fonts');
const expectedFonts = [
  'chakra-petch-latin-600-normal.woff2',
  'chakra-petch-latin-700-normal.woff2',
  'chakra-petch-latin-ext-600-normal.woff2',
  'chakra-petch-latin-ext-700-normal.woff2',
  'plus-jakarta-sans-latin-400-normal.woff2',
  'plus-jakarta-sans-latin-500-normal.woff2',
  'plus-jakarta-sans-latin-600-normal.woff2',
  'plus-jakarta-sans-latin-700-normal.woff2',
  'plus-jakarta-sans-latin-ext-400-normal.woff2',
  'plus-jakarta-sans-latin-ext-500-normal.woff2',
  'plus-jakarta-sans-latin-ext-600-normal.woff2',
  'plus-jakarta-sans-latin-ext-700-normal.woff2',
  'jetbrains-mono-latin-400-normal.woff2',
  'jetbrains-mono-latin-500-normal.woff2',
  'jetbrains-mono-latin-600-normal.woff2',
  'jetbrains-mono-latin-700-normal.woff2',
  'jetbrains-mono-latin-ext-400-normal.woff2',
  'jetbrains-mono-latin-ext-500-normal.woff2',
  'jetbrains-mono-latin-ext-600-normal.woff2',
  'jetbrains-mono-latin-ext-700-normal.woff2',
];

for (const fontFile of expectedFonts) {
  const full = path.join(fontsDir, fontFile);
  if (!fs.existsSync(full) || fs.statSync(full).size === 0) {
    errors.push(`Missing or empty local font binary: src/assets/fonts/${fontFile}`);
  }
}

// 3. Verify Vite config enforces relative base path
const viteConfig = fs.readFileSync(path.join(ROOT, 'vite.config.ts'), 'utf8');
if (!/base\s*:\s*['"]\.\/['"]/.test(viteConfig)) {
  errors.push("vite.config.ts must keep base: './' so GitHub Pages subpath deployments resolve assets.");
}

// 4. Verify production dist/ output if built
const distDir = path.join(ROOT, 'dist');
if (fs.existsSync(distDir)) {
  const distHtmlPath = path.join(distDir, 'index.html');
  if (fs.existsSync(distHtmlPath)) {
    const distHtml = fs.readFileSync(distHtmlPath, 'utf8');
    if (/(?:src|href)=["']\/(?!\/)/.test(distHtml)) {
      errors.push('dist/index.html contains root-absolute asset URLs (use relative ./ paths).');
    }
    if (/https?:\/\/|fonts\.googleapis|fonts\.gstatic/.test(distHtml)) {
      errors.push('dist/index.html contains external URLs.');
    }
  }

  const distAssetsDir = path.join(distDir, 'assets');
  if (fs.existsSync(distAssetsDir)) {
    const assetFiles = fs.readdirSync(distAssetsDir);
    const woff2Files = assetFiles.filter((f) => f.endsWith('.woff2'));
    if (woff2Files.length < expectedFonts.length) {
      errors.push(
        `Expected at least ${expectedFonts.length} bundled .woff2 files in dist/assets/, found ${woff2Files.length}.`
      );
    }

    for (const cssFile of assetFiles.filter((f) => f.endsWith('.css'))) {
      const css = fs.readFileSync(path.join(distAssetsDir, cssFile), 'utf8');
      const cssWithoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
      if (/https?:\/\/|fonts\.googleapis|fonts\.gstatic/.test(cssWithoutComments)) {
        errors.push(`dist/assets/${cssFile} contains external URLs.`);
      }
      if (/url\(\s*["']?\/assets\//.test(css)) {
        errors.push(`dist/assets/${cssFile} contains root-absolute /assets/ URLs.`);
      }
      const refs = [...css.matchAll(/url\(([^)]+\.woff2)\)/g)].map((m) =>
        m[1].replace(/^['"]|['"]$/g, '')
      );
      for (const ref of refs) {
        const resolved = path.resolve(distAssetsDir, ref);
        if (!fs.existsSync(resolved)) {
          errors.push(`Broken font URL in dist/assets/${cssFile}: ${ref}`);
        }
      }
    }
  }
}

if (errors.length > 0) {
  console.error('Local asset verification FAILED:\n');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Local asset verification PASSED (${expectedFonts.length} local WOFF2 fonts intact, relative base './', zero external URLs).`
);
