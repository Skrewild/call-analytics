import ExcelJS from 'exceljs';
import type { Call } from '../data/types';
import { decide } from './metrics';

export async function exportCalls(calls: Call[], threshold: number) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Calls');
  sheet.addRow(['ID', 'Phone', 'Started', 'Duration, s', 'Channel', 'Centroid, Hz', 'Rolloff, Hz', 'Flatness', 'Score', 'Decision']);
  for (const call of calls) {
    sheet.addRow([
      call.id, call.phone, new Date(call.startedAt), call.duration, call.channel,
      call.centroid, call.rolloff, call.flatness, call.score, decide(call.score, threshold),
    ]);
  }
  const url = URL.createObjectURL(new Blob([await workbook.xlsx.writeBuffer()]));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'calls.xlsx';
  link.click();
  URL.revokeObjectURL(url);
}
