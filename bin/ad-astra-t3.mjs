#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { compileThemes, buildAll } from "../src/compiler/build-all.mjs";

function resolveThemesDir(explicitDir) { return explicitDir ? path.resolve(explicitDir) : process.env.T3CODE_HOME ? path.join(process.env.T3CODE_HOME, "userdata", "themes") : path.join(os.homedir(), ".t3", "userdata", "themes"); }
function writeFileAtomically(targetPath, content) { const tmp = `${targetPath}.tmp-${process.pid}-${Date.now()}`; fs.writeFileSync(tmp, content); fs.renameSync(tmp, targetPath); }
function resolveT3Binary() { const candidate = path.join(os.homedir(), ".t3", "bin", process.platform === "win32" ? "t3.cmd" : "t3"); return fs.existsSync(candidate) ? candidate : "t3"; }
function runT3(args) {
  const bin = resolveT3Binary();
  if (process.platform === "win32") {
    return spawnSync("cmd.exe", ["/d", "/s", "/c", bin, ...args], { stdio: "inherit", shell: false });
  }
  return spawnSync(bin, args, { stdio: "inherit", shell: false });
}
function value(args, key, fallback) { const i = args.indexOf(`--${key}`); return i >= 0 ? args[i + 1] || fallback : fallback; }
function familyId(v) { const f = v.replace(/^ad-astra-/, ""); if (!["orbital", "survey", "crt"].includes(f)) throw new Error(`Unknown family: ${v}`); return `ad-astra-${f}`; }
function help() { console.log("Ad Astra T3 CLI\n\nbuild [--density compact|standard|spacious] [--motion on|off] [--watermark subtle|standard|off]\ninstall [options]\nuse <orbital|survey|crt>\nuninstall [--themes-dir <path>] [--skip-t3-cli]\nstatus [--themes-dir <path>]"); }
function main() {
  const args = process.argv.slice(2), cmd = args[0]; if (!cmd || cmd === "--help" || cmd === "-h") return help();
  const opts = { density: value(args, "density", "standard"), motion: value(args, "motion", "on"), watermark: value(args, "watermark", "standard") };
  if (cmd === "build") { const r = buildAll(opts); console.log(`[AD-ASTRA-T3] Built ${r.stats.count} themes (${r.stats.totalBytes} bytes).`); return; }
  if (cmd === "use") { runT3(["theme", "set", familyId(args[1] || "")]); return; }
  const themesDir = resolveThemesDir(value(args, "themes-dir"));
  if (cmd === "install") { const { entries } = compileThemes(opts); fs.mkdirSync(themesDir, { recursive: true }); for (const e of entries) writeFileAtomically(path.join(themesDir, `${e.themeId}.json`), `${JSON.stringify(e.themeObj, null, 2)}\n`); const activate = value(args, "activate"); if (activate && !args.includes("--no-activate")) runT3(["theme", "set", familyId(activate)]); console.log(`[AD-ASTRA-T3] Installed ${entries.length} themes in ${themesDir}`); return; }
  if (cmd === "uninstall") { for (const f of ["orbital", "survey", "crt"]) { const p = path.join(themesDir, `ad-astra-${f}.json`); if (fs.existsSync(p)) fs.rmSync(p); } if (!args.includes("--skip-t3-cli")) runT3(["theme", "clear"]); console.log(`[AD-ASTRA-T3] Removed themes from ${themesDir}`); return; }
  if (cmd === "status") { const files = fs.existsSync(themesDir) ? fs.readdirSync(themesDir).filter((f) => /^ad-astra-.*\.json$/.test(f)) : []; console.log(files.join("\n") || "No Ad Astra themes installed."); runT3(["theme", "show"]); return; }
  throw new Error(`Unknown command: ${cmd}`);
}
try { main(); } catch (error) { console.error(`[AD-ASTRA-T3] ${error.message}`); process.exitCode = 1; }
