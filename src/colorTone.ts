import type { CSSProperties } from 'react';
import type { PresetId, TableProject } from './types';

type Rgb = {
  r: number;
  g: number;
  b: number;
};

type Lab = {
  l: number;
  a: number;
  b: number;
};

type Lch = {
  l: number;
  c: number;
  h: number;
};

type PresetPalette = {
  frameBorder: string;
  panelBg: string;
  rule: string;
  badgeBg: string;
  badgeText: string;
  title: string;
  headBg: string;
  headText: string;
  cellBorder: string;
  rowBg: string;
  rowBgAlt: string;
  primaryText: string;
  bodyText: string;
  accentText: string;
  bgGlow: string;
  bgGlowAlpha: number;
  bgA: string;
  bgB: string;
  bgC: string;
};

const palettes: Record<PresetId, PresetPalette> = {
  'game-gold': {
    frameBorder: '#485060',
    panelBg: '#121c2d',
    rule: '#555c6c',
    badgeBg: '#ac761c',
    badgeText: '#ffedb8',
    title: '#ffffff',
    headBg: '#523d1c',
    headText: '#ffe8b0',
    cellBorder: '#4a5466',
    rowBg: '#1e2a3f',
    rowBgAlt: '#243148',
    primaryText: '#ffffff',
    bodyText: '#ffeeca',
    accentText: '#ffcd5f',
    bgGlow: '#ffbc49',
    bgGlowAlpha: 0.26,
    bgA: '#101827',
    bgB: '#111c30',
    bgC: '#080d1c',
  },
  'clean-cyan': {
    frameBorder: '#9cc6d7',
    panelBg: '#f8fbfd',
    rule: '#b7d9e4',
    badgeBg: '#007c9a',
    badgeText: '#e6fbff',
    title: '#123145',
    headBg: '#d8f3fa',
    headText: '#07566a',
    cellBorder: '#b9d6df',
    rowBg: '#ffffff',
    rowBgAlt: '#edf8fb',
    primaryText: '#143247',
    bodyText: '#29485a',
    accentText: '#007c9a',
    bgGlow: '#54cde6',
    bgGlowAlpha: 0.18,
    bgA: '#e9f6fb',
    bgB: '#f8fbfd',
    bgC: '#d9eef5',
  },
  'magazine-red': {
    frameBorder: '#403a3a',
    panelBg: '#151313',
    rule: '#5a4b4b',
    badgeBg: '#c9222a',
    badgeText: '#fff5f5',
    title: '#ffffff',
    headBg: '#efe7df',
    headText: '#2b1717',
    cellBorder: '#514747',
    rowBg: '#242020',
    rowBgAlt: '#302727',
    primaryText: '#ffffff',
    bodyText: '#f1e7dc',
    accentText: '#ff7379',
    bgGlow: '#d43640',
    bgGlowAlpha: 0.2,
    bgA: '#2a2424',
    bgB: '#120f0f',
    bgC: '#3a1014',
  },
  'mono-graphite': {
    frameBorder: '#666f7d',
    panelBg: '#20252d',
    rule: '#757e8b',
    badgeBg: '#d8dee8',
    badgeText: '#1f2937',
    title: '#f8fafc',
    headBg: '#3a414d',
    headText: '#f8fafc',
    cellBorder: '#5d6674',
    rowBg: '#2a303a',
    rowBgAlt: '#333a45',
    primaryText: '#ffffff',
    bodyText: '#d7deea',
    accentText: '#f8fafc',
    bgGlow: '#d8dee8',
    bgGlowAlpha: 0.16,
    bgA: '#d8dee8',
    bgB: '#7e8794',
    bgC: '#1d232d',
  },
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const srgbToLinear = (value: number) => {
  const normalized = value / 255;
  return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
};

const linearToSrgb = (value: number) => {
  const normalized = value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055;
  return Math.round(clamp(normalized, 0, 1) * 255);
};

const hexToRgb = (hex: string): Rgb => {
  const value = hex.replace('#', '');
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  };
};

