import { DENSITIES, FONTS, MOTION, PHASE_PALETTES, THEME_FAMILIES } from "../tokens/phases.mjs";
import { getStageWatermarkDataUri } from "../svg/watermarks.mjs";

function hardStops(colors) {
  const step = 100 / colors.length;
  return colors
    .map((color, index) => {
      const start = Math.round(index * step * 100) / 100;
      const end = Math.round((index + 1) * step * 100) / 100;
      return `${color} ${start}% ${end}%`;
    })
    .join(", ");
}

function buildPhaseVars(phaseId, family, densityKey, watermark) {
  const p = PHASE_PALETTES[phaseId];
  const d = DENSITIES[densityKey] || DENSITIES.standard;
  const isDark = p.polarity === "dark";

  const quadStripe = `linear-gradient(90deg, ${hardStops(p.quadStripe)})`;
  const triStripe = `linear-gradient(90deg, ${p.accent} 0% 34%, ${p.ochre} 34% 67%, ${p.teal} 67% 100%)`;

  let gridMinor = isDark ? "rgba(244, 242, 234, 0.036)" : "rgba(22, 24, 28, 0.048)";
  let gridMajor = isDark ? "rgba(126, 197, 186, 0.085)" : "rgba(22, 24, 28, 0.095)";
  let horizonGlow = isDark ? "rgba(126, 197, 186, 0.14)" : "rgba(116, 184, 174, 0.14)";
  let secondaryGlow = isDark ? "rgba(214, 73, 63, 0.10)" : "rgba(229, 154, 56, 0.10)";
  let shadowCard = isDark
    ? "0 6px 18px rgba(10, 12, 16, 0.42)"
    : "0 4px 12px rgba(22, 24, 28, 0.10)";
  let shadowComposer = isDark
    ? "0 6px 20px rgba(10, 12, 16, 0.42), 0 16px 38px rgba(10, 12, 16, 0.48)"
    : "0 4px 14px rgba(22, 24, 28, 0.08), 0 14px 32px rgba(22, 24, 28, 0.10)";
  let shadowPopover = isDark
    ? "0 14px 36px rgba(10, 12, 16, 0.56), 0 32px 84px rgba(10, 12, 16, 0.64)"
    : "0 12px 32px rgba(22, 24, 28, 0.18), 0 32px 80px rgba(22, 24, 28, 0.22)";
  let bevelRaised = isDark
    ? "inset 0 1px 0 rgba(244, 242, 234, 0.08), inset 0 -1px 0 rgba(10, 12, 16, 0.48)"
    : "inset 0 1px 0 rgba(255, 255, 255, 0.58), inset 0 -1px 0 rgba(22, 24, 28, 0.14)";

  if (family === "survey") {
    gridMinor = isDark ? "rgba(242, 236, 224, 0.038)" : "rgba(30, 28, 26, 0.048)";
    gridMajor = isDark ? "rgba(235, 118, 38, 0.10)" : "rgba(224, 100, 30, 0.12)";
    horizonGlow = isDark ? "rgba(235, 118, 38, 0.12)" : "rgba(224, 100, 30, 0.10)";
    secondaryGlow = isDark ? "rgba(244, 168, 83, 0.08)" : "rgba(240, 156, 70, 0.09)";
    shadowCard = isDark
      ? "0 0 0 1px rgba(235, 118, 38, 0.22), 0 10px 24px rgba(16, 16, 15, 0.52)"
      : "4px 4px 0 rgba(30, 28, 26, 0.12), 0 2px 10px rgba(30, 28, 26, 0.06)";
    shadowComposer = isDark
      ? "0 0 0 1px rgba(235, 118, 38, 0.30), 0 14px 34px rgba(16, 16, 15, 0.58)"
      : "4px 4px 0 rgba(30, 28, 26, 0.14), 0 8px 22px rgba(30, 28, 26, 0.08)";
    shadowPopover = isDark
      ? "0 0 0 1px rgba(235, 118, 38, 0.30), 0 16px 38px rgba(16, 16, 15, 0.66)"
      : "6px 6px 0 rgba(30, 28, 26, 0.16), 0 10px 26px rgba(30, 28, 26, 0.10)";
  } else if (family === "crt") {
    gridMinor = isDark ? "rgba(240, 240, 240, 0.032)" : "rgba(20, 20, 20, 0.044)";
    gridMajor = isDark ? "rgba(240, 240, 240, 0.082)" : "rgba(20, 20, 20, 0.096)";
    horizonGlow = isDark ? "rgba(240, 240, 240, 0.05)" : "rgba(20, 20, 20, 0.05)";
    secondaryGlow = isDark ? "rgba(240, 240, 240, 0.03)" : "rgba(20, 20, 20, 0.03)";
    shadowCard = isDark
      ? "0 0 0 1px rgba(240, 240, 240, 0.14), 0 10px 24px rgba(13, 13, 13, 0.56)"
      : "0 4px 12px rgba(20, 20, 20, 0.10)";
    shadowComposer = isDark
      ? "0 0 0 1px rgba(240, 240, 240, 0.20), 0 14px 36px rgba(13, 13, 13, 0.62)"
      : "0 4px 14px rgba(20, 20, 20, 0.10), 0 14px 30px rgba(20, 20, 20, 0.10)";
    shadowPopover = isDark
      ? "0 0 0 1px rgba(240, 240, 240, 0.22), 0 16px 40px rgba(13, 13, 13, 0.68)"
      : "0 12px 30px rgba(20, 20, 20, 0.18), 0 28px 72px rgba(20, 20, 20, 0.20)";
    bevelRaised = isDark
      ? "inset 0 1px 0 rgba(240, 240, 240, 0.08), inset 0 -1px 0 rgba(13, 13, 13, 0.48)"
      : "inset 0 1px 0 rgba(255, 255, 255, 0.60), inset 0 -1px 0 rgba(20, 20, 20, 0.14)";
  }

  const wmUri = getStageWatermarkDataUri(family, p.polarity, watermark);
  const scanlineLayer =
    family === "crt"
      ? `repeating-linear-gradient(0deg, ${isDark ? "rgba(240, 240, 240, 0.028)" : "rgba(20, 20, 20, 0.030)"} 0 1px, transparent 1px 3px), `
      : "";
  const crtVignette =
    family === "crt"
      ? `radial-gradient(ellipse 94% 64% at 50% 48%, transparent 56%, ${isDark ? "rgba(13, 13, 13, 0.42)" : "rgba(20, 20, 20, 0.06)"} 100%), `
      : "";

  const bgLayers = [
    ...(wmUri ? [`url("${wmUri}")`] : []),
    ...(crtVignette ? [crtVignette.slice(0, -2)] : []),
    ...(scanlineLayer ? [scanlineLayer.slice(0, -2)] : []),
    `radial-gradient(ellipse 88% 48% at 76% 8%, ${horizonGlow} 0%, transparent 66%)`,
    `radial-gradient(circle at 14% 88%, ${secondaryGlow} 0%, transparent 50%)`,
    `linear-gradient(to right, ${gridMajor} 1px, transparent 1px)`,
    `linear-gradient(to bottom, ${gridMajor} 1px, transparent 1px)`,
    `linear-gradient(to right, ${gridMinor} 1px, transparent 1px)`,
    `linear-gradient(to bottom, ${gridMinor} 1px, transparent 1px)`,
  ];

  const bgSizes = [
    ...(wmUri ? ["340px 340px"] : []),
    ...(crtVignette ? ["100% 100%"] : []),
    ...(scanlineLayer ? ["100% 100%"] : []),
    "100% 100%",
    "100% 100%",
    "144px 144px",
    "144px 144px",
    "24px 24px",
    "24px 24px",
  ];

  const bgPositions = [
    ...(wmUri ? ["right 28px bottom 24px"] : []),
    ...(crtVignette ? ["0 0"] : []),
    ...(scanlineLayer ? ["0 0"] : []),
    "0 0",
    "0 0",
    "0 0",
    "0 0",
    "0 0",
    "0 0",
  ];

  const bgRepeats = [
    ...(wmUri ? ["no-repeat"] : []),
    ...(crtVignette ? ["no-repeat"] : []),
    ...(scanlineLayer ? ["repeat"] : []),
    "no-repeat",
    "no-repeat",
    "repeat",
    "repeat",
    "repeat",
    "repeat",
  ];

  const activeBg = p.rowActiveBg;
  const activeInk = p.rowActiveInk;

  return [
    `--astra-font-display: ${FONTS.display};`,
    `--astra-font-ui: ${FONTS.ui};`,
    `--astra-font-mono: ${FONTS.mono};`,
    `--astra-font-stamp: ${FONTS.stamp};`,
    `--font-sans: var(--astra-font-ui);`,
    `--font-mono: var(--astra-font-mono);`,
    `--astra-radius-xs: ${p.radii.xs};`,
    `--astra-radius-sm: ${p.radii.sm};`,
    `--astra-radius-md: ${p.radii.md};`,
    `--astra-radius-lg: ${p.radii.lg};`,
    `--radius: var(--astra-radius-sm);`,
    `--control-radius: var(--astra-radius-xs);`,
    `--astra-row-pad-y: ${d.rowPadY};`,
    `--astra-msg-pad-y: ${d.msgPadY};`,
    `--astra-msg-pad-x: ${d.msgPadX};`,
    `--astra-composer-pad: ${d.composerPad};`,
    `--astra-chat-gap: ${d.chatGap};`,
    `--astra-ease-out: ${MOTION.easeOut};`,
    `--astra-ease-spring: ${MOTION.easeSpring};`,
    `--astra-ease-snap: ${MOTION.easeSnap};`,
    `--astra-dur-instant: ${MOTION.durInstant};`,
    `--astra-dur-fast: ${MOTION.durFast};`,
    `--astra-dur-base: ${MOTION.durBase};`,
    `--astra-dur-slow: ${MOTION.durSlow};`,
    `--astra-bg: ${p.bg};`,
    `--astra-bg-2: ${p.bg2};`,
    `--astra-side: ${p.side};`,
    `--astra-elev: ${p.elev};`,
    `--astra-pop-bg: ${p.pop};`,
    `--astra-chrome: ${p.chrome};`,
    `--astra-chrome-ink: ${p.chromeInk};`,
    `--astra-ink: ${p.ink};`,
    `--astra-ink-2: ${p.ink2};`,
    `--astra-ink-3: ${p.ink3};`,
    `--astra-line: ${p.line};`,
    `--astra-line-soft: ${p.lineSoft};`,
    `--astra-side-border: ${p.sideBorder};`,
    `--astra-accent: ${p.accent};`,
    `--astra-accent-hover: ${p.accentHover};`,
    `--astra-accent-strong: ${p.accentStrong};`,
    `--astra-ochre: ${p.ochre};`,
    `--astra-teal: ${p.teal};`,
    `--astra-code-bg: ${p.codeBg};`,
    `--astra-terminal-bg: ${p.terminalBg};`,
    `--astra-terminal-head: ${p.terminalHead};`,
    `--astra-terminal-ink: ${p.terminalInk};`,
    `--astra-row-active-bg: ${activeBg};`,
    `--astra-row-active-ink: ${activeInk};`,
    `--astra-tri-stripe: ${triStripe};`,
    `--astra-quad-stripe: ${quadStripe};`,
    `--astra-shadow-card: ${shadowCard};`,
    `--astra-shadow-composer: ${shadowComposer};`,
    `--astra-shadow-popover: ${shadowPopover};`,
    `--astra-bevel-raised: ${bevelRaised};`,
    `--astra-stage-images: ${bgLayers.join(", ")};`,
    `--astra-stage-sizes: ${bgSizes.join(", ")};`,
    `--astra-stage-positions: ${bgPositions.join(", ")};`,
    `--astra-stage-repeats: ${bgRepeats.join(", ")};`,
  ].join("\n  ");
}

