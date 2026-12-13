export const FAMILIES = ["orbital", "survey", "crt"];
export const PHASES = ["lunar", "starfield", "rhine", "stasis", "monochrome", "cathode"];
export const THEME_FAMILIES = [
  { id: "ad-astra-orbital", family: "orbital", name: "Ad Astra · Orbital", lightPhase: "lunar", darkPhase: "starfield" },
  { id: "ad-astra-survey", family: "survey", name: "Ad Astra · Pioneer Survey", lightPhase: "rhine", darkPhase: "stasis" },
  { id: "ad-astra-crt", family: "crt", name: "Ad Astra · 525i CRT", lightPhase: "monochrome", darkPhase: "cathode" }
];
export const FONTS = {
  display: "'Space Grotesk', 'Archivo', 'Bahnschrift', 'DIN Alternate', 'Noto Sans SC', sans-serif",
  ui: "'Archivo', 'Noto Sans SC', 'Microsoft YaHei UI', 'PingFang SC', system-ui, sans-serif",
  mono: "'IBM Plex Mono', 'JetBrains Mono', 'Cascadia Mono', Consolas, monospace",
  stamp: "'Share Tech Mono', 'IBM Plex Mono', 'OCR A Extended', monospace",
  serif: "'Source Han Serif SC', Georgia, serif"
};
export const DENSITIES = {
 compact:{spaceScale:.85,rowPadY:"5px",msgPadY:"8px",msgPadX:"12px",composerPad:"10px 12px",chatGap:"14px"},
 standard:{spaceScale:1,rowPadY:"7px",msgPadY:"10px",msgPadX:"14px",composerPad:"12px 14px",chatGap:"20px"},
 spacious:{spaceScale:1.15,rowPadY:"10px",msgPadY:"14px",msgPadX:"18px",composerPad:"16px 18px",chatGap:"26px"}
};
export const MOTION={easeOut:"cubic-bezier(0.22, 1, 0.36, 1)",easeSpring:"cubic-bezier(0.34, 1.38, 0.64, 1)",easeSnap:"cubic-bezier(0.16, 1, 0.3, 1)",durInstant:"90ms",durFast:"150ms",durBase:"240ms",durSlow:"420ms"};
const p=(id,family,polarity,code,colors,radii)=>({id,family,polarity,code,...colors,radii});
const common={quadStripe:["#82b5a8","#e5b24d","#e6782e","#c6412d"]};
export const PHASE_PALETTES={
 lunar:p("lunar","orbital","light","RL-01 // TRIMOUNT",{bg:"#f3f1e8",bg2:"#eae7dc",side:"#e6e3d8",elev:"#faf9f3",pop:"#f8f6ee",chrome:"#16181c",chromeInk:"#f4f2ea",ink:"#181a1f",ink2:"#3b4048",ink3:"#59606b",line:"#d1cdc0",lineSoft:"#e2dfd4",sideBorder:"#c6c1b3",accent:"#b93a32",accentHover:"#9f2d26",accentStrong:"#85221c",ochre:"#e59a38",teal:"#74b8ae",codeBg:"#eae6d9",terminalBg:"#16181c",terminalHead:"#111317",terminalInk:"#f4f2ea",rowActiveBg:"#16181c",rowActiveInk:"#f4f2ea",...common},{xs:"6px",sm:"10px",md:"14px",lg:"18px"}),
 starfield:p("starfield","orbital","dark","RL-02 // AD ASTRA",{bg:"#111317",bg2:"#171a20",side:"#0d0f13",elev:"#1b1f26",pop:"#181b22",chrome:"#0b0d10",chromeInk:"#f4f2ea",ink:"#f4f2ea",ink2:"#a8aeb8",ink3:"#868e9c",line:"#2a2f3a",lineSoft:"#1f242d",sideBorder:"#252a34",accent:"#d6493f",accentHover:"#e55e54",accentStrong:"#ff8e84",ochre:"#ebb04c",teal:"#7ec5ba",codeBg:"#14171d",terminalBg:"#14171d",terminalHead:"#0d0f13",terminalInk:"#f4f2ea",rowActiveBg:"#232834",rowActiveInk:"#f4f2ea",...common},{xs:"6px",sm:"10px",md:"14px",lg:"18px"}),
 rhine:p("rhine","survey","light","RL-03 // PIONEER",{bg:"#f2ecdf",bg2:"#e8e0d0",side:"#e4dbc9",elev:"#faf6ec",pop:"#f7f2e6",chrome:"#1e1c1a",chromeInk:"#f7f2e6",ink:"#1e1c1a",ink2:"#5e574e",ink3:"#80776b",line:"#d1c6b2",lineSoft:"#e4dccb",sideBorder:"#c2b69f",accent:"#e0641e",accentHover:"#c75314",accentStrong:"#9e3e0b",ochre:"#f09c46",teal:"#b8421a",codeBg:"#eae2d2",terminalBg:"#1e1c1a",terminalHead:"#171513",terminalInk:"#f7f2e6",rowActiveBg:"#1e1c1a",rowActiveInk:"#faf6ec",quadStripe:["#f5b971","#eb8a34","#e0641e","#b53f18"]},{xs:"2px",sm:"4px",md:"6px",lg:"6px"}),
 stasis:p("stasis","survey","dark","RL-04 // ARC-01",{bg:"#161615",bg2:"#1f1e1c",side:"#121211",elev:"#262422",pop:"#21201d",chrome:"#10100f",chromeInk:"#f2ece0",ink:"#f2ece0",ink2:"#ada69a",ink3:"#80796f",line:"#383530",lineSoft:"#2a2824",sideBorder:"#45403a",accent:"#eb7626",accentHover:"#f58c42",accentStrong:"#ffab6b",ochre:"#f4a853",teal:"#c2491d",codeBg:"#1c1b19",terminalBg:"#141413",terminalHead:"#10100f",terminalInk:"#f2ece0",rowActiveBg:"#2b2723",rowActiveInk:"#f2ece0",quadStripe:["#f7bf78","#f0953c","#eb7626","#b8421a"]},{xs:"2px",sm:"3px",md:"4px",lg:"4px"}),
 monochrome:p("monochrome","crt","light","RL-05 // PRESERVER",{bg:"#f6f6f6",bg2:"#ebebeb",side:"#e6e6e6",elev:"#fcfcfc",pop:"#f8f8f8",chrome:"#141414",chromeInk:"#f6f6f6",ink:"#141414",ink2:"#454545",ink3:"#737373",line:"#cccccc",lineSoft:"#dfdfdf",sideBorder:"#b0b0b0",accent:"#181818",accentHover:"#303030",accentStrong:"#121212",ochre:"#5c5c5c",teal:"#9a9a9a",codeBg:"#ececec",terminalBg:"#161616",terminalHead:"#101010",terminalInk:"#f5f5f5",rowActiveBg:"#161616",rowActiveInk:"#f6f6f6",quadStripe:["#c2c2c2","#8a8a8a","#4d4d4d","#161616"]},{xs:"4px",sm:"8px",md:"10px",lg:"12px"}),
 cathode:p("cathode","crt","dark","RL-06 // FRISTON",{bg:"#131313",bg2:"#1b1b1b",side:"#101010",elev:"#222222",pop:"#1d1d1d",chrome:"#0d0d0d",chromeInk:"#f0f0f0",ink:"#f0f0f0",ink2:"#a6a6a6",ink3:"#7a7a7a",line:"#333333",lineSoft:"#262626",sideBorder:"#3f3f3f",accent:"#e6e6e6",accentHover:"#f5f5f5",accentStrong:"#ffffff",ochre:"#9e9e9e",teal:"#5c5c5c",codeBg:"#181818",terminalBg:"#121212",terminalHead:"#0c0c0c",terminalInk:"#f0f0f0",rowActiveBg:"#242424",rowActiveInk:"#f0f0f0",quadStripe:["#474747","#787878","#b5b5b5","#ededed"]},{xs:"4px",sm:"8px",md:"10px",lg:"12px"})
};
export const PALETTES=PHASE_PALETTES;
