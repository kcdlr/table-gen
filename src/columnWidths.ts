const MIN_COLUMN_WIDTH = 8;

const defaultColumnWidthMap: Record<number, number[]> = {
  2: [58, 42],
  3: [48, 24, 28],
  4: [40, 24, 20, 16],
  5: [34, 22, 18, 14, 12],
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const normalizeTotal = (widths: number[]) => {
  const total = widths.reduce((sum, width) => sum + width, 0);

  if (total <= 0) {
    return getDefaultColumnWidths(widths.length);
  }

  const normalized = widths.map((width) => (width / total) * 100);
  const rounded = normalized.map((width) => Number(width.toFixed(2)));
  const drift = Number((100 - rounded.reduce((sum, width) => sum + width, 0)).toFixed(2));
  rounded[rounded.length - 1] = Number((rounded[rounded.length - 1] + drift).toFixed(2));

  return rounded;
};

export const getDefaultColumnWidths = (count: number) =>
  defaultColumnWidthMap[count] ?? Array.from({ length: count }, () => Number((100 / count).toFixed(2)));

export const normalizeColumnWidths = (value: unknown, columnCount: number) => {
  const source = Array.isArray(value) ? value : getDefaultColumnWidths(columnCount);
  const widths = Array.from({ length: columnCount }, (_, index) => {
    const width = source[index];
    return typeof width === 'number' && Number.isFinite(width) ? clamp(width, MIN_COLUMN_WIDTH, 100) : 100 / columnCount;
  });

  return normalizeTotal(widths);
};

export const addColumnWidth = (widths: number[]) => {
  const next = [...widths];
  const largestIndex = next.reduce((largest, width, index) => (width > next[largest] ? index : largest), 0);
  const newWidth = Math.max(MIN_COLUMN_WIDTH, next[largestIndex] / 2);
  next[largestIndex] = Math.max(MIN_COLUMN_WIDTH, next[largestIndex] - newWidth);
  next.push(newWidth);

  return normalizeColumnWidths(next, next.length);
};

export const removeColumnWidth = (widths: number[], index: number) => {
  const removed = widths[index] ?? 0;
  const next = widths.filter((_, widthIndex) => widthIndex !== index);

  if (next.length === 0) {
    return [];
  }

  const targetIndex = Math.min(index, next.length - 1);
  next[targetIndex] += removed;

  return normalizeColumnWidths(next, next.length);
};

export const adjustColumnBoundary = (widths: number[], boundaryIndex: number, deltaPercent: number) => {
  const next = [...widths];
  const left = next[boundaryIndex];
  const right = next[boundaryIndex + 1];

  if (left === undefined || right === undefined) {
    return widths;
  }

  const pairTotal = left + right;
  const nextLeft = clamp(left + deltaPercent, MIN_COLUMN_WIDTH, pairTotal - MIN_COLUMN_WIDTH);
  next[boundaryIndex] = Number(nextLeft.toFixed(2));
  next[boundaryIndex + 1] = Number((pairTotal - nextLeft).toFixed(2));

  return normalizeColumnWidths(next, next.length);
};