const rgbToHex = ({ r, g, b }: Rgb) =>
  `#${[r, g, b].map((value) => clamp(value, 0, 255).toString(16).padStart(2, '0')).join('')}`;

const rgbToLab = (rgb: Rgb): Lab => {
  const r = srgbToLinear(rgb.r);
  const g = srgbToLinear(rgb.g);
  const b = srgbToLinear(rgb.b);
  const x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047;
  const y = r * 0.2126729 + g * 0.7151522 + b * 0.072175;
  const z = (r * 0.0193339 + g * 0.119192 + b * 0.9503041) / 1.08883;
  const f = (value: number) => (value > 0.008856 ? Math.cbrt(value) : 7.787 * value + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  return {
    l: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  };
};

const labToRgb = (lab: Lab): Rgb => {
  const fy = (lab.l + 16) / 116;
  const fx = lab.a / 500 + fy;
  const fz = fy - lab.b / 200;
  const inverse = (value: number) => {
    const cubed = value ** 3;
    return cubed > 0.008856 ? cubed : (value - 16 / 116) / 7.787;
  };
  const x = inverse(fx) * 0.95047;
  const y = inverse(fy);
  const z = inverse(fz) * 1.08883;
  const r = x * 3.2404542 + y * -1.5371385 + z * -0.4985314;
  const g = x * -0.969266 + y * 1.8760108 + z * 0.041556;
  const b = x * 0.0556434 + y * -0.2040259 + z * 1.0572252;

  return {
    r: linearToSrgb(r),
    g: linearToSrgb(g),
    b: linearToSrgb(b),
  };
};

const labToLch = (lab: Lab): Lch => {
  const h = (Math.atan2(lab.b, lab.a) * 180) / Math.PI;

  return {
    l: lab.l,
    c: Math.sqrt(lab.a ** 2 + lab.b ** 2),
    h: h >= 0 ? h : h + 360,
  };
};

const lchToLab = (lch: Lch): Lab => {
  const radians = (lch.h * Math.PI) / 180;

  return {
    l: lch.l,
    a: Math.cos(radians) * lch.c,
    b: Math.sin(radians) * lch.c,
  };
};

const adjustHex = (hex: string, tone: TableProject['tone']) => {
  const lch = labToLch(rgbToLab(hexToRgb(hex)));
  const adjusted = {
    l: clamp(lch.l + tone.lightness, 0, 100),
    c: Math.max(0, lch.c * (1 + tone.chroma / 100)),
    h: (lch.h + tone.hue + 360) % 360,
  };

  return rgbToHex(labToRgb(lchToLab(adjusted)));
};

const adjustRgba = (hex: string, alpha: number, tone: TableProject['tone']) => {
  const rgb = hexToRgb(adjustHex(hex, tone));
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
};

export const getToneStyles = (project: TableProject): CSSProperties => {
  const palette = palettes[project.preset];
  const tone = project.tone;

  return {
    '--frame-border': adjustHex(palette.frameBorder, tone),
    '--panel-bg': adjustHex(palette.panelBg, tone),
    '--rule': adjustHex(palette.rule, tone),
    '--badge-bg': adjustHex(palette.badgeBg, tone),
    '--badge-text': adjustHex(palette.badgeText, tone),
    '--title': adjustHex(palette.title, tone),
    '--head-bg': adjustHex(palette.headBg, tone),
    '--head-text': adjustHex(palette.headText, tone),
    '--cell-border': adjustHex(palette.cellBorder, tone),
    '--row-bg': adjustHex(palette.rowBg, tone),
    '--row-bg-alt': adjustHex(palette.rowBgAlt, tone),
    '--primary-text': adjustHex(palette.primaryText, tone),
    '--body-text': adjustHex(palette.bodyText, tone),
    '--accent-text': adjustHex(palette.accentText, tone),
    '--bg-glow': adjustRgba(palette.bgGlow, palette.bgGlowAlpha, tone),
    '--bg-a': adjustHex(palette.bgA, tone),
    '--bg-b': adjustHex(palette.bgB, tone),
    '--bg-c': adjustHex(palette.bgC, tone),
  } as CSSProperties;
};
