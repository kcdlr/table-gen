import type { TableProject } from './types';
import { toProjectFile } from './project';

export const makeSafeFileName = (value: string, fallback: string) => {
  const compact = value
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return compact || fallback;
};

export const downloadBlob = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = 'noopener';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
};

export const downloadJson = (project: TableProject) => {
  const fileName = `${makeSafeFileName(project.title, 'table-project')}.json`;
  const json = JSON.stringify(toProjectFile(project), null, 2);
  downloadBlob(new Blob([json], { type: 'application/json;charset=utf-8' }), fileName);
};
