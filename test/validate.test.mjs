import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { compileThemes, buildAll } from '../src/compiler/build-all.mjs';
import {
  THEME_COLOR_ROLES,
} from '../src/tokens/t3-palette-map.mjs';
import {
  THEME_CSS_MAX_LENGTH,
  MAX_THEME_TOTAL_BYTES,
  RESERVED_THEME_IDS,
  themeCssLoadsRemoteFiles,
  themeCssHasUnsafeBackslash,
  validateThemeFile,
  validateThemeBundle,
} from '../src/validator/validate-theme.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist', 'themes');
const previewPath = path.join(root, 'dist', 'preview', 'showcase.html');

function hexes(value) {
  return [...String(value).matchAll(/#[0-9a-fA-F]{6}\b/g)].map((m) => m[0].toLowerCase());
}
function allThemeColors(theme) {
  return [...Object.values(theme.colors ?? {}), ...Object.values(theme.variants?.dark ?? {})].flatMap(hexes);
}
function baseTheme(overrides = {}) {
  return { version: 1, name: 'Test Theme', appearance: 'dark', canvas: {}, accent: {}, colors: {}, variants: { dark: {} }, css: '', ...overrides };
}

test('matrix compilation validates across all configuration combinations', () => {
  for (const density of ['compact', 'standard', 'spacious']) for (const motion of ['on', 'off']) for (const watermark of ['subtle', 'standard', 'off']) {
    const result = compileThemes({ density, motion, watermark });
    assert.ok(result.entries.length > 0);
    assert.doesNotThrow(() => validateThemeBundle(result.entries));
  }
});

test('dist artifacts have the required schema and limits', () => {
  const files = ['ad-astra-orbital.json', 'ad-astra-survey.json', 'ad-astra-crt.json'];
  if (!files.every((f) => fs.existsSync(path.join(distDir, f))) || !fs.existsSync(previewPath)) buildAll({ outDir: path.join(root, 'dist') });
  for (const file of files) {
    const full = path.join(distDir, file);
    const raw = fs.readFileSync(full, 'utf8');
    const theme = JSON.parse(raw);
    assert.deepEqual(Object.keys(theme).sort(), ['accent', 'appearance', 'canvas', 'colors', 'css', 'name', 'variants', 'version'].sort());
    assert.equal(theme.version, 1);
    assert.ok(theme.name.length <= 48);
    assert.deepEqual(Object.keys(theme.colors).sort(), [...THEME_COLOR_ROLES].sort());
    assert.deepEqual(Object.keys(theme.variants.dark).sort(), [...THEME_COLOR_ROLES].sort());
    assert.ok(theme.css.length <= THEME_CSS_MAX_LENGTH);
    assert.ok(Buffer.byteLength(raw) <= MAX_THEME_TOTAL_BYTES);
  }
  assert.ok(fs.existsSync(previewPath));
});

test('family color isolation is enforced', () => {
  const survey = JSON.parse(fs.readFileSync(path.join(distDir, 'ad-astra-survey.json'), 'utf8'));
  const crt = JSON.parse(fs.readFileSync(path.join(distDir, 'ad-astra-crt.json'), 'utf8'));
  const cool = new Set(['#00ffff', '#00ced1', '#20b2aa', '#40e0d0', '#48d1cc', '#66cdaa', '#74b8ae', '#008b8b', '#008080', '#00a6a6']);
  assert.equal(allThemeColors(survey).filter((c) => cool.has(c)).length, 0);
  const crtValues = [...allThemeColors(crt), ...hexes(crt.css)];
  assert.ok(crtValues.length > 0);
  assert.ok(crtValues.every((c) => { const n = c.slice(1); return n.slice(0,2) === n.slice(2,4) && n.slice(2,4) === n.slice(4,6); }));
});

test('remote file and unsafe pattern guards reject forbidden inputs', () => {
  for (const css of ['@import url(https://x)', 'image-set(url(x) 1x)', 'src(url(x))', 'url("https://example.com/a.png")']) assert.equal(themeCssLoadsRemoteFiles(css), true);
  assert.equal(themeCssLoadsRemoteFiles('url("data:image/svg+xml,%3Csvg%3E%3C/svg%3E")'), false);
  assert.equal(themeCssLoadsRemoteFiles('url("#clip")'), false);
  assert.equal(themeCssHasUnsafeBackslash('a\\b'), true);
});

test('validateThemeFile rejects reserved and unsafe anti-patterns', () => {
  const checks = [
    ['t3-chat', baseTheme(), {}],
    ['x', baseTheme({ css: 'a\\b' }), {}],
    ['x', baseTheme({ colors: { ...Object.fromEntries(THEME_COLOR_ROLES.map((r) => [r, '#000000'])) } }), {}],
    ['x', baseTheme({ css: 'font-family: Inter' }), {}],
    ['x', baseTheme({ css: 'backdrop-filter: blur(8px)' }), {}],
    ['x', baseTheme({ name: '😀' }), {}],
    ['x', baseTheme({ colors: { ...Object.fromEntries(THEME_COLOR_ROLES.map((r) => [r, '#74b8ae'])) } }), { family: 'survey' }],
    ['x', baseTheme({ colors: { ...Object.fromEntries(THEME_COLOR_ROLES.map((r) => [r, '#ff0000'])) } }), { family: 'crt' }],
    ['x', baseTheme({ css: '@keyframes x { from { width: 1px; } }' }), {}],
  ];
    checks.forEach(([id, theme, options], index) => assert.equal(validateThemeFile(id, theme, options).ok, false, 'fixture ' + index));
  assert.ok(RESERVED_THEME_IDS.has('t3-chat') || RESERVED_THEME_IDS.includes?.('t3-chat'));
});

test('CLI install and uninstall are atomic', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ad-astra-t3-'));
  try {
    execFileSync(process.execPath, ['bin/ad-astra-t3.mjs', 'install', '--themes-dir', tmp, '--no-activate'], { cwd: root, stdio: 'pipe' });
    for (const f of ['ad-astra-orbital.json', 'ad-astra-survey.json', 'ad-astra-crt.json']) JSON.parse(fs.readFileSync(path.join(tmp, f), 'utf8'));
    execFileSync(process.execPath, ['bin/ad-astra-t3.mjs', 'uninstall', '--themes-dir', tmp, '--skip-t3-cli'], { cwd: root, stdio: 'pipe' });
    for (const f of ['ad-astra-orbital.json', 'ad-astra-survey.json', 'ad-astra-crt.json']) assert.equal(fs.existsSync(path.join(tmp, f)), false);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});





