import { useEffect, useRef, useState, type ChangeEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { toPng } from 'html-to-image';
import {
  Download,
  FileDown,
  FileUp,
  ImageDown,
  PanelLeft,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { adjustColumnBoundary, addColumnWidth, getDefaultColumnWidths, removeColumnWidth } from './columnWidths';
import { defaultProject, presets } from './data';
import { downloadBlob, downloadJson, makeSafeFileName } from './export';
import { normalizeProject, parseProjectFile, resizeRowsForColumns } from './project';
import { TablePreview } from './TablePreview';
import { MAX_COLUMNS, MAX_ROWS, MIN_COLUMNS, MIN_ROWS, type PresetId, type TableProject } from './types';
import { usePreviewScale } from './usePreviewScale';

const DRAFT_KEY = 'table-studio-draft-v4';

const toneControls = [
  { key: 'lightness', label: '明度', min: -30, max: 30, unit: '%' },
  { key: 'chroma', label: '彩度', min: -50, max: 50, unit: '%' },
  { key: 'hue', label: '色相', min: -180, max: 180, unit: 'deg' },
] as const;

export const App = () => {
  const [project, setProject] = useState<TableProject>(() => {
    const saved = window.localStorage.getItem(DRAFT_KEY);

    if (!saved) {
      return defaultProject;
    }

    try {
      return parseProjectFile(saved);
    } catch {
      return defaultProject;
    }
  });
  const [status, setStatus] = useState('下書きはブラウザに自動保存されます。');
  const [isExporting, setIsExporting] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const previewShellRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scale = usePreviewScale(previewShellRef);

  useEffect(() => {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ version: 1, project: normalizeProject(project) }));
  }, [project]);

  const updateProject = (updater: (current: TableProject) => TableProject) => {
    setProject((current) => normalizeProject(updater(current)));
  };

  const updateCell = (rowIndex: number, columnIndex: number, value: string) => {
    updateProject((current) => ({
      ...current,
      rows: current.rows.map((row, index) =>
        index === rowIndex ? row.map((cell, cellIndex) => (cellIndex === columnIndex ? value : cell)) : row,
      ),
    }));
  };

  const addRow = () => {
    updateProject((current) => ({
      ...current,
      rows:
        current.rows.length >= MAX_ROWS
          ? current.rows
          : [...current.rows, Array.from({ length: current.columns.length }, () => '')],
    }));
  };

  const removeRow = (rowIndex: number) => {
    updateProject((current) => ({
      ...current,
      rows: current.rows.length <= MIN_ROWS ? current.rows : current.rows.filter((_, index) => index !== rowIndex),
    }));
  };

  const addColumn = () => {
    updateProject((current) => {
      if (current.columns.length >= MAX_COLUMNS) {
        return current;
      }

      const nextColumns = [...current.columns, `列 ${current.columns.length + 1}`];
      return {
        ...current,
        columns: nextColumns,
        columnWidths: addColumnWidth(current.columnWidths),
        rows: resizeRowsForColumns(current.rows, nextColumns.length),
      };
    });
  };

  const removeColumn = (columnIndex: number) => {
    updateProject((current) => {
      if (current.columns.length <= MIN_COLUMNS) {
        return current;
      }

      const nextColumns = current.columns.filter((_, index) => index !== columnIndex);
      return {
        ...current,
        columns: nextColumns,
        columnWidths: removeColumnWidth(current.columnWidths, columnIndex),
        rows: current.rows.map((row) => row.filter((_, index) => index !== columnIndex)),
      };
    });
  };

  const resetColumnWidths = () => {
    updateProject((current) => ({
      ...current,
      columnWidths: getDefaultColumnWidths(current.columns.length),
    }));
  };

  const startColumnResize = (event: ReactPointerEvent<HTMLButtonElement>, boundaryIndex: number) => {
    event.preventDefault();
    const table = event.currentTarget.closest('table');
    const tableWidth = table?.getBoundingClientRect().width ?? 0;
    const startX = event.clientX;
    const startWidths = project.columnWidths;

    if (tableWidth <= 0) {
      return;
    }

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const deltaPercent = ((moveEvent.clientX - startX) / tableWidth) * 100;
      const columnWidths = adjustColumnBoundary(startWidths, boundaryIndex, deltaPercent);
      setProject((current) => normalizeProject({ ...current, columnWidths }));
    };

    const handlePointerUp = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      setStatus('列幅を更新しました。');
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp, { once: true });
  };

  const updateTone = (key: (typeof toneControls)[number]['key'], value: number) => {
    updateProject((current) => ({
      ...current,
      tone: {
        ...current.tone,
        [key]: value,
      },
    }));
  };

  const resetTone = () => {
    updateProject((current) => ({
      ...current,
      tone: {
        lightness: 0,
        chroma: 0,
        hue: 0,
      },
    }));
  };

  const importJson = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) {
      return;
    }

    try {
      const text = await file.text();
      setProject(parseProjectFile(text));
      setStatus(`${file.name} を読み込みました。`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'JSONを読み込めませんでした。');
    }
  };

  const resetProject = () => {
    setProject(defaultProject);
    setStatus('初期サンプルへ戻しました。');
  };

  const exportPng = async () => {
    if (!previewRef.current) {
      return;
    }

    setIsExporting(true);
    setStatus('PNGを書き出しています...');

    try {
      await document.fonts.ready;
      const dataUrl = await toPng(previewRef.current, {
        width: 1920,
        height: 1080,
        pixelRatio: 1,
        cacheBust: true,
        backgroundColor: 'transparent',
      });
      const response = await fetch(dataUrl);
      const blob = await response.blob();
      downloadBlob(blob, `${makeSafeFileName(project.title, 'table')}.png`);
      setStatus('1920x1080のPNGを書き出しました。');
    } catch {
      setStatus('PNGを書き出せませんでした。ブラウザを更新して再試行してください。');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <main className="app-shell">
      <aside className="editor-panel" aria-label="表の編集">
        <header className="editor-header">
          <div>
            <p className="eyebrow">Table Studio</p>
            <h1>表画像を作成</h1>
          </div>
          <Sparkles aria-hidden="true" />
        </header>

        <section className="field-section">
          <label>
            <span>タイトル</span>
            <input
              value={project.title}
              onChange={(event) => updateProject((current) => ({ ...current, title: event.target.value }))}
            />
          </label>
          <label>
            <span>ラベル</span>
            <input
              value={project.badge}
              onChange={(event) => updateProject((current) => ({ ...current, badge: event.target.value }))}
            />
          </label>
          <label>
            <span>デザイン</span>
            <select
              value={project.preset}
              onChange={(event) =>
                updateProject((current) => ({ ...current, preset: event.target.value as PresetId }))
              }
            >
              {presets.map((preset) => (
                <option value={preset.id} key={preset.id}>
                  {preset.name}
                </option>
              ))}
            </select>
          </label>
          <p className="preset-note">{presets.find((preset) => preset.id === project.preset)?.description}</p>
        </section>

        <section className="field-section">
          <div className="section-title">
            <span>全体の色調</span>
            <button className="text-button" onClick={resetTone}>
              0に戻す
            </button>
          </div>
          <div className="tone-editor">
            {toneControls.map((control) => (
              <label className="range-field" key={control.key}>
                <span>
                  {control.label}
                  <strong>
                    {project.tone[control.key]}
                    {control.unit}
                  </strong>
                </span>
                <input
                  type="range"
                  min={control.min}
                  max={control.max}
                  value={project.tone[control.key]}
                  onChange={(event) => updateTone(control.key, Number(event.target.value))}
                />
              </label>
            ))}
          </div>
          <p className="preset-note">LCHの明度・彩度・色相に相当する全体補正として、出力画像にも反映されます。</p>
        </section>

        <section className="field-section">
          <div className="section-title">
            <span>列</span>
            <div className="compact-actions">
              <button className="text-button" onClick={resetColumnWidths}>
                幅を戻す
              </button>
              <button className="icon-button" onClick={addColumn} disabled={project.columns.length >= MAX_COLUMNS} title="列を追加">
                <Plus size={18} />
              </button>
            </div>
          </div>
          <div className="column-editor">
            {project.columns.map((column, index) => (
              <div className="inline-row" key={`column-input-${index}`}>
                <input
                  value={column}
                  onChange={(event) =>
                    updateProject((current) => ({
                      ...current,
                      columns: current.columns.map((item, itemIndex) =>
                        itemIndex === index ? event.target.value : item,
                      ),
                    }))
                  }
                />
                <span className="width-chip">{project.columnWidths[index].toFixed(0)}%</span>
                <button
                  className="icon-button danger"
                  onClick={() => removeColumn(index)}
                  disabled={project.columns.length <= MIN_COLUMNS}
                  title="列を削除"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="field-section grow">
          <div className="section-title">
            <span>データ</span>
            <button className="icon-button" onClick={addRow} disabled={project.rows.length >= MAX_ROWS} title="行を追加">
              <Plus size={18} />
            </button>
          </div>
          <div className="sheet-wrap">
            <table className="sheet-table">
              <colgroup>
                {project.columnWidths.map((width, index) => (
                  <col key={`sheet-col-${index}`} style={{ width: `${width}%` }} />
                ))}
                <col className="sheet-action-col" />
              </colgroup>
              <thead>
                <tr>
                  {project.columns.map((column, index) => (
                    <th key={`sheet-head-${index}`}>
                      <span>{column}</span>
                      {index < project.columns.length - 1 ? (
                        <button
                          className="resize-handle"
                          onPointerDown={(event) => startColumnResize(event, index)}
                          title="列幅をドラッグで変更"
                          aria-label={`${column} の右端をドラッグして列幅を変更`}
                        />
                      ) : null}
                    </th>
                  ))}
                  <th aria-label="操作" />
                </tr>
              </thead>
              <tbody>
                {project.rows.map((row, rowIndex) => (
                  <tr key={`sheet-row-${rowIndex}`}>
                    {row.map((cell, columnIndex) => (
                      <td key={`sheet-cell-${rowIndex}-${columnIndex}`}>
                        <textarea
                          value={cell}
                          onChange={(event) => updateCell(rowIndex, columnIndex, event.target.value)}
                          rows={2}
                        />
                      </td>
                    ))}
                    <td>
                      <button
                        className="icon-button danger"
                        onClick={() => removeRow(rowIndex)}
                        disabled={project.rows.length <= MIN_ROWS}
                        title="行を削除"
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </aside>

      <section className="workspace">
        <header className="toolbar">
          <div className="toolbar-title">
            <PanelLeft size={20} />
            <span>{project.rows.length}行 / {project.columns.length}列</span>
          </div>
          <div className="toolbar-actions">
            <button onClick={() => downloadJson(project)}>
              <FileDown size={18} />
              JSON保存
            </button>
            <button onClick={() => fileInputRef.current?.click()}>
              <FileUp size={18} />
              JSON読込
            </button>
            <button onClick={resetProject}>
              <RotateCcw size={18} />
              初期化
            </button>
            <button className="primary-action" onClick={exportPng} disabled={isExporting}>
              {isExporting ? <Download size={18} /> : <ImageDown size={18} />}
              PNG保存
            </button>
          </div>
          <input ref={fileInputRef} className="hidden-file" type="file" accept="application/json,.json" onChange={importJson} />
        </header>

        <div className="preview-shell" ref={previewShellRef}>
          <div
            className="scaled-preview"
            style={{ width: 1920 * scale, height: 1080 * scale }}
          >
            <div style={{ transform: `scale(${scale})` }}>
              <TablePreview project={project} ref={previewRef} />
            </div>
          </div>
        </div>

        <footer className="status-bar">{status}</footer>
      </section>
    </main>
  );
};