export function buildThemeCss({
  family,
  density = "standard",
  motion = "on",
  watermark = "standard",
} = {}) {
  const familyDef = THEME_FAMILIES.find((item) => item.family === family);
  if (!familyDef) {
    throw new Error(`Unknown theme family: ${family}`);
  }

  const lightVars = buildPhaseVars(familyDef.lightPhase, family, density, watermark);
  const darkVars = buildPhaseVars(familyDef.darkPhase, family, density, watermark);

  const motionRules =
    motion === "on"
      ? `
@keyframes adastraStripeBeacon {
  0%, 100% { opacity: 0.86; transform: translate3d(0, 0, 0); }
  50% { opacity: 1; transform: translate3d(0, 0, 0); }
}

html[data-theme-id] [data-thread-item] {
  transition: transform var(--astra-dur-fast) var(--astra-ease-spring), border-color var(--astra-dur-fast) var(--astra-ease-out), background-color var(--astra-dur-fast) var(--astra-ease-out);
}

html[data-theme-id] [data-slot="button"],
html[data-theme-id] [data-slot="switch"],
html[data-theme-id] [data-slot="select-trigger"] {
  transition: transform var(--astra-dur-fast) var(--astra-ease-spring), border-color var(--astra-dur-fast) var(--astra-ease-out), background-color var(--astra-dur-fast) var(--astra-ease-out);
}

html[data-theme-id] [data-slot="button"]:hover:not(:disabled),
html[data-theme-id] [data-slot="select-trigger"]:hover:not(:disabled) {
  transform: translate3d(0, -1px, 0);
}

html[data-theme-id] [data-slot="button"]:active:not(:disabled),
html[data-theme-id] [data-slot="switch"]:active:not(:disabled) {
  transform: scale(0.98);
}

html[data-theme-id] [data-slot="composer-host"]:focus-within::before {
  animation: adastraStripeBeacon 2.8s ease-in-out infinite;
}
`
      : "";

  return `/* Ad Astra // LONE TRAIL for T3 Code (${familyDef.name}) */
html[data-theme-id]:not(.dark) {
  ${lightVars}
}

html[data-theme-id].dark {
  ${darkVars}
}

/* 1. Drafting Grid & Orbital/Survey/CRT Stage Backdrop */
html[data-theme-id] [data-workspace-area="conversation"] {
  background-color: var(--astra-bg) !important;
  background-image: var(--astra-stage-images) !important;
  background-size: var(--astra-stage-sizes) !important;
  background-position: var(--astra-stage-positions) !important;
  background-repeat: var(--astra-stage-repeats) !important;
}

html[data-theme-id] .messages-timeline-scroll {
  background: transparent !important;
}

/* 2. Hardware Faceplate Chat Header */
html[data-theme-id] [data-chat-header] {
  background-color: var(--astra-chrome) !important;
  background-image: var(--astra-quad-stripe) !important;
  background-size: 100% 3px !important;
  background-position: top left !important;
  background-repeat: no-repeat !important;
  color: var(--astra-chrome-ink) !important;
  border-bottom: 1px solid var(--astra-side-border) !important;
  font-family: var(--astra-font-display) !important;
  font-variant-numeric: tabular-nums;
  padding-top: 3px;
}

/* 3. Mission Index Film-Plate Sidebar */
html[data-theme-id] [data-slot="sidebar"],
html[data-theme-id] [data-slot="sidebar-inner"] {
  background-color: var(--astra-side) !important;
  border-right: 1px solid var(--astra-side-border) !important;
  font-family: var(--astra-font-ui);
}

html[data-theme-id] [data-thread-item] {
  position: relative;
  border: 1px solid transparent;
  border-radius: var(--astra-radius-sm) !important;
  padding-top: var(--astra-row-pad-y);
  padding-bottom: var(--astra-row-pad-y);
  overflow: hidden;
}

html[data-theme-id] [data-thread-item]::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 5px;
  background: var(--astra-quad-stripe);
  opacity: 0;
  pointer-events: none;
}

html[data-theme-id] [data-thread-item]:hover {
  border-color: var(--astra-accent) !important;
  transform: translate3d(3px, 0, 0);
}

html[data-theme-id] [data-thread-item]:hover::before {
  opacity: 1;
}

html[data-theme-id] [data-thread-item][aria-current="page"],
html[data-theme-id] [data-thread-item][aria-selected="true"] {
  background-color: var(--astra-row-active-bg) !important;
  color: var(--astra-row-active-ink) !important;
  border-color: var(--astra-accent) !important;
  padding-left: 16px !important;
  box-shadow: var(--astra-shadow-card);
}

html[data-theme-id] [data-thread-item][aria-current="page"]::before,
html[data-theme-id] [data-thread-item][aria-selected="true"]::before {
  width: 9px;
  opacity: 1;
}

html[data-theme-id] [data-slot="project-monogram"] svg {
  border: 1px solid var(--astra-side-border);
  border-radius: var(--astra-radius-xs);
}

/* 4. Caliper User Message Plates & Assistant Dossier */
html[data-theme-id] [data-user-message-bubble] {
  background-color: var(--astra-elev) !important;
  color: var(--astra-ink) !important;
  background-image:
    linear-gradient(var(--astra-accent), var(--astra-accent)),
    linear-gradient(var(--astra-accent), var(--astra-accent)),
    linear-gradient(var(--astra-ochre), var(--astra-ochre)),
    linear-gradient(var(--astra-teal), var(--astra-teal)) !important;
  background-size: 11px 1.5px, 1.5px 11px, 11px 1.5px, 1.5px 11px !important;
  background-position: left 8px top 8px, left 8px top 8px, right 8px top 8px, right 8px top 8px !important;
  background-repeat: no-repeat !important;
  border: 1px solid var(--astra-line) !important;
  border-left: 3.5px solid var(--astra-accent) !important;
  border-radius: var(--astra-radius-sm) !important;
  padding: var(--astra-msg-pad-y) var(--astra-msg-pad-x);
  box-shadow: var(--astra-bevel-raised), var(--astra-shadow-card) !important;
}

html[data-theme-id] .chat-markdown {
  font-family: var(--astra-font-ui);
  line-height: 1.66;
  font-feature-settings: "tnum" 1;
}

html[data-theme-id] .chat-markdown blockquote {
  border-inline-start: 3px solid var(--astra-ochre) !important;
  background-color: var(--astra-bg-2);
  padding: 6px 12px;
  border-radius: 0 var(--astra-radius-xs) var(--astra-radius-xs) 0;
}

html[data-theme-id] .chat-markdown table {
  font-variant-numeric: tabular-nums;
}

html[data-theme-id] .chat-markdown-codeblock {
  border: 1px solid var(--astra-line) !important;
  border-radius: var(--astra-radius-sm) !important;
  box-shadow: var(--astra-shadow-card);
  overflow: hidden;
}

html[data-theme-id] .chat-markdown-codeblock-header {
  border-bottom: 2px solid var(--astra-accent) !important;
  font-family: var(--astra-font-mono) !important;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-variant-numeric: tabular-nums;
}

html[data-theme-id] [data-timeline-row-kind="work"] {
  border-inline-start: 2px solid var(--astra-teal);
  padding-inline-start: 10px;
}

/* 5. Cassette Command Deck Composer */
html[data-theme-id] [data-slot="composer-host"] {
  position: relative;
  background-color: var(--astra-elev) !important;
  border: 1.5px solid var(--astra-line) !important;
  border-radius: var(--astra-radius-md) !important;
  box-shadow: var(--astra-shadow-composer) !important;
  overflow: hidden;
}

html[data-theme-id] [data-slot="composer-host"]::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--astra-tri-stripe);
  pointer-events: none;
  z-index: 2;
}

html[data-theme-id] [data-slot="composer-host"]:focus-within {
  border-color: var(--astra-accent) !important;
}

html[data-theme-id] .composer-tiptap {
  font-family: var(--astra-font-ui);
}

/* 6. 100% Opaque Overlays (Zero Glassmorphism Blur) */
html[data-theme-id] [data-slot="dialog-popup"],
html[data-theme-id] [data-slot="popover-popup"],
html[data-theme-id] [data-slot="menu-popup"],
html[data-theme-id] [data-slot="tooltip-popup"] {
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  background-color: var(--astra-pop-bg) !important;
  color: var(--astra-ink) !important;
  border: 1px solid var(--astra-line) !important;
  border-top: 3px solid var(--astra-accent) !important;
  border-radius: var(--astra-radius-sm) !important;
  box-shadow: var(--astra-shadow-popover) !important;
}

/* 7. Dieter Rams Mechanical Controls, Panels & Scrollbars */
html[data-theme-id] [data-slot="button"],
html[data-theme-id] [data-slot="input"],
html[data-theme-id] [data-slot="switch"],
html[data-theme-id] [data-slot="select-trigger"] {
  border-radius: var(--astra-radius-xs);
  -webkit-appearance: none;
  appearance: none;
}

html[data-theme-id] [data-slot="input"],
html[data-theme-id] [data-slot="select-trigger"] {
  border-color: var(--astra-line);
  font-family: var(--astra-font-ui);
}

html[data-theme-id] [data-slot="input"]:focus,
html[data-theme-id] [data-slot="select-trigger"]:focus-visible {
  border-color: var(--astra-accent) !important;
}

html[data-theme-id] [data-thread-details-card],
html[data-theme-id] [data-thread-terminal-drawer] {
  border-color: var(--astra-side-border) !important;
}

html[data-theme-id] [data-settings-page-scroll] {
  background-color: var(--astra-bg) !important;
  font-family: var(--astra-font-ui);
}

html[data-theme-id] svg.lucide {
  stroke-width: 1.65;
  stroke-linecap: square;
  stroke-linejoin: miter;
}

html[data-theme-id] ::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

html[data-theme-id] ::-webkit-scrollbar-thumb,
html[data-theme-id] [data-slot="scroll-area-thumb"] {
  background-color: var(--astra-side-border) !important;
  border-radius: var(--astra-radius-xs) !important;
}

html[data-theme-id] [data-slot="scroll-area-scrollbar"] {
  background: transparent;
}
${motionRules}
@media (prefers-reduced-motion: reduce) {
  html[data-theme-id] *,
  html[data-theme-id] *::before,
  html[data-theme-id] *::after {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }
}
`;
}
