import type { ReactNode } from "react";

/* Hand-drawn style line motifs on a 200×200 grid. Stroke uses currentColor; accents use the gold token. */
const G = "#b28a4a";
const M = "#742c2a";
const F = "#344538";
const S = "#f0e8d8";

type MotifName =
  | "diya" | "kalash" | "temple" | "lotus" | "garland" | "bell" | "thali" | "leaf" | "beads" | "gem" | "chowki"
  | "car" | "box" | "bangles" | "necklace" | "coin" | "marigold" | "toran" | "stupa" | "yantra" | "pot"
  | "dandiya" | "flute" | "moon" | "rakhi" | "modak" | "mandap" | "envelope" | "camera" | "calendar"
  | "mirror" | "lantern" | "arch" | "murti";

const petals = (cx: number, cy: number, r: number, n: number, pr: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return <ellipse key={i} cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} rx={pr} ry={pr * 0.6} transform={`rotate(${(a * 180) / Math.PI} ${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r})`} />;
  });

const Flame = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path d={`M${x} ${y - 26 * s}c${-9 * s} ${12 * s} ${-11 * s} ${19 * s} ${-6 * s} ${24 * s}a${7 * s} ${7 * s} 0 0 0 ${12 * s} 0c${5 * s} ${-5 * s} ${3 * s} ${-12 * s} ${-6 * s} ${-24 * s}Z`} fill={G} stroke="none" />
);

