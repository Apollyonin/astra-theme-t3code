import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { THEME_FAMILIES, PHASE_PALETTES } from "../tokens/phases.mjs";
import { mapPhaseToT3Colors } from "../tokens/t3-palette-map.mjs";
import { buildThemeCss } from "../css/build-theme-css.mjs";
import { validateThemeBundle } from "../validator/validate-theme.mjs";

export function compileThemes({ density = "standard", motion = "on", watermark = "standard" } = {}) {
  const entries = THEME_FAMILIES.map((def) => {
    const lightColors = mapPhaseToT3Colors(def.lightPhase);
    const darkColors = mapPhaseToT3Colors(def.darkPhase);
    const themeObj = { version: 1, name: def.name, appearance: "light", canvas: lightColors.canvas, accent: lightColors.accent, colors: lightColors, variants: { dark: darkColors }, css: buildThemeCss({ family: def.family, density, motion, watermark }) };
    return { themeId: def.id, family: def.family, themeObj };
  });
  const res = validateThemeBundle(entries);
  if (!res.ok) throw new Error(`Theme validation failed:\n${res.errors.join("\n")}`);
  return { entries, stats: res.stats };
}

function showcaseHtml(entries) {
  const data = Object.fromEntries(entries.map((e) => [e.themeId, e.themeObj]));
  return `<!doctype html><html data-theme-id="ad-astra-orbital"><head><meta charset="utf-8"><title>Ad Astra T3 Showcase</title><style id="t3-theme-css"></style><style>
*{box-sizing:border-box}body{margin:0;font:14px system-ui;color:var(--text);background:var(--canvas)}button,input{font:inherit}.top{display:flex;gap:8px;padding:12px;background:var(--chrome);color:var(--toolbarForeground);position:sticky;top:0;z-index:2}.top button{padding:7px 10px;border:1px solid var(--toolbarBorder);background:var(--toolbarControl);color:inherit;border-radius:4px}.app{display:grid;grid-template-columns:230px 1fr;min-height:calc(100vh - 58px)}[data-slot=sidebar]{padding:16px;background:var(--sidebar)}[data-slot=sidebar-inner]{display:grid;gap:8px}[data-thread-item]{padding:10px;border:1px solid transparent}[data-thread-item][aria-current=page]{background:var(--sidebarRowActive)}[data-chat-header]{padding:16px;background:var(--chrome);color:var(--toolbarForeground)}[data-workspace-area=conversation]{padding:24px;min-height:calc(100vh - 58px)}.messages-timeline-scroll{max-width:760px;margin:auto}.chat-markdown-codeblock{background:var(--codeBackground);padding:12px}.composer-tiptap{width:100%;min-height:80px;padding:12px;background:var(--input);color:var(--text)}[data-slot=composer-host]{max-width:760px;margin:22px auto;padding:10px}[data-slot=popover-popup]{padding:12px;background:var(--surfaceOverlay);border:1px solid var(--border)}[data-slot=button],[data-slot=input],[data-slot=switch],[data-slot=select-trigger]{padding:8px;border:1px solid var(--border);background:var(--surface);color:var(--text)}
</style></head><body><div class="top"><strong>AD ASTRA // T3 WORKBENCH</strong><button data-theme="ad-astra-orbital">Orbital</button><button data-theme="ad-astra-survey">Pioneer Survey</button><button data-theme="ad-astra-crt">525i CRT</button><button data-mode="light">Light</button><button data-mode="dark">Dark</button></div><div class="app"><aside data-slot="sidebar"><div data-slot="sidebar-inner"><div data-slot="project-monogram">AA</div><div data-thread-item aria-current="page">Compiler flight plan</div><div data-thread-item>Telemetry review</div><div data-thread-item>Archive notes</div></div></aside><main><header data-chat-header>FLIGHT CONTROL // LIVE CHANNEL</header><section data-workspace-area="conversation"><div class="messages-timeline-scroll"><div data-user-message-bubble><div class="chat-markdown"><p>Compile, inspect, and tune the Ad Astra theme family.</p><blockquote>All systems nominal.</blockquote><div class="chat-markdown-codeblock"><div class="chat-markdown-codeblock-header">mission.mjs</div><code>await flightControl.launch();</code></div></div></div><div data-timeline-row-kind="work">WORK LOG · Palette and CSS validated</div><div data-slot="composer-host"><textarea class="composer-tiptap" placeholder="Send a flight-control note"></textarea><div><button data-slot="button">Transmit</button><button data-slot="switch">Auto-sync</button><button data-slot="select-trigger">Standard</button><input data-slot="input" placeholder="Filter telemetry"></div></div><div data-slot="popover-popup">Popover telemetry panel</div></div></section></main></div><script>const themes=${JSON.stringify(data)};let mode='light';function apply(){const id=document.documentElement.dataset.themeId,t=themes[id],c=mode==='dark'?t.variants.dark:t.colors;for(const [k,v] of Object.entries(c))document.documentElement.style.setProperty('--'+k,v);document.documentElement.classList.toggle('dark',mode==='dark');document.getElementById('t3-theme-css').textContent=t.css}document.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>{document.documentElement.dataset.themeId=b.dataset.theme;apply()});document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;apply()});apply();</script></body></html>`;
}

export function buildAll({ outDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../dist"), density = "standard", motion = "on", watermark = "standard" } = {}) {
  const { entries, stats } = compileThemes({ density, motion, watermark });
  const themesDir = path.join(outDir, "themes"); fs.mkdirSync(themesDir, { recursive: true });
  for (const e of entries) fs.writeFileSync(path.join(themesDir, `${e.themeId}.json`), `${JSON.stringify(e.themeObj, null, 2)}\n`);
  const previewDir = path.join(outDir, "preview"); fs.mkdirSync(previewDir, { recursive: true }); fs.writeFileSync(path.join(previewDir, "showcase.html"), showcaseHtml(entries));
  return { entries, stats, outDir };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), get = (key, fallback) => { const i = args.indexOf(`--${key}`); return i >= 0 ? args[i + 1] || fallback : fallback; };
  const result = buildAll({ density: get("density", "standard"), motion: get("motion", "on"), watermark: get("watermark", "standard") });
  console.log(`[AD-ASTRA-T3] Built ${result.stats.count} themes (${result.stats.totalBytes} bytes).`);
}
