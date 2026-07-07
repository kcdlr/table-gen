import type { TableProject } from './types';

const columnWidthMap: Record<number, number[]> = {
  2: [58, 42],
  3: [44, 34, 22],
  4: [40, 25, 20, 15],
  5: [34, 22, 18, 14, 12],
};

export const getColumnWidths = (count: number) =>
  columnWidthMap[count] ?? Array.from({ length: count }, () => 100 / count);

export const getPreviewMetrics = (project: TableProject) => {
  const rowCount = project.rows.length;
  const columnCount = project.columns.length;
  const rowGap = rowCount <= 8 ? 8 : rowCount <= 14 ? 5 : 3;
  const headerHeight = rowCount <= 10 ? 54 : 46;
  const tableTop = rowCount <= 10 ? 26 : 18;
  const availableBodyHeight = 932 - 76 - 81 - tableTop - headerHeight - rowGap * rowCount;
  const rowHeight = rowCount <= 6 ? 88 : Math.max(28, Math.floor(availableBodyHeight / rowCount));
  const density = rowCount <= 6 ? 1 : rowCount <= 12 ? 0.86 : 0.72;
  const titleFontSize = project.title.length > 34 ? 36 : project.title.length > 24 ? 44 : 54;
  const badgeFontSize = project.badge.length > 14 ? 22 : project.badge.length > 10 ? 25 : 29;
  const primaryFont = rowCount <= 6 ? 31 : Math.max(15, Math.min(28, Math.floor(rowHeight * 0.45 * density)));
  const bodyFont = rowCount <= 6 ? 26 : Math.max(14, Math.min(25, Math.floor(rowHeight * 0.4 * density)));
  const dateFont = rowCount <= 6 ? 25 : Math.max(13, Math.min(24, Math.floor(rowHeight * 0.38 * density)));
  const cellPaddingX = columnCount >= 5 ? 14 : columnCount === 4 ? 18 : 22;
  const cellPaddingY = rowHeight >= 70 ? 18 : rowHeight >= 48 ? 10 : 5;
  const lineClamp = rowHeight >= 70 ? 2 : 1;

  return {
    rowGap,
    headerHeight,
    tableTop,
    rowHeight,
    titleFontSize,
    badgeFontSize,
    primaryFont,
    bodyFont,
    dateFont,
    cellPaddingX,
    cellPaddingY,
    lineClamp,
  };
};
