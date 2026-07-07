import type { PresetDefinition, TableProject } from './types';

export const defaultProject: TableProject = {
  title: '週末公開映画ガイド',
  badge: 'MOVIE GUIDE',
  columns: ['作品名', 'ジャンル', '公開日'],
  columnWidths: [48, 24, 28],
  rows: [
    ['夜明けのスクリーン', 'ドラマ', '2026-07-10'],
    ['ミッドナイト・ランウェイ', 'サスペンス', '2026-07-10'],
    ['星屑レター', 'ロマンス', '2026-07-17'],
    ['ブルーアワー作戦', 'アクション', '2026-07-17'],
    ['小さな劇場の奇跡', 'ヒューマンドラマ', '2026-07-24'],
    ['ラストシーンの向こう側', 'ミステリー', '2026-07-31'],
  ],
  preset: 'magazine-red',
  tone: {
    lightness: 0,
    chroma: 0,
    hue: 0,
  },
  canvas: { width: 1920, height: 1080 },
};

export const presets: PresetDefinition[] = [
  {
    id: 'game-gold',
    name: 'Game Gold',
    description: '濃紺と金色の、ゲーム年表やシリーズ表向けデザインです。',
  },
  {
    id: 'clean-cyan',
    name: 'Clean Cyan',
    description: '白地とシアンで、説明資料や比較表に向く軽い見た目です。',
  },
  {
    id: 'magazine-red',
    name: 'Magazine Red',
    description: '黒、赤、白で見出しの強い編集部風デザインです。',
  },
  {
    id: 'mono-graphite',
    name: 'Graphite',
    description: '色数を抑えた、落ち着いた資料向けデザインです。',
  },
];
