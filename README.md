# Ad Astra // LONE TRAIL for T3 Code v0.1.0.1

这是面向 T3 Code 的原生主题插件，源自 [Ad Astra // LONE TRAIL](https://github.com/Apollyonin/astra-theme-antigravity)。项目采用 NASA-Punk、Farsightedness 与 Dieter Rams Cassette-Futurism 风格，完全使用官方 T3 Code Environment Themes（`~/.t3/userdata/themes/`），不修改 `app.asar`。

## 主题家族与轨道阶段

| 文件 | 家族 | 模式 | 主题 | 轨道阶段 | 核心色彩 |
|---|---|---|---|---|---|
| `ad-astra-orbital` | Ad Astra · Orbital | Light | RL-01 // TRIMOUNT | `lunar` | `#f3f1e8` / `#b93a32` / `#e59a38` / `#74b8ae` |
| `ad-astra-orbital` | Ad Astra · Orbital | Dark | RL-02 // AD ASTRA | `starfield` | `#111317` / `#d6493f` / `#ebb04c` / `#7ec5ba` |
| `ad-astra-survey` | Ad Astra · Pioneer Survey | Light | RL-03 // PIONEER | `rhine` | `#f2ecdf` / `#e0641e` |
| `ad-astra-survey` | Ad Astra · Pioneer Survey | Dark | RL-04 // ARC-01 | `stasis` | `#161615` / `#eb7626`，零青绿 |
| `ad-astra-crt` | Ad Astra · 525i CRT | Light | RL-05 // PRESERVER | `monochrome` | `#f6f6f6` / `#181818` |
| `ad-astra-crt` | Ad Astra · 525i CRT | Dark | RL-06 // FRISTON | `cathode` | `#131313` / `#e6e6e6`，525i 扫描线全灰度 |

## 快速开始

### 1. Flight Control CLI

```bash
npm run install:t3
node bin/ad-astra-t3.mjs install --activate orbital
```

Windows PowerShell：

```powershell
.\scripts\install.ps1 -Action install -Family orbital
```

### 2. 直接使用 `t3` CLI

```bash
t3 theme set ./dist/themes/ad-astra-orbital.json
```

### 3. T3 Code 界面

打开 `Settings -> Appearance -> Create theme -> Import`，选择对应的主题 JSON 文件。

## 自定义与维护

- 密度：`--density compact|standard|spacious`
- 动效：`--motion on|off`
- 水印：`--watermark subtle|standard|off`
- 切换家族：`node bin/ad-astra-t3.mjs use survey`
- 卸载：`npm run uninstall:t3`
- 离线预览：`dist/preview/showcase.html`

`beta` 分支发布预发行版本，`main` 分支发布稳定版本。
