export const MIN_COLUMNS = 2;
export const MAX_COLUMNS = 5;
export const MIN_ROWS = 1;
export const MAX_ROWS = 20;

export type PresetId = 'game-gold' | 'clean-cyan' | 'magazine-red' | 'mono-graphite';

export type TableProject = {
  title: string;
  badge: string;
  columns: string[];
  columnWidths: number[];
  rows: string[][];
  preset: PresetId;
  tone: {
    lightness: number;
    chroma: number;
    hue: number;
  };
  canvas: {
    width: 1920;
    height: 1080;
  };
};

export type TableProjectFile = {
  version: 1;
  project: TableProject;
};

export type PresetDefinition = {
  id: PresetId;
  name: string;
  description: string;
};
