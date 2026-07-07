import {
  MAX_COLUMNS,
  MAX_ROWS,
  MIN_COLUMNS,
  MIN_ROWS,
  type PresetId,
  type TableProject,
  type TableProjectFile,
} from './types';
import { normalizeColumnWidths } from './columnWidths';
import { defaultProject, presets } from './data';

const presetIds = new Set<PresetId>(presets.map((preset) => preset.id));

const asText = (value: unknown, fallback = '') => (typeof value === 'string' ? value : fallback);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const asNumber = (value: unknown, fallback: number) => (typeof value === 'number' && Number.isFinite(value) ? value : fallback);

const normalizeTone = (value: unknown): TableProject['tone'] => {
  const source = typeof value === 'object' && value !== null ? (value as Partial<TableProject['tone']>) : {};

  return {
    lightness: clamp(Math.round(asNumber(source.lightness, defaultProject.tone.lightness)), -30, 30),
    chroma: clamp(Math.round(asNumber(source.chroma, defaultProject.tone.chroma)), -50, 50),
    hue: clamp(Math.round(asNumber(source.hue, defaultProject.tone.hue)), -180, 180),
  };
};

const normalizeColumns = (value: unknown) => {
  const source = Array.isArray(value) ? value : defaultProject.columns;
  const columns = source
    .slice(0, MAX_COLUMNS)
    .map((column, index) => asText(column, `列 ${index + 1}`).trim() || `列 ${index + 1}`);

  while (columns.length < MIN_COLUMNS) {
    columns.push(`列 ${columns.length + 1}`);
  }

  return columns;
};

const normalizeRows = (value: unknown, columnCount: number) => {
  const source = Array.isArray(value) ? value : defaultProject.rows;
  const rows = source.slice(0, MAX_ROWS).map((row) => {
    const cells = Array.isArray(row) ? row : [];
    return Array.from({ length: columnCount }, (_, index) => asText(cells[index]));
  });

  while (rows.length < MIN_ROWS) {
    rows.push(Array.from({ length: columnCount }, () => ''));
  }

  return rows;
};

export const normalizeProject = (value: unknown): TableProject => {
  const candidate = typeof value === 'object' && value !== null ? (value as Partial<TableProject>) : {};
  const columns = normalizeColumns(candidate.columns);
  const rows = normalizeRows(candidate.rows, columns.length);
  const preset = presetIds.has(candidate.preset as PresetId) ? (candidate.preset as PresetId) : defaultProject.preset;

  return {
    title: asText(candidate.title, defaultProject.title).trim() || defaultProject.title,
    badge: asText(candidate.badge, defaultProject.badge).trim() || defaultProject.badge,
    columns,
    columnWidths: normalizeColumnWidths(candidate.columnWidths, columns.length),
    rows,
    preset,
    tone: normalizeTone(candidate.tone),
    canvas: { width: 1920, height: 1080 },
  };
};

export const parseProjectFile = (text: string): TableProject => {
  const parsed = JSON.parse(text) as Partial<TableProjectFile>;

  if (parsed.version !== 1 || !parsed.project) {
    throw new Error('対応していないJSON形式です。');
  }

  return normalizeProject(parsed.project);
};

export const toProjectFile = (project: TableProject): TableProjectFile => ({
  version: 1,
  project: normalizeProject(project),
});

export const resizeRowsForColumns = (rows: string[][], columnCount: number) =>
  rows.map((row) => Array.from({ length: columnCount }, (_, index) => row[index] ?? ''));