const motifs: Record<MotifName, ReactNode> = {
  diya: (<><path d="M48 120c10 26 94 26 104 0Z" /><path d="M40 120h120" /><path d="M150 120c8-4 14-10 16-18" /><Flame x={100} y={112} s={1.3} /><path d="M70 150h60M85 150v12h30v-12" /></>),
  kalash: (<><path d="M70 92c-22 18-22 62 4 78h52c26-16 26-60 4-78Z" /><path d="M78 92h44M84 82h32v10H84z" /><circle cx="100" cy="64" r="16" fill={G} stroke="none" /><path d="M84 74c-18-6-28-18-30-30 16 2 28 12 32 26M116 74c18-6 28-18 30-30-16 2-28 12-32 26M100 50c-4-14 0-26 8-34" /><path d="M72 128h56M76 140h48" /></>),
  temple: (<><path d="M100 26c-30 30-44 66-44 104h88c0-38-14-74-44-104Z" /><path d="M100 26v-10M94 16h12" /><path d="M76 96h48M70 114h60" /><path d="M86 170v-40a14 14 0 0 1 28 0v40" /><path d="M44 170h112M50 130h100v40H50z" /><circle cx="100" cy="148" r="5" fill={G} stroke="none" /></>),
  lotus: (<><path d="M100 150c-14-26-14-60 0-84 14 24 14 58 0 84Z" /><path d="M100 150c-30-4-48-30-50-60 26 6 44 30 50 60ZM100 150c30-4 48-30 50-60-26 6-44 30-50 60Z" /><path d="M100 150c-36 6-58-6-70-26 26-6 52 4 70 26ZM100 150c36 6 58-6 70-26-26-6-52 4-70 26Z" /><path d="M56 164h88" /><circle cx="100" cy="112" r="5" fill={G} stroke="none" /></>),
  garland: (<><path d="M30 46c10 80 130 80 140 0" fill="none" /><g fill={G} stroke="none">{Array.from({ length: 13 }, (_, i) => { const t = i / 12; const x = 30 + 140 * t; const y = 46 + Math.sin(Math.PI * t) * 66; return <circle key={i} cx={x} cy={y} r={7.5} />; })}</g><path d="M100 112v30" /><circle cx="100" cy="150" r="10" /><path d="M94 160l-6 20M106 160l6 20" /></>),
  bell: (<><path d="M100 30v14" /><circle cx="100" cy="26" r="6" /><path d="M66 132c0-48 10-82 34-82s34 34 34 82Z" /><path d="M56 132h88" /><circle cx="100" cy="146" r="8" fill={G} stroke="none" /><path d="M78 96h44M74 114h52" /></>),
  thali: (<><ellipse cx="100" cy="124" rx="76" ry="30" /><ellipse cx="100" cy="122" rx="62" ry="22" /><ellipse cx="66" cy="118" rx="12" ry="6" fill={M} stroke="none" /><ellipse cx="134" cy="118" rx="12" ry="6" fill={G} stroke="none" /><path d="M86 118c4 10 24 10 28 0Z" /><Flame x={100} y={114} s={0.9} /><g fill={G} stroke="none">{petals(100, 134, 18, 6, 3)}</g></>),
  leaf: (<><path d="M100 170c-50-30-64-90-10-140 6 4 10 8 10 8s4-4 10-8c54 50 40 110-10 140Z" /><path d="M100 38v132M100 80l-24-16M100 80l24-16M100 110l-30-18M100 110l30-18M100 140l-24-14M100 140l24-14" /></>),
  beads: (<><g>{Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2 - Math.PI / 2; return <circle key={i} cx={100 + Math.cos(a) * 58} cy={92 + Math.sin(a) * 58} r={7} fill={i % 5 ? "none" : G} />; })}</g><path d="M100 150v12" /><path d="M92 162h16l4 24H88z" fill={G} stroke="none" /></>),
  gem: (<><path d="M52 80l20-28h56l20 28-48 76Z" /><path d="M52 80h96M72 52l12 28 16-28 16 28 12-28M84 80l16 76 16-76" /><path d="M150 40l4 8 8 4-8 4-4 8-4-8-8-4 8-4z" fill={G} stroke="none" /></>),
  chowki: (<><path d="M36 100h128v18H36z" /><path d="M44 118v44M156 118v44M60 118v30M140 118v30" /><path d="M48 100c0-24 20-38 52-38s52 14 52 38" fill="none" strokeDasharray="4 6" /><g fill={G} stroke="none">{petals(100, 80, 12, 8, 4)}</g><circle cx="100" cy="80" r="5" fill={M} stroke="none" /></>),
  car: (<><path d="M28 132v-18l18-6 22-26h60l22 26 22 6v18Z" /><circle cx="64" cy="134" r="14" fill={S} /><circle cx="140" cy="134" r="14" fill={S} /><path d="M74 108l10-18h32l10 18Z" /><path d="M40 82c20 20 100 20 120 0" fill="none" /><g fill={G} stroke="none">{[50, 70, 90, 110, 130, 150].map((x) => <circle key={x} cx={x} cy={88 + Math.sin(((x - 40) / 120) * Math.PI) * 6} r="5" />)}</g></>),
  box: (<><path d="M40 84h120v80H40z" /><path d="M34 70h132v14H34z" /><path d="M100 70v94" stroke={G} strokeWidth="6" /><path d="M100 70c-14-24-40-24-34-6 4 8 20 8 34 6ZM100 70c14-24 40-24 34-6-4 8-20 8-34 6Z" fill={G} stroke="none" /></>),
  bangles: (<><ellipse cx="84" cy="100" rx="44" ry="44" /><ellipse cx="84" cy="100" rx="36" ry="36" /><ellipse cx="120" cy="108" rx="44" ry="44" stroke={G} /><ellipse cx="120" cy="108" rx="36" ry="36" stroke={G} /><g fill={G} stroke="none">{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <circle key={i} cx={84 + Math.cos(a) * 40} cy={100 + Math.sin(a) * 40} r="2.5" />; })}</g></>),
  necklace: (<><path d="M40 40c0 70 40 100 60 100s60-30 60-100" fill="none" /><path d="M52 40c2 56 32 84 48 84s46-28 48-84" fill="none" /><g fill={G} stroke="none">{Array.from({ length: 9 }, (_, i) => { const t = (i + 1) / 10; const x = 40 + 120 * t; const y = 40 + Math.sin(Math.PI * t) * 96; return <circle key={i} cx={x} cy={y} r="4" />; })}</g><path d="M100 140l-14 14 14 22 14-22Z" fill={M} stroke="none" /></>),
  coin: (<><circle cx="100" cy="100" r="62" /><circle cx="100" cy="100" r="52" strokeDasharray="2 5" /><g fill={G} stroke="none">{petals(100, 100, 18, 8, 9)}</g><circle cx="100" cy="100" r="8" fill={M} stroke="none" /></>),
  marigold: (<><g fill={G} stroke="none">{petals(100, 92, 30, 14, 14)}</g><g fill="#c99a52" stroke="none">{petals(100, 92, 16, 10, 10)}</g><circle cx="100" cy="92" r="9" fill={M} stroke="none" /><path d="M100 132v44M100 156c-14-2-24-10-28-22 14 0 24 8 28 22Z" stroke={F} /></>),
  toran: (<><path d="M20 48h160" strokeWidth="2" /><path d="M20 48c40 22 120 22 160 0" fill="none" /><g fill={F} stroke="none">{[32, 56, 80, 104, 128, 152, 172].map((x, i) => <path key={x} d={`M${x} 52c-8 16-6 34 0 ${48 + (i % 2) * 16}c6-${14 + (i % 2) * 16} 8-32 0-48Z`} />)}</g><g fill={G} stroke="none">{[44, 68, 92, 116, 140, 164].map((x) => <circle key={x} cx={x} cy="58" r="6" />)}</g></>),
  stupa: (<><path d="M52 150c0-40 20-68 48-68s48 28 48 68Z" /><path d="M40 150h120v14H40z" /><path d="M88 82V66h24v16M94 66V40h12v26" /><path d="M92 40l8-14 8 14" fill={G} stroke="none" /><path d="M76 120h48" /><circle cx="100" cy="120" r="6" fill={G} stroke="none" /></>),
  yantra: (<><path d="M36 36h128v128H36z" /><path d="M50 50h100v100H50z" /><circle cx="100" cy="100" r="40" /><path d="M100 64l34 56H66ZM100 136l34-56H66Z" /><circle cx="100" cy="100" r="5" fill={G} stroke="none" /></>),
  pot: (<><path d="M76 54h48M80 54c-40 16-48 66-20 100h80c28-34 20-84-20-100" /><path d="M58 96h84M54 116h92" /><g fill={G} stroke="none">{[66, 82, 98, 114, 130].map((x) => <path key={x} d={`M${x + 4} 100l4 6-4 6-4-6Z`} />)}</g><path d="M66 154h68" /></>),
  dandiya: (<><path d="M50 160L130 40M70 160L150 40" strokeWidth="5" /><g fill={G} stroke="none"><rect x="122" y="34" width="12" height="20" rx="3" transform="rotate(34 128 44)" /><rect x="142" y="34" width="12" height="20" rx="3" transform="rotate(34 148 44)" /></g><g fill={M} stroke="none"><circle cx="90" cy="100" r="4" /><circle cx="110" cy="100" r="4" /></g><path d="M160 120l4 8 8 4-8 4-4 8-4-8-8-4 8-4z" fill={G} stroke="none" /></>),
  flute: (<><path d="M30 150L170 70" strokeWidth="9" strokeLinecap="round" /><g fill={S} stroke="none">{[70, 90, 110, 130].map((x) => <circle key={x} cx={x} cy={150 - ((x - 30) / 140) * 80} r="2.4" />)}</g><path d="M128 120c10-30 34-50 52-52-2 20-22 44-52 52Z" fill={F} stroke="none" /><ellipse cx="160" cy="84" rx="8" ry="10" fill={G} stroke="none" /><circle cx="160" cy="84" r="4" fill={M} stroke="none" /></>),
  moon: (<><path d="M120 34a56 56 0 1 0 46 82A46 46 0 0 1 120 34Z" fill={G} stroke="none" /><circle cx="70" cy="132" r="34" /><circle cx="70" cy="132" r="26" strokeDasharray="1 5" strokeWidth="3" /><path d="M36 132h68M70 98v68" strokeOpacity=".3" /></>),
  rakhi: (<><path d="M16 100h168" strokeWidth="3" stroke={M} /><g fill={G} stroke="none">{petals(100, 100, 24, 10, 12)}</g><circle cx="100" cy="100" r="16" fill={M} stroke="none" /><circle cx="100" cy="100" r="6" fill={G} stroke="none" /><path d="M24 92l-8 8 8 8M176 92l8 8-8 8" /></>),
  modak: (<><path d="M100 46c-30 30-50 64-50 88 0 18 22 28 50 28s50-10 50-28c0-24-20-58-50-88Z" /><path d="M100 46c-12 34-16 76-12 116M100 46c12 34 16 76 12 116M100 46c-26 36-38 74-34 112M100 46c26 36 38 74 34 112" /><circle cx="100" cy="40" r="5" fill={G} stroke="none" /></>),
  mandap: (<><path d="M36 64c20-30 108-30 128 0" fill={G} fillOpacity=".25" /><path d="M30 64h140" strokeWidth="2" /><path d="M44 64v100M156 64v100M72 64v100M128 64v100" /><path d="M30 164h140M38 172h124" /><path d="M44 74c14 20 14 20 28 0M128 74c14 20 14 20 28 0M72 74c28 26 28 26 56 0" fill="none" stroke={G} /><Flame x={100} y={160} s={0.8} /></>),
  envelope: (<><path d="M34 60h132v92H34z" /><path d="M34 60l66 52 66-52" /><circle cx="100" cy="112" r="14" fill={M} stroke="none" /><g fill={G} stroke="none">{petals(100, 112, 6, 6, 3.4)}</g></>),
  camera: (<><path d="M36 70h128v86H36z" /><path d="M76 70l10-16h28l10 16" /><circle cx="100" cy="112" r="28" /><circle cx="100" cy="112" r="16" fill={G} stroke="none" /><circle cx="146" cy="86" r="4" fill={M} stroke="none" /></>),
  calendar: (<><path d="M40 54h120v110H40z" /><path d="M40 82h120M70 44v20M130 44v20" /><g fill={M} stroke="none">{[0, 1, 2, 3].flatMap((c) => [0, 1, 2].map((r) => <rect key={`${c}${r}`} x={56 + c * 24} y={96 + r * 20} width="10" height="8" opacity={c === 2 && r === 1 ? 1 : 0.25} />))}</g><circle cx="109" cy="120" r="14" stroke={G} strokeWidth="2.5" /></>),
  mirror: (<><ellipse cx="100" cy="80" rx="42" ry="50" /><ellipse cx="100" cy="80" rx="32" ry="40" fill={S} /><path d="M92 130h16v44H92z" /><g fill={G} stroke="none">{Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <circle key={i} cx={100 + Math.cos(a) * 47} cy={80 + Math.sin(a) * 55} r="3.5" />; })}</g></>),
  lantern: (<><path d="M100 20v16M84 36h32M78 52h44l6 82H72Z" /><path d="M72 134h56l-8 20H80Z" /><path d="M78 52c-8 30-8 52-6 82M122 52c8 30 8 52 6 82M100 52v82" /><Flame x={100} y={110} s={1} /><path d="M92 154l-4 20M108 154l4 20M100 154v24" stroke={G} /></>),
  arch: (<><path d="M40 170V90a60 60 0 0 1 120 0v80" /><path d="M56 170V92a44 44 0 0 1 88 0v78" /><path d="M30 170h140" /><g fill={G} stroke="none">{Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (i / 8) * Math.PI; return <circle key={i} cx={100 + Math.cos(a) * 52} cy={90 + Math.sin(a) * 52} r="4" />; })}</g></>),
  murti: (<><path d="M46 172V96a54 54 0 0 1 108 0v76" /><circle cx="100" cy="92" r="30" stroke={G} strokeDasharray="2 5" /><circle cx="100" cy="84" r="12" fill={M} stroke="none" /><path d="M78 140c0-26 10-40 22-40s22 14 22 40Z" fill={M} stroke="none" /><path d="M66 150c10 14 58 14 68 0" /><path d="M58 160h84" /><path d="M100 52l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill={G} stroke="none" /></>),
};

