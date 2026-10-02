import { wordStatus, wordStatusError } from '../store';
import { sheet } from '../store/sheet'

export function useWordExport() {
  function doWord() {
    import('docx').then((mod) => runExport(mod)).catch(() => {
      wordStatus.value = 'docx library not available';
      wordStatusError.value = true;
    });
  }

  function runExport(D: any) {
    wordStatus.value = 'Building…';
    wordStatusError.value = false;

    try {
      const grn = '2C6B2C', muted = '555555', light = '888888', ink = '111111';
      const nb = { style: D.BorderStyle.NONE, size: 0, color: 'ffffff' };
      const noBorders = { top: nb, bottom: nb, left: nb, right: nb };

      function p(text: string, opts: any = {}) {
        return new D.Paragraph({
          alignment: opts.align || D.AlignmentType.LEFT,
          spacing: { before: opts.before || 0, after: opts.after || 60 },
          border: opts.borderBottom
            ? { bottom: { style: D.BorderStyle.SINGLE, size: opts.borderBottom, color: opts.borderColor || grn } }
            : undefined,
          indent: opts.indent ? { left: opts.indent } : undefined,
          children: [new D.TextRun({
            text: text || '',
            bold: opts.bold || false,
            italics: opts.italic || false,
            size: opts.size || 18,
            color: opts.color || ink,
            font: opts.font || 'Cambria',
          })],
        });
      }

      // ── Header + verse + notices (LEFT column of each half) ──
      function buildHeaderAndNotices() {
        const children: any[] = [];

        children.push(p(sheet.churchName, { align: D.AlignmentType.CENTER, bold: true, size: 28, color: grn, after: 40 }));
        children.push(p(sheet.date,       { align: D.AlignmentType.CENTER, bold: true, size: 22, color: '222222', after: 30 }));
        children.push(p('Our preacher today is', { align: D.AlignmentType.CENTER, size: 15, color: muted, after: 20 }));
        children.push(p(sheet.preacher,   { align: D.AlignmentType.CENTER, bold: true, size: 20, after: 20 }));
        children.push(p(sheet.times,      { align: D.AlignmentType.CENTER, size: 14, italic: true, color: light, after: 20 }));
        children.push(p(sheet.address + '  |  ' + sheet.website, { align: D.AlignmentType.CENTER, size: 13, color: light, after: 40 }));

        // Green rule
        children.push(new D.Paragraph({
          spacing: { before: 40, after: 60 },
          border: { bottom: { style: D.BorderStyle.SINGLE, size: 12, color: grn } },
          children: [],
        }));

        children.push(p('We welcome you and thank you for coming.', { align: D.AlignmentType.CENTER, italic: true, size: 16, color: muted, after: 60 }));

        // Verse
        const verseLines = sheet.verseText.split('\n');
        verseLines.forEach((line: string, i: number) => {
          children.push(new D.Paragraph({
            indent: { left: 180 },
            spacing: { before: 0, after: i < verseLines.length - 1 ? 20 : 0 },
            border: { left: { style: D.BorderStyle.SINGLE, size: 14, color: grn, space: 8 } },
            children: [new D.TextRun({ text: line, italics: true, size: 17, color: '222222', font: 'Cambria' })],
          }));
        });
        children.push(p(sheet.verseRef, { align: D.AlignmentType.RIGHT, italic: true, size: 14, color: light, before: 20, after: 60 }));

        // Thin rule
        children.push(new D.Paragraph({
          spacing: { before: 0, after: 60 },
          border: { bottom: { style: D.BorderStyle.SINGLE, size: 4, color: 'aaaaaa' } },
          children: [],
        }));

        // Notices
        sheet.notices.forEach((n: any) => {
          children.push(p(n.title, { bold: true, size: 16, color: grn, after: 30, borderBottom: 4, borderColor: 'dddddd' }));
          children.push(p(n.body,  { size: 15, color: '444444', after: 80 }));
        });

        return children;
      }

      // ── Week ahead (RIGHT column of each half) ──
      function buildWeekAhead() {
        const children: any[] = [];
        children.push(p('THE WEEK AHEAD', { align: D.AlignmentType.CENTER, bold: true, size: 18, after: 20 }));
        children.push(p('God Willing',    { align: D.AlignmentType.CENTER, italic: true, size: 13, color: light, after: 60 }));
        sheet.days.forEach((day: any) => {
          children.push(p(day.heading, { bold: true, size: 15, after: 20, before: 60 }));
          day.events.forEach((ev: any) => {
            children.push(new D.Paragraph({
              indent: { left: 120 },
              spacing: { before: 0, after: 24 },
              children: [
                new D.TextRun({ text: (ev.time || '') + ' ', bold: true, size: 14, color: '333333', font: 'Cambria' }),
                new D.TextRun({ text: ev.desc || '', size: 14, color: muted, font: 'Cambria' }),
              ],
            }));
          });
        });
        return children;
      }

      const weekBoxBorder = { style: D.BorderStyle.SINGLE, size: 6, color: 'bbbbbb' };
      const weekBoxBorders = { top: weekBoxBorder, bottom: weekBoxBorder, left: weekBoxBorder, right: weekBoxBorder };

      // ── Each page half: [notices col] [gap] [week ahead box col] ──
      function makeHalfTable() {
        return new D.Table({
          width: { size: 7600, type: D.WidthType.DXA },
          columnWidths: [4200, 160, 3240],
          borders: { top: nb, bottom: nb, left: nb, right: nb, insideH: nb, insideV: nb },
          rows: [new D.TableRow({ children: [

            // LEFT: header + verse + notices
            new D.TableCell({
              width: { size: 4200, type: D.WidthType.DXA },
              borders: noBorders,
              margins: { top: 0, bottom: 0, left: 0, right: 100 },
              verticalAlign: D.VerticalAlign.TOP,
              children: buildHeaderAndNotices(),
            }),

            // GAP
            new D.TableCell({
              width: { size: 160, type: D.WidthType.DXA },
              borders: noBorders,
              children: [new D.Paragraph({ children: [] })],
            }),

            // RIGHT: week ahead box
            new D.TableCell({
              width: { size: 3240, type: D.WidthType.DXA },
              borders: noBorders,
              margins: { top: 0, bottom: 0, left: 0, right: 0 },
              verticalAlign: D.VerticalAlign.TOP,
              children: [
                new D.Table({
                  width: { size: 3240, type: D.WidthType.DXA },
                  columnWidths: [3240],
                  borders: {
                    top: weekBoxBorder, bottom: weekBoxBorder,
                    left: weekBoxBorder, right: weekBoxBorder,
                    insideH: nb, insideV: nb,
                  },
                  rows: [new D.TableRow({ children: [
                    new D.TableCell({
                      width: { size: 3240, type: D.WidthType.DXA },
                      borders: weekBoxBorders,
                      margins: { top: 100, bottom: 100, left: 120, right: 120 },
                      children: buildWeekAhead(),
                    }),
                  ]})]
                }),
              ],
            }),

          ]})]
        });
      }

      // ── Outer page table: [left half] [dashed divider] [right half] ──
      const dashBorder = { style: D.BorderStyle.DASHED, size: 6, color: '999999' };
      const doc = new D.Document({
        sections: [{
          properties: {
            page: {
              size: { width: 16838, height: 11906, orient: 'landscape' },
              margin: { top: 454, bottom: 340, left: 454, right: 454 },
            },
          },
          children: [
            new D.Table({
              width: { size: 15930, type: D.WidthType.DXA },
              columnWidths: [7600, 330, 7600],
              borders: { top: nb, bottom: nb, left: nb, right: nb, insideH: nb, insideV: nb },
              rows: [new D.TableRow({ children: [
                new D.TableCell({ width: { size: 7600, type: D.WidthType.DXA }, borders: noBorders, verticalAlign: D.VerticalAlign.TOP, children: [makeHalfTable()] }),
                new D.TableCell({ width: { size: 330,  type: D.WidthType.DXA }, borders: { top: nb, bottom: nb, left: dashBorder, right: dashBorder }, verticalAlign: D.VerticalAlign.TOP, children: [new D.Paragraph({ children: [] })] }),
                new D.TableCell({ width: { size: 7600, type: D.WidthType.DXA }, borders: noBorders, verticalAlign: D.VerticalAlign.TOP, children: [makeHalfTable()] }),
              ]})]
            }),
          ],
        }],
      });

      D.Packer.toBlob(doc).then((blob: Blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'notice_sheet_' + sheet.date.replace(/\s+/g, '_') + '.docx';
        a.click();
        URL.revokeObjectURL(url);
        wordStatus.value = 'Downloaded!';
        wordStatusError.value = false;
        setTimeout(() => { wordStatus.value = ''; }, 3000);
      });

    } catch (err: any) {
      wordStatus.value = 'Error: ' + err.message;
      wordStatusError.value = true;
      console.error(err);
    }
  }

  return { doWord };
}