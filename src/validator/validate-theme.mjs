import { THEME_COLOR_ROLES } from "../tokens/t3-palette-map.mjs";

export const THEME_CSS_MAX_LENGTH = 100_000;
export const MAX_THEME_TOTAL_BYTES = 2 * 1024 * 1024;

export const RESERVED_THEME_IDS = new Set([
  "system",
  "light",
  "dark",
  "t3-code",
  "t3-chat",
  "grove",
  "ocean",
  "ember",
  "iris",
  "t3-chat-dark",
  "t3-grove",
  "t3-ocean",
  "t3-ember",
  "t3-iris",
]);

const ALLOWED_TOP_KEYS = new Set([
  "version",
  "name",
  "appearance",
  "canvas",
  "accent",
  "colors",
  "variants",
  "css",
]);

const HEX_6_RE = /^#[0-9a-f]{6}$/i;
const EMOJI_RE = /\p{Extended_Pictographic}/u;
const REMOTE_CSS_RE = /@import|image-set\(|\bsrc\(|url\((?![ \t\n\f\r]*["']?(?:data:|#))/i;
const PURE_BLACK_RE = /#000000\b|#000(?=[;,\s)}])|rgb\(\s*0\s*,\s*0\s*,\s*0\s*\)|rgba\(\s*0\s*,\s*0\s*,\s*0\s*,/i;

export function themeCssLoadsRemoteFiles(css) {
  return REMOTE_CSS_RE.test(String(css ?? ""));
}

export function themeCssHasUnsafeBackslash(css) {
  return String(css ?? "").includes("\\");
}

function extractHex6(text) {
  return [...String(text).matchAll(/#[0-9a-f]{6}\b/gi)].map((m) => m[0]);
}

function parseRgb(hex) {
  const value = Number.parseInt(hex.slice(1), 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

export function validateThemeFile(themeId, themeObj, { family } = {}) {
  const errors = [];
  const warnings = [];

  if (typeof themeId !== "string" || !/^[a-z0-9-]+$/.test(themeId) || RESERVED_THEME_IDS.has(themeId)) {
    errors.push(`invalid themeId "${themeId}"`);
  }

  if (!themeObj || typeof themeObj !== "object" || Array.isArray(themeObj)) {
    return { ok: false, errors: ["theme file must be a JSON object"], warnings, stats: {} };
  }

  for (const key of Object.keys(themeObj)) {
    if (!ALLOWED_TOP_KEYS.has(key)) {
      errors.push(`unexpected top-level key "${key}"`);
    }
  }

  if (themeObj.version !== 1) {
    errors.push(`version must be 1, got ${themeObj.version}`);
  }
  if (typeof themeObj.name !== "string" || !themeObj.name.trim() || themeObj.name.length > 48) {
    errors.push("name must be a trimmed non-empty string <= 48 chars");
  }
  if (themeObj.appearance !== "light" && themeObj.appearance !== "dark") {
    errors.push(`appearance must be "light" or "dark", got "${themeObj.appearance}"`);
  }
  if (themeObj.canvas !== undefined && !HEX_6_RE.test(String(themeObj.canvas))) {
    errors.push(`invalid canvas hex "${themeObj.canvas}"`);
  }
  if (themeObj.accent !== undefined && !HEX_6_RE.test(String(themeObj.accent))) {
    errors.push(`invalid accent hex "${themeObj.accent}"`);
  }

  const checkPalette = (bag, label) => {
    if (!bag || typeof bag !== "object" || Array.isArray(bag)) {
      errors.push(`${label} is missing`);
      return;
    }
    for (const role of THEME_COLOR_ROLES) {
      const val = bag[role];
      if (typeof val !== "string" || val.length > 64 || !HEX_6_RE.test(val)) {
        errors.push(`${label}.${role} must be a valid #RRGGBB hex string`);
      } else if (val.toLowerCase() === "#000000") {
        errors.push(`${label}.${role} uses forbidden pure black #000000`);
      }
    }
  };

  checkPalette(themeObj.colors, "colors");
  const altAppearance = themeObj.appearance === "light" ? "dark" : "light";
  checkPalette(themeObj.variants?.[altAppearance], `variants.${altAppearance}`);

  const css = typeof themeObj.css === "string" ? themeObj.css : "";
  if (css.length > THEME_CSS_MAX_LENGTH) {
    errors.push(`css length ${css.length} exceeds ${THEME_CSS_MAX_LENGTH}`);
  }
  if (themeCssLoadsRemoteFiles(css)) {
    errors.push("css loads remote files (@import, image-set(), src(), or external url())");
  }
  if (themeCssHasUnsafeBackslash(css)) {
    errors.push("css contains raw backslash which T3 sanitizer rejects");
  }

  const combinedText = `${themeObj.name ?? ""}\n${JSON.stringify({ colors: themeObj.colors, variants: themeObj.variants })}\n${css}`;

  if (PURE_BLACK_RE.test(combinedText)) {
    errors.push("forbidden pure black (#000000 / rgb(0,0,0)) detected");
  }
  if (EMOJI_RE.test(combinedText)) {
    errors.push("forbidden emoji character detected");
  }
  if (/\bInter\b/i.test(combinedText)) {
    errors.push("forbidden Inter font reference detected");
  }
  if (/backdrop-filter\s*:\s*blur/i.test(css)) {
    errors.push("forbidden glassmorphism backdrop-filter blur detected");
  }

  if (family === "survey") {
    const surveyHexes = extractHex6(combinedText);
    for (const hex of surveyHexes) {
      const { r, g, b } = parseRgb(hex);
      if (g > r || b > r || /^(#74b8ae|#7ec5ba|#82b5a8)$/i.test(hex)) {
        errors.push(`survey family contains forbidden teal/cool color ${hex}`);
        break;
      }
    }
  }

  if (family === "crt") {
    const crtHexes = extractHex6(combinedText);
    for (const hex of crtHexes) {
      const { r, g, b } = parseRgb(hex);
      if (r !== g || g !== b) {
        errors.push(`crt family contains non-grayscale color ${hex}`);
        break;
      }
    }
  }

  for (const match of css.matchAll(/@keyframes\s+[^{]+\{[\s\S]*?\}\s*\}/gi)) {
    if (/\b(?:width|height|top|left|margin|background-position)\s*:/i.test(match[0])) {
      errors.push("forbidden layout-thrashing property inside @keyframes");
    }
  }

  const jsonBytes = Buffer.byteLength(JSON.stringify(themeObj), "utf8");
  return {
    ok: errors.length === 0,
    errors,
    warnings,
    stats: {
      cssChars: css.length,
      jsonBytes,
    },
  };
}

export function validateThemeBundle(entries) {
  const errors = [];
  const warnings = [];
  let totalBytes = 0;

  for (const entry of entries || []) {
    const themeObj = entry.themeObj ?? entry.theme ?? entry;
    const result = validateThemeFile(entry.themeId, themeObj, { family: entry.family });
    totalBytes += result.stats.jsonBytes ?? 0;
    if (!result.ok) {
      errors.push(...result.errors.map((err) => `${entry.themeId || "theme"}: ${err}`));
    }
    warnings.push(...result.warnings.map((warn) => `${entry.themeId || "theme"}: ${warn}`));
  }

  if (totalBytes > MAX_THEME_TOTAL_BYTES) {
    errors.push(`total bundle size ${totalBytes} exceeds ${MAX_THEME_TOTAL_BYTES} bytes`);
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    stats: {
      count: (entries || []).length,
      totalBytes,
    },
  };
}
