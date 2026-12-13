# Ad Astra // LONE TRAIL for T3 Code v0.1.0.1

Ad Astra // LONE TRAIL is a native T3 Code theme plugin derived from [Ad Astra // LONE TRAIL](https://github.com/Apollyonin/astra-theme-antigravity). It combines NASA-Punk, Farsightedness, and Dieter Rams Cassette-Futurism while using 100% official T3 Code Environment Themes through `~/.t3/userdata/themes/`, with zero `app.asar` modification.

## Theme families and orbital phases

| File | Family | Mode | Theme | Orbital phase | Core colors |
|---|---|---|---|---|---|
| `ad-astra-orbital` | Ad Astra · Orbital | Light | RL-01 // TRIMOUNT | `lunar` | `#f3f1e8` / `#b93a32` / `#e59a38` / `#74b8ae` |
| `ad-astra-orbital` | Ad Astra · Orbital | Dark | RL-02 // AD ASTRA | `starfield` | `#111317` / `#d6493f` / `#ebb04c` / `#7ec5ba` |
| `ad-astra-survey` | Ad Astra · Pioneer Survey | Light | RL-03 // PIONEER | `rhine` | `#f2ecdf` / `#e0641e` |
| `ad-astra-survey` | Ad Astra · Pioneer Survey | Dark | RL-04 // ARC-01 | `stasis` | `#161615` / `#eb7626`, zero teal |
| `ad-astra-crt` | Ad Astra · 525i CRT | Light | RL-05 // PRESERVER | `monochrome` | `#f6f6f6` / `#181818` |
| `ad-astra-crt` | Ad Astra · 525i CRT | Dark | RL-06 // FRISTON | `cathode` | `#131313` / `#e6e6e6`, 525i scanlines in full grayscale |

## Quick Start

### 1. Flight Control CLI

```bash
npm run install:t3
node bin/ad-astra-t3.mjs install --activate orbital
```

Windows PowerShell:

```powershell
.\scripts\install.ps1 -Action install -Family orbital
```

### 2. Direct `t3` CLI

```bash
t3 theme set ./dist/themes/ad-astra-orbital.json
```

### 3. T3 Code UI

Open `Settings -> Appearance -> Create theme -> Import` and select the theme JSON file.

## Customization and maintenance

- Density: `--density compact|standard|spacious`
- Motion: `--motion on|off`
- Watermark: `--watermark subtle|standard|off`
- Switch family: `node bin/ad-astra-t3.mjs use survey`
- Uninstall: `npm run uninstall:t3`
- Offline preview: `dist/preview/showcase.html`

The `beta` branch publishes pre-releases. The `main` branch publishes stable releases.