const slugMotif: Record<string, MotifName> = {
  murti: "murti", mandir: "temple", "pooja-samagri": "thali", "pooja-utensils": "kalash", "pooja-leaves": "leaf",
  "vastu-items": "yantra", rudraksha: "beads", "buddha-statues": "stupa", "brass-statues": "bell", "gem-stones": "gem",
  bajats: "chowki", "car-accessories": "car",
  "wedding-garlands": "garland", "wedding-accessories": "bangles", "100-silver-items": "coin", "sweet-boxes": "box",
  "fresh-flowers": "marigold", "artificial-jewellery": "necklace", "handicrafts-items": "pot", "home-decor": "toran",
  diwali: "diya", navratri: "dandiya", "ganesh-chaturthi": "modak", janmashtami: "flute", "karwa-chauth": "moon", "raksha-bandhan": "rakhi",
  "wedding-planning": "calendar", "theme-weddings": "arch", "mandap-decoration": "mandap", "floral-decoration": "marigold",
  "car-decoration": "car", "home-decoration": "toran", "religious-events": "bell", transportation: "car",
  "wedding-make-ups": "mirror", "wedding-events": "lantern", "invitation-cards": "envelope", "puberty-ceremony": "lotus",
  "photo-booth": "camera", journal: "lotus", heritage: "arch", contact: "temple",
};

