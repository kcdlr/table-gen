import type { PresetDefinition, TableProject } from './types';

export const defaultProject: TableProject = {
  title: 'シリーズ年表サンプル',
  badge: 'SERIES TABLE',
  columns: ['タイトル', 'カテゴリ', '公開日'],
  rows: [
    ['はじまりのタイトル', 'メインライン', '1999-01-28'],
    ['続編タイトル', 'メインライン', '2000-07-27'],
    ['新展開タイトル', 'メインライン', '2002-07-04'],
    ['外伝プロジェクト', 'スピンオフ', '2005-01-06'],
    ['リニューアル版 / 拡張版', 'アップデート', '2012-07-19 / 2013-06-27'],
    ['最新作 / 完全版', 'マルチプラットフォーム', '2016-03-17 / 2017-02-16 / 2023-02-22'],
  ],
  preset: 'game-gold',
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
