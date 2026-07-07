import { forwardRef } from 'react';
import type { CSSProperties } from 'react';
import type { TableProject } from './types';
import { getToneStyles } from './colorTone';
import { getColumnWidths, getPreviewMetrics } from './previewMetrics';

type TablePreviewProps = {
  project: TableProject;
};

export const TablePreview = forwardRef<HTMLDivElement, TablePreviewProps>(({ project }, ref) => {
  const metrics = getPreviewMetrics(project);
  const columnWidths = getColumnWidths(project.columns.length);
  const toneStyles = getToneStyles(project);

  return (
    <div
      ref={ref}
      className={`export-canvas preset-${project.preset}`}
      style={
        {
          '--row-gap': `${metrics.rowGap}px`,
          '--head-height': `${metrics.headerHeight}px`,
          '--table-top': `${metrics.tableTop}px`,
          '--row-height': `${metrics.rowHeight}px`,
          '--title-font': `${metrics.titleFontSize}px`,
          '--badge-font': `${metrics.badgeFontSize}px`,
          '--primary-font': `${metrics.primaryFont}px`,
          '--body-font': `${metrics.bodyFont}px`,
          '--date-font': `${metrics.dateFont}px`,
          '--cell-pad-x': `${metrics.cellPaddingX}px`,
          '--cell-pad-y': `${metrics.cellPaddingY}px`,
          '--line-clamp': metrics.lineClamp,
          ...toneStyles,
        } as CSSProperties
      }
    >
      <section className="series-table">
        <div className="table-title">
          <span className="table-badge">{project.badge}</span>
          <h1>{project.title}</h1>
        </div>
        <table>
          <colgroup>
            {columnWidths.map((width, index) => (
              <col key={`${width}-${index}`} style={{ width: `${width}%` }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              {project.columns.map((column, index) => (
                <th key={`column-${index}`}>
                  <span>{column}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {project.rows.map((row, rowIndex) => (
              <tr key={`row-${rowIndex}`}>
                {row.map((cell, cellIndex) => (
                  <td key={`cell-${rowIndex}-${cellIndex}`}>
                    <span className="cell-content">{cell}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
});

TablePreview.displayName = 'TablePreview';