export function Motif({ name, size = 64, className, strokeWidth = 3 }: { name: MotifName; size?: number; className?: string; strokeWidth?: number }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {motifs[name]}
    </svg>
  );
}

export function motifFor(slug: string): MotifName {
  return slugMotif[slug] ?? "lotus";
}

const tones = {
  sand: { bg: "#efe6d6", ink: M, pattern: "#dccdb3" },
  paper: { bg: "#f8f4e9", ink: M, pattern: "#e7dac4" },
  maroon: { bg: "#742c2a", ink: "#f3e6cf", pattern: "#8a3b37" },
  forest: { bg: "#344538", ink: "#efe3c8", pattern: "#435745" },
} as const;
export type Tone = keyof typeof tones;

/** Framed archival-print tile: patterned ground, arch line and a centred motif. Fills its parent. */
export function ArtTile({ slug, motif, tone = "sand", label }: { slug?: string; motif?: MotifName; tone?: Tone; label?: string }) {
  const t = tones[tone];
  const name = motif ?? motifFor(slug ?? "");
  const pid = `p-${name}-${tone}`;
  return (
    <div className="art-tile" style={{ background: t.bg, color: t.ink }} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <svg className="art-tile__pattern" width="100%" height="100%" aria-hidden="true">
        <defs>
          <pattern id={pid} width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="14" cy="14" r="1.4" fill={t.pattern} />
            <path d="M0 0l4 4M28 28l-4-4M28 0l-4 4M0 28l4-4" stroke={t.pattern} strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${pid})`} />
      </svg>
      <svg className="art-tile__arch" viewBox="0 0 200 240" preserveAspectRatio="xMidYMax meet" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="M30 240V110a70 70 0 0 1 140 0v130" strokeOpacity=".28" strokeWidth="1.2" />
        <path d="M40 240V112a60 60 0 0 1 120 0v128" strokeOpacity=".16" strokeWidth="1" />
      </svg>
      <Motif name={name} size={200} className="art-tile__motif" strokeWidth={2.6} />
    </div>
  );
}

/* ---------- Large compositions ---------- */

function Toran({ y = 0, width = 600 }: { y?: number; width?: number }) {
  const n = Math.floor(width / 34);
  return (
    <g transform={`translate(0 ${y})`}>
      <path d={`M0 6H${width}`} stroke={M} strokeWidth="3" />
      {Array.from({ length: n }, (_, i) => {
        const x = 17 + i * 34;
        return (
          <g key={i}>
            <path d={`M${x} 8c-9 16-7 34 0 ${46 + (i % 2) * 14}c7-${12 + (i % 2) * 14} 9-30 0-46Z`} fill={F} />
            <circle cx={x + 17} cy="14" r="7" fill={i % 3 === 0 ? M : G} />
          </g>
        );
      })}
    </g>
  );
}

export function HeroArt() {
  return (
    <svg viewBox="0 0 600 520" className="scene" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of a brass puja thali with a lit diya beneath a temple arch hung with a marigold toran">
      <defs>
        <pattern id="hero-dots" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="13" cy="13" r="1.5" fill="#dccdb3" /></pattern>
        <radialGradient id="hero-glow" cx="50%" cy="62%" r="40%"><stop offset="0" stopColor="#f6d99a" stopOpacity=".85" /><stop offset="1" stopColor="#f6d99a" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="600" height="520" fill="#efe6d6" />
      <rect width="600" height="520" fill="url(#hero-dots)" />
      <path d="M110 520V250a190 190 0 0 1 380 0v270Z" fill="#f8f4e9" />
      <path d="M110 520V250a190 190 0 0 1 380 0v270" fill="none" stroke={M} strokeWidth="2" />
      <path d="M132 520V254a168 168 0 0 1 336 0v266" fill="none" stroke={G} strokeWidth="1.2" strokeDasharray="2 6" />
      <circle cx="300" cy="330" r="200" fill="url(#hero-glow)" />
      <Toran width={600} />
      {/* lotus halo */}
      <g transform="translate(300 214)" fill="none" stroke={G} strokeWidth="1.6">
        {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -34c-10 -18 -10 -40 0 -56 10 16 10 38 0 56Z" transform={`rotate(${i * 30})`} />)}
        <circle r="30" stroke={M} />
        <circle r="10" fill={M} stroke="none" />
      </g>
      {/* chowki */}
      <path d="M150 440h300v22H150z" fill={M} />
      <path d="M166 462v40M434 462v40M190 462v26M410 462v26" stroke={M} strokeWidth="6" strokeLinecap="round" />
      {/* thali */}
      <ellipse cx="300" cy="420" rx="150" ry="40" fill={G} />
      <ellipse cx="300" cy="414" rx="132" ry="30" fill="#d3b273" />
      <ellipse cx="300" cy="414" rx="132" ry="30" fill="none" stroke="#9a733a" strokeWidth="1.5" />
      <ellipse cx="226" cy="410" rx="24" ry="9" fill={M} />
      <ellipse cx="374" cy="410" rx="24" ry="9" fill="#e7c25e" />
      <g fill="#e39a2e">{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={252 + i * 12} cy={428 + Math.sin(i) * 3} r="5" />)}</g>
      {/* diya */}
      <path d="M262 398c8 22 68 22 76 0Z" fill="#9a733a" />
      <path d="M300 396c-16-20-18-38-8-58 2 14 8 18 8 18s4-14 0-30c18 18 22 46 0 70Z" fill="#f2a93b" />
      <path d="M300 394c-8-10-8-20-2-30 6 10 8 20 2 30Z" fill="#fff1c9" />
      {/* bells */}
      {[170, 430].map((x) => (
        <g key={x} transform={`translate(${x} 60)`}>
          <path d="M0 0v120" stroke={M} strokeWidth="1.5" />
          <path d="M-14 150c0-20 4-30 14-30s14 10 14 30Z" fill={G} />
          <circle cy="154" r="4" fill={M} />
        </g>
      ))}
    </svg>
  );
}

export function MandapScene() {
  return (
    <svg viewBox="0 0 600 460" className="scene" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of a wedding mandap draped with marigold garlands">
      <defs>
        <pattern id="mandap-dots" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="13" cy="13" r="1.5" fill="#8a3b37" /></pattern>
      </defs>
      <rect width="600" height="460" fill={M} />
      <rect width="600" height="460" fill="url(#mandap-dots)" />
      <path d="M110 140c60-90 320-90 380 0Z" fill="#f3e6cf" />
      <path d="M100 140h400" stroke={G} strokeWidth="6" />
      {[130, 230, 370, 470].map((x) => (
        <g key={x}>
          <rect x={x - 9} y="140" width="18" height="250" fill="#f3e6cf" />
          <rect x={x - 15} y="380" width="30" height="16" fill={G} />
          {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={x} cy={160 + i * 22} r="6" fill={i % 2 ? "#e39a2e" : G} />)}
        </g>
      ))}
      {[[130, 230], [230, 370], [370, 470]].map(([a, b]) => (
        <g key={a}>
          {Array.from({ length: 9 }, (_, i) => { const t = i / 8; return <circle key={i} cx={a + (b - a) * t} cy={154 + Math.sin(Math.PI * t) * 44} r="7" fill={i % 2 ? "#e39a2e" : "#f2c14e"} />; })}
        </g>
      ))}
      <path d="M60 396h480v18H60z" fill="#f3e6cf" />
      <path d="M40 414h520v14H40z" fill={G} />
      <g transform="translate(300 360)">
        <path d="M-40 30h80l-10-26h-60Z" fill={G} />
        <path d="M0 6c-14-20-14-40-4-56 2 12 6 16 6 16s4-12 0-26c16 18 18 44-2 66Z" fill="#f2a93b" />
      </g>
      <g fill="#f3e6cf" opacity=".7">{[[60, 70], [540, 90], [80, 300], [520, 280]].map(([x, y]) => <path key={x} d={`M${x} ${y - 8}l3 5 5 3-5 3-3 5-3-5-5-3 5-3z`} />)}</g>
    </svg>
  );
}

export function TempleScene() {
  return (
    <svg viewBox="0 0 600 460" className="scene" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of a temple shikhara with a lit lamp and lotus">
      <defs>
        <pattern id="temple-dots" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="13" cy="13" r="1.5" fill="#435745" /></pattern>
      </defs>
      <rect width="600" height="460" fill={F} />
      <rect width="600" height="460" fill="url(#temple-dots)" />
      <circle cx="300" cy="210" r="150" fill="#3f5443" />
      <path d="M300 70c-70 70-100 150-100 250h200c0-100-30-180-100-250Z" fill="#efe3c8" />
      <path d="M300 70V40M290 40h20" stroke={G} strokeWidth="4" />
      <path d="M300 30l8 10h-16Z" fill={G} />
      {[150, 190, 230, 270].map((y, i) => <path key={y} d={`M${300 - 34 - i * 16} ${y}h${68 + i * 32}`} stroke={G} strokeWidth="3" />)}
      <path d="M270 400v-60a30 30 0 0 1 60 0v60Z" fill={M} />
      <path d="M170 320h260v80H170z" fill="#efe3c8" />
      <path d="M270 400v-56a30 30 0 0 1 60 0v56Z" fill={M} />
      <path d="M140 400h320v16H140z" fill={G} />
      <path d="M300 396c-10-14-10-26-2-38 2 8 4 10 4 10s3-8 0-18c12 12 14 30-2 46Z" fill="#f2a93b" />
      <g transform="translate(300 440)" fill="#efe3c8">
        <path d="M0 0c-10-14-10-30 0-42 10 12 10 28 0 42ZM0 0c-18-2-28-14-30-30 14 4 24 14 30 30ZM0 0c18-2 28-14 30-30-14 4-24 14-30 30Z" />
      </g>
    </svg>
  );
}
