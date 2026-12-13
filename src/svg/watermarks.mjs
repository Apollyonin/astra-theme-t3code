const toDataUri = (svg) => `data:image/svg+xml,${encodeURIComponent(svg)}`;

export function getStageWatermarkDataUri(family, polarity, intensity = "standard") {
  if (intensity === "off") return "";
  const isDark = polarity === "dark";
  const baseOpacity = intensity === "subtle" ? (isDark ? 0.08 : 0.07) : isDark ? 0.16 : 0.14;
  const accentOpacity = intensity === "subtle" ? 0.12 : 0.24;

  if (family === "survey") {
    const ink = isDark ? "#f2ece0" : "#1e1c1a";
    const orange = isDark ? "#eb7626" : "#e0641e";
    const amber = isDark ? "#f4a853" : "#f09c46";
    return toDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" fill="none">` +
        `<g stroke="${ink}" stroke-opacity="${baseOpacity}" stroke-width="1.2">` +
        `<circle cx="230" cy="210" r="118"/>` +
        `<circle cx="230" cy="210" r="88" stroke-dasharray="6 5"/>` +
        `<circle cx="230" cy="210" r="54"/>` +
        `<path d="M92 210H348M230 72V348"/>` +
        `</g>` +
        `<path d="M74 282Q192 150 338 118" stroke="${orange}" stroke-opacity="${accentOpacity}" stroke-width="1.8"/>` +
        `<circle cx="230" cy="210" r="12" stroke="${amber}" stroke-opacity="${accentOpacity}" stroke-width="1.6"/>` +
        `<path d="M126 112L144 112M126 112L126 130M322 308L304 308M322 308L322 290" stroke="${orange}" stroke-opacity="${accentOpacity}" stroke-width="1.5"/>` +
        `</svg>`,
    );
  }

  if (family === "crt") {
    const ink = isDark ? "#e6e6e6" : "#181818";
    const mid = isDark ? "#9e9e9e" : "#5c5c5c";
    const low = isDark ? "#5c5c5c" : "#9a9a9a";
    return toDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 280" fill="none">` +
        `<g stroke="${ink}" stroke-opacity="${baseOpacity}" stroke-width="1.2">` +
        `<rect x="48" y="34" width="276" height="206" rx="4"/>` +
        `<circle cx="186" cy="137" r="76"/>` +
        `<circle cx="186" cy="137" r="42" stroke-dasharray="4 4"/>` +
        `<path d="M48 137H324M186 34V240"/>` +
        `</g>` +
        `<g fill-opacity="${accentOpacity}">` +
        `<rect x="96" y="206" width="36" height="14" fill="${ink}"/>` +
        `<rect x="132" y="206" width="36" height="14" fill="${mid}"/>` +
        `<rect x="168" y="206" width="36" height="14" fill="${low}"/>` +
        `<rect x="204" y="206" width="36" height="14" fill="${mid}"/>` +
        `<rect x="240" y="206" width="36" height="14" fill="${ink}"/>` +
        `</g>` +
        `</svg>`,
    );
  }

  const ink = isDark ? "#f4f2ea" : "#16181c";
  const accent = isDark ? "#d6493f" : "#b93a32";
  const ochre = isDark ? "#ebb04c" : "#e59a38";
  const teal = isDark ? "#7ec5ba" : "#74b8ae";
  return toDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" fill="none">` +
      `<g stroke="${ink}" stroke-opacity="${baseOpacity}" stroke-width="1.2">` +
      `<circle cx="228" cy="208" r="122"/>` +
      `<circle cx="228" cy="208" r="92" stroke-dasharray="5 5"/>` +
      `<circle cx="228" cy="208" r="58"/>` +
      `<path d="M84 208H348M228 64V348"/>` +
      `</g>` +
      `<path d="M52 276Q194 166 344 128" stroke="${teal}" stroke-opacity="${accentOpacity}" stroke-width="1.8"/>` +
      `<circle cx="156" cy="186" r="4.5" fill="${ochre}" fill-opacity="${accentOpacity}"/>` +
      `<circle cx="294" cy="144" r="5" stroke="${accent}" stroke-opacity="${accentOpacity}" stroke-width="1.6"/>` +
      `<path d="M228 194L242 208L228 222L214 208Z" stroke="${accent}" stroke-opacity="${accentOpacity}" stroke-width="1.4"/>` +
      `</svg>`,
  );
}

export function getEmblemDataUri(color = "#f4f2ea") {
  return toDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="square">` +
      `<circle cx="11" cy="12" r="6.5"/>` +
      `<circle cx="25" cy="12" r="6.5"/>` +
      `<path d="M8.5 12H13.5M11 9.5V14.5M22.5 12H27.5"/>` +
      `</svg>`,
  );
}
