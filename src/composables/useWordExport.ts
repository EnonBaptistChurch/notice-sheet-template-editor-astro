import { wordStatus, wordStatusError } from '../store';
import { sheet } from '../store/sheet';
import { fontPx } from '../store/fonts';
import { noticePlacement } from '../store/layout';
import { formatAdvanceNoticeDate } from './formatAdvanceNoticeDate';

// ── Fonts ───────────────────────────────────────────────────────────────────
// Word uses these same fonts as the preview. Install them on the computer
// opening the document to prevent Word from substituting a different face.
const DISPLAY_FONT = 'Playfair Display';
const BODY_FONT = 'Crimson Pro';

// ── Tailwind neutral palette used by the preview ────────────────────────────
const C = {
  black: '000000',
  n950: '0A0A0A',
  n900: '171717',
  n800: '262626',
  n700: '404040',
  n600: '525252',
  n500: '737373',
  n400: 'A3A3A3',
  n200: 'E5E5E5',
  rule: 'AAAAAA',
  boxBorder: 'BBBBBB',
  boxFill: 'FAF9F6',
  msgBorder: 'CCCCCC',
};

// px (CSS, 96dpi) → Word units
const hp = (px: number) => Math.max(2, Math.round(px * 1.5));   // half-points
const tw = (px: number) => Math.round(px * 15);                 // twips (dxa)

// ── Page geometry (A4 landscape, matching the print stylesheet) ─────────────
const PAGE_W = 16838, PAGE_H = 11906;
const MARGIN = { top: 397, bottom: 340, left: 454, right: 454 };   // 7mm 8mm 6mm
const USABLE_W = PAGE_W - MARGIN.left - MARGIN.right;              // 15930
const USABLE_H = PAGE_H - MARGIN.top - MARGIN.bottom;              // 11169
const HALF_W = 7512;                                               // content width of each half
const CUT_GAP = USABLE_W - HALF_W * 2;                             // space either side of the cut line
const COL_GAP = tw(12);                                            // gap-3 between the two columns
const COL_W = Math.floor((HALF_W - COL_GAP) / 2);

async function loadPng(url: string): Promise<{ data: Uint8Array; w: number; h: number }> {
  // Word can't show .webp, so redraw the same-origin image via a canvas as PNG.
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load image for Word export: ${url}`));
    image.src = url;
  });
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not prepare an image for Word export.');
  context.drawImage(img, 0, 0);
  const blob: Blob = await new Promise((resolve, reject) =>
    canvas.toBlob(imageBlob => imageBlob ? resolve(imageBlob) : reject(new Error('Could not convert an image for Word export.')), 'image/png')
  );
  return { data: new Uint8Array(await blob.arrayBuffer()), w: img.naturalWidth, h: img.naturalHeight };
}

let measureCtx: CanvasRenderingContext2D | null = null;
/** Width in px of a string in the body font, used to size shrink-to-fit boxes. */
function textWidth(text: string, px: number, opts: { bold?: boolean; italic?: boolean; font?: string } = {}) {
  measureCtx ||= document.createElement('canvas').getContext('2d');
  if (!measureCtx) return text.length * px * 0.55;
  // Measure in the font Word will use (falling back to the preview's fonts), then
  // add a little headroom so a slightly wider font never wraps a one-line label.
  measureCtx.font = `${opts.italic ? 'italic ' : ''}${opts.bold ? 'bold ' : ''}${px}px "${opts.font || BODY_FONT}", Georgia, serif`;
  return measureCtx.measureText(text).width * 1.08;
}

export function useWordExport() {
  function doWord() {
    wordStatus.value = 'Building…';
    wordStatusError.value = false;
    import('docx')
      .then((mod) => runExport(mod))
      .catch((err) => {
        console.error(err);
        wordStatus.value = 'Error: ' + (err?.message || 'could not build the Word file');
        wordStatusError.value = true;
      });
  }

  async function runExport(D: any) {
    const f = fontPx();

    // ── Building blocks ───────────────────────────────────────────────────
    const none = { style: D.BorderStyle.NONE, size: 0, color: 'auto' };
    const noBorders = { top: none, bottom: none, left: none, right: none };
    const noTableBorders = { ...noBorders, insideHorizontal: none, insideVertical: none };

    interface RunOpts { px: number; font?: string; bold?: boolean; italic?: boolean; color?: string }
    const run = (text: string, o: RunOpts, extra: any = {}) =>
      new D.TextRun({
        text,
        font: o.font || BODY_FONT,
        size: hp(o.px),
        bold: !!o.bold,
        italics: !!o.italic,
        color: o.color || C.n900,
        ...extra,
      });

    /** Text with embedded \n turned into Word line breaks. */
    const runsWithBreaks = (text: string, o: RunOpts) =>
      (text || '').split('\n').map((line, i) => run(line, o, i > 0 ? { break: 1 } : {}));

    interface ParaOpts {
      align?: any;
      lh?: number;            // CSS line-height multiplier (exact in Word, so wrapping matches)
      before?: number;        // px
      after?: number;         // px
      indentLeft?: number;    // twips
      hanging?: number;       // twips
      tab?: number;           // twips
      tabRight?: boolean;
      borderBottom?: { size: number; color: string; space?: number };
    }
    const para = (children: any[], pxForLine: number, o: ParaOpts = {}) =>
      new D.Paragraph({
        alignment: o.align ?? D.AlignmentType.LEFT,
        spacing: {
          before: tw(o.before ?? 0),
          after: tw(o.after ?? 0),
          line: Math.round(pxForLine * (o.lh ?? 1.5) * 15),
          lineRule: D.LineRuleType.EXACT,
        },
        indent: o.indentLeft !== undefined ? { left: o.indentLeft, hanging: o.hanging } : undefined,
        tabStops: o.tab ? [{ type: o.tabRight ? D.TabStopType.RIGHT : D.TabStopType.LEFT, position: o.tab }] : undefined,
        border: o.borderBottom
          ? { bottom: { style: D.BorderStyle.SINGLE, size: o.borderBottom.size, color: o.borderBottom.color, space: o.borderBottom.space ?? 0 } }
          : undefined,
        children,
      });

    /** A horizontal rule (the preview's black-rule / thin-rule). */
    const rule = (size: number, color: string, beforePx: number, afterPx: number) =>
      para([run('', { px: 1 })], 1, { lh: 1, before: beforePx, after: afterPx, borderBottom: { size, color } });

    /** Zero-height paragraph that every cell/page must end with after a table. */
    const tail = (spacePx = 0) => para([run('', { px: 1 })], 1, { lh: 1, after: spacePx });

    const cell = (width: number, children: any[], extra: any = {}) =>
      new D.TableCell({
        width: { size: width, type: D.WidthType.DXA },
        borders: noBorders,
        margins: { top: 0, bottom: 0, left: 0, right: 0 },
        verticalAlign: D.VerticalAlign.TOP,
        children,
        ...extra,
      });

    const table = (widths: number[], rows: any[], extra: any = {}) =>
      new D.Table({
        width: { size: widths.reduce((a, b) => a + b, 0), type: D.WidthType.DXA },
        columnWidths: widths,
        layout: D.TableLayoutType.FIXED,
        borders: noTableBorders,
        rows,
        ...extra,
      });

    // ── Pictures for the header ────────────────────────────────────────────
    const [qr, building] = await Promise.all([
      loadPng(new URL('/images/linktree-qr.webp', window.location.origin).href),
      loadPng(new URL('/images/enonOutside-1920.webp', window.location.origin).href),
    ]);
    const IMG_H = 72; // h-18
    const IMG_GAP = 4;
    const pics = [qr, building];
    let picsW = pics.reduce((s, p) => s + (p.w / p.h) * IMG_H, 0) + IMG_GAP * Math.max(0, pics.length - 1);
    const picScale = picsW > 350 ? 350 / picsW : 1;        // max-w-[350px]
    picsW *= picScale;

    // ── Header ─────────────────────────────────────────────────────────────
    function buildHeader() {
      const leftPx = Math.max(
        picsW,
        textWidth(sheet.churchName, f.churchName, { bold: true, font: DISPLAY_FONT }),
        textWidth(sheet.address, f.xsmall),
        textWidth(sheet.website, f.xsmall),
      ) + 4;
      const leftW = Math.min(tw(leftPx), Math.round(HALF_W * 0.55));
      const hGap = COL_GAP;
      const rightW = HALF_W - leftW - hGap;

      const left: any[] = [
        para([run(sheet.churchName, { px: f.churchName, font: DISPLAY_FONT, bold: true, color: C.n900 })], f.churchName, { lh: 1.25 }),
        para([run(sheet.address, { px: f.xsmall, color: C.n400 })], f.xsmall),
        para([run(sheet.website, { px: f.xsmall, color: C.n400 })], f.xsmall),
      ];
      if (pics.length) {
        const kids: any[] = [];
        pics.forEach((p, i) => {
          if (i > 0) kids.push(new D.TextRun({ text: ' ', size: hp(IMG_GAP) }));
          kids.push(new D.ImageRun({
            type: 'png',
            data: p.data,
            transformation: { width: Math.round((p.w / p.h) * IMG_H * picScale), height: Math.round(IMG_H * picScale) },
          }));
        });
        left.push(new D.Paragraph({ spacing: { before: 0, after: 0 }, children: kids }));
      }

      const R = D.AlignmentType.RIGHT;
      const right: any[] = [
        para([run(sheet.date, { px: f.date, font: DISPLAY_FONT, color: C.n800 })], f.date, { align: R, lh: 1.25, before: 2 }),
      ];
      if (sheet.preacherCount >= 1) {
        right.push(para(
          [run(sheet.preacherCount > 1 ? 'Our preachers today are:' : 'Our preacher today is:', { px: f.small, color: C.n500 })],
          f.small, { align: R, before: 2 }
        ));
      }
      right.push(
        para([run(sheet.preacher, { px: f.preacherName, font: DISPLAY_FONT, bold: true, color: C.n900 })], f.preacherName, { align: R, lh: 1.25 }),
        para([run(sheet.times, { px: f.sundayTimes, italic: true, color: C.n500 })], f.sundayTimes, { align: R, before: 2 }),
      );

      const hasMsg = [sheet.morningMessage, sheet.morningMessageBibleReference, sheet.eveningMessage, sheet.eveningMessageBibleReference].some(Boolean);
      if (hasMsg) {
        const msgParas: any[] = [];
        const addMsg = (label: string, msg?: string, ref?: string) => {
          msgParas.push(para([run(label, { px: f.messageBanner, color: C.n900 })], f.messageBanner, { align: R }));
          const kids: any[] = [run(msg || '', { px: f.message, font: DISPLAY_FONT, bold: true })];
          if (ref) kids.push(run(' (' + ref + ')', { px: f.message, font: DISPLAY_FONT, italic: true }));
          msgParas.push(para(kids, f.message, { align: R }));
        };
        addMsg('Morning Message:', sheet.morningMessage, sheet.morningMessageBibleReference);
        if (sheet.eveningMessage || sheet.eveningMessageBibleReference) {
          addMsg('Evening Message:', sheet.eveningMessage, sheet.eveningMessageBibleReference);
        }
        const widest = Math.max(
          textWidth('Evening Message:', f.messageBanner),
          textWidth(`${sheet.morningMessage} (${sheet.morningMessageBibleReference || ''})`, f.message, { bold: true, font: DISPLAY_FONT }),
          textWidth(`${sheet.eveningMessage || ''} (${sheet.eveningMessageBibleReference || ''})`, f.message, { bold: true, font: DISPLAY_FONT }),
        );
        const boxW = Math.min(rightW, tw(widest + 16 + 14));
        const b = { style: D.BorderStyle.SINGLE, size: 4, color: C.msgBorder };
        right.push(new D.Table({
          alignment: D.AlignmentType.RIGHT,
          width: { size: boxW, type: D.WidthType.DXA },
          columnWidths: [boxW],
          layout: D.TableLayoutType.FIXED,
          borders: { top: b, bottom: b, left: b, right: b, insideHorizontal: none, insideVertical: none },
          rows: [new D.TableRow({ children: [
            cell(boxW, msgParas, { borders: { top: b, bottom: b, left: b, right: b }, margins: { top: tw(2), bottom: tw(2), left: tw(8), right: tw(8) } }),
          ] })],
        }));
        right.push(tail());
      }

      return table([leftW, hGap, rightW], [new D.TableRow({ children: [
        cell(leftW, left),
        cell(hGap, [tail()]),
        cell(rightW, right),
      ] })]);
    }

    // ── Notices ────────────────────────────────────────────────────────────
    const noticeParas = (n: any, beforePx: number) => [
      para(
        [run(n.title, { px: f.sectionTitle, font: DISPLAY_FONT, bold: true, color: C.black })],
        f.sectionTitle,
        { before: beforePx, after: 4, borderBottom: { size: 6, color: C.n200, space: 2 } }
      ),
      para(runsWithBreaks(n.body, { px: f.bodyText, color: C.n600 }), f.bodyText),
    ];

    // Same decisions the live preview made (left column / bottom right / doesn't fit).
    const placement = sheet.notices.map((n: any, i: number) =>
      noticePlacement.value[i] ?? (n.hidden ? 'hidden' : 'left')
    );
    const leftNotices = sheet.notices.filter((_: any, i: number) => placement[i] === 'left');
    const rightNotices = sheet.notices.filter((_: any, i: number) => placement[i] === 'right');
    const overflowCount = placement.filter((s: string) => s === 'overflow').length;

    function buildLeftColumn() {
      const kids: any[] = [
        para([run('We welcome you and thank you for coming.', { px: f.welcomeMessage, color: C.n950 })], f.welcomeMessage),
      ];
      leftNotices.forEach((n: any) => kids.push(...noticeParas(n, 8)));
      kids.push(tail());
      return kids;
    }

    // ── Week Ahead box ─────────────────────────────────────────────────────
    function buildWeekBox() {
      const kids: any[] = [];
      kids.push(para([
        run('Week Ahead', { px: f.weekTitle, font: DISPLAY_FONT, bold: true }),
        run('  ', { px: f.weekTitle }),
        run('- God Willing', { px: f.eventDay, italic: true, color: C.n500 }),
      ], Math.max(f.weekTitle, f.eventDay)));

      sheet.days
        .filter((d: any) => d.events.some((e: any) => !e.hidden))
        .forEach((day: any) => {
          kids.push(para([run(day.heading, { px: f.eventDay, bold: true })], f.eventDay, { before: 4 }));
          day.events.filter((e: any) => !e.hidden).forEach((ev: any) => {
            kids.push(para([
              run(ev.time || '', { px: f.eventItem, bold: true, color: C.n700 }),
              run(' ' + (ev.desc || ''), { px: f.eventItem, color: C.n600 }),
            ], f.eventItem, { indentLeft: tw(4) }));
          });
        });

      if (sheet.advanceNotices.length > 0) {
        kids.push(rule(3, C.rule, 26, 2));   // spacer + thin rule with mt-4
        const visible = sheet.advanceNotices.filter((n: any) => !n.hidden);
        if (visible.length) {
          kids.push(para([run('Advanced Notices', { px: f.weekTitle, font: DISPLAY_FONT, bold: true })], f.weekTitle));
          const dateW = tw(Math.max(...visible.map((n: any) => textWidth(formatAdvanceNoticeDate(n.date), f.eventDay, { bold: true }))) + 4);
          visible.forEach((n: any) => {
            kids.push(para([
              run(formatAdvanceNoticeDate(n.date), { px: f.eventDay, bold: true }),
              new D.TextRun({ text: '\t', size: hp(f.eventItem) }),
              run(n.desc, { px: f.eventItem, color: C.n600 }),
            ], Math.max(f.eventDay, f.eventItem), { indentLeft: dateW, hanging: dateW, tab: dateW }));
          });
        }
      }
      kids.push(tail());

      const b = { style: D.BorderStyle.SINGLE, size: 4, color: C.boxBorder };
      return new D.Table({
        width: { size: COL_W, type: D.WidthType.DXA },
        columnWidths: [COL_W],
        layout: D.TableLayoutType.FIXED,
        borders: { top: b, bottom: b, left: b, right: b, insideHorizontal: none, insideVertical: none },
        rows: [new D.TableRow({ cantSplit: false, children: [
          cell(COL_W, kids, {
            borders: { top: b, bottom: b, left: b, right: b },
            shading: { type: D.ShadingType.CLEAR, fill: C.boxFill, color: 'auto' },
            margins: { top: tw(8), bottom: tw(4), left: tw(8), right: tw(8) },
          }),
        ] })],
      });
    }

    function buildRightColumn() {
      const kids: any[] = [buildWeekBox()];
      rightNotices.forEach((n: any) => kids.push(...noticeParas(n, 8)));
      kids.push(tail());
      return kids;
    }

    // ── One half of the sheet (the page holds two identical halves) ─────────
    function buildHalf() {
      const verseKids: any[] = [];
      (sheet.verseText || '').split('\n').forEach((line: string, i: number) => {
        verseKids.push(run(line, { px: f.bodyText, font: DISPLAY_FONT, italic: true, color: C.n800 }, i > 0 ? { break: 1 } : {}));
      });

      return [
        buildHeader(),
        rule(9, C.black, 6, 4),
        para(verseKids, f.bodyText, { lh: 1.625 }),
        para([run(sheet.verseRef, { px: f.xsmall, italic: true, color: C.n500 })], f.xsmall, { align: D.AlignmentType.RIGHT }),
        rule(3, C.rule, 2, 3),
        table([COL_W, COL_GAP, COL_W], [new D.TableRow({ children: [
          cell(COL_W, buildLeftColumn()),
          cell(COL_GAP, [tail()]),
          cell(COL_W, buildRightColumn()),
        ] })]),
        tail(),
      ];
    }

    // ── Page 2: sermon titles + texts with ruled lines for notes ───────────
    function buildNotesHalf() {
      const sermons: { label: string; title?: string; ref?: string }[] = [];
      if (sheet.morningMessage || sheet.morningMessageBibleReference)
        sermons.push({ label: 'Morning Message', title: sheet.morningMessage, ref: sheet.morningMessageBibleReference });
      if (sheet.eveningMessage || sheet.eveningMessageBibleReference)
        sermons.push({ label: 'Evening Message', title: sheet.eveningMessage, ref: sheet.eveningMessageBibleReference });
      if (!sermons.length) sermons.push({ label: 'Sermon Notes' });

      const LINE_PX = 28;
      const headerTw = tw(f.churchName * 1.25 + 12);
      const perSection = (USABLE_H - 200 - headerTw) / sermons.length;
      const lineBorder = { style: D.BorderStyle.SINGLE, size: 4, color: 'CFCFCF' };

      const kids: any[] = [
        para(
          [
            run(sheet.churchName, { px: f.churchName, font: DISPLAY_FONT, bold: true }),
            new D.TextRun({ text: '\t', size: hp(f.date) }),
            run(sheet.date, { px: f.date, font: DISPLAY_FONT, color: C.n800 }),
          ],
          f.churchName,
          { lh: 1.25, tab: HALF_W, tabRight: true }
        ),
        rule(9, C.black, 6, 4),
      ];
      sermons.forEach((m, i) => {
        kids.push(para([run(m.label, { px: f.small, color: C.n500 })], f.small, { before: i > 0 ? 8 : 0 }));
        const titleKids: any[] = [];
        if (m.title) titleKids.push(run(m.title, { px: f.sectionTitle, font: DISPLAY_FONT, bold: true }));
        if (m.ref) titleKids.push(run((m.title ? '  ' : '') + '(' + m.ref + ')', { px: f.bodyText, font: DISPLAY_FONT, italic: true, color: C.n700 }));
        if (titleKids.length) kids.push(para(titleKids, f.sectionTitle));
        const used = tw(f.small * 1.5 + (titleKids.length ? f.sectionTitle * 1.5 : 0) + (i > 0 ? 8 : 0));
        const rows = Math.max(3, Math.floor((perSection - used) / tw(LINE_PX)) - 1);
        kids.push(table([HALF_W],
          Array.from({ length: rows }, () => new D.TableRow({
            height: { value: tw(LINE_PX), rule: D.HeightRule.EXACT },
            children: [cell(HALF_W, [tail()], { borders: { ...noBorders, bottom: lineBorder } })],
          }))
        ));
        kids.push(tail());
      });
      return kids;
    }

    // ── Page: [half] [dashed cut line] [half] ──────────────────────────────
    const dash = { style: D.BorderStyle.DASHED, size: 6, color: C.rule };
    const cutHalf = Math.floor(CUT_GAP / 2);
    const widths = [HALF_W, cutHalf, CUT_GAP - cutHalf, HALF_W];
    const rowHeight = USABLE_H - 120; // leave room for the one paragraph Word always puts after a table

    const pageProps = {
      page: {
        size: { width: PAGE_H, height: PAGE_W, orientation: D.PageOrientation.LANDSCAPE },
        margin: MARGIN,
      },
    };

    const doc = new D.Document({
      creator: 'Notice Sheet Editor',
      title: 'Notice sheet ' + sheet.date,
      styles: { default: { document: { run: { font: BODY_FONT, size: hp(f.bodyText) } } } },
      sections: [{
        properties: pageProps,
        children: [
          table(widths, [new D.TableRow({
            height: { value: rowHeight, rule: D.HeightRule.ATLEAST },
            children: [
              cell(widths[0], buildHalf()),
              cell(widths[1], [tail()], { borders: { ...noBorders, right: dash } }),
              cell(widths[2], [tail()]),
              cell(widths[3], buildHalf()),
            ],
          })]),
          // The unavoidable paragraph after the table: make it too small to spill onto a 2nd page.
          tail(),
        ],
      }, {
        properties: pageProps,
        children: [
          table(widths, [new D.TableRow({
            height: { value: rowHeight, rule: D.HeightRule.ATLEAST },
            children: [
              cell(widths[0], buildNotesHalf()),
              cell(widths[1], [tail()], { borders: { ...noBorders, right: dash } }),
              cell(widths[2], [tail()]),
              cell(widths[3], buildNotesHalf()),
            ],
          })]),
          tail(),
        ],
      }],
    });

    const blob: Blob = await D.Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'notice_sheet_' + sheet.date.replace(/\s+/g, '_') + '.docx';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    wordStatus.value = overflowCount
      ? `Downloaded — ${overflowCount} notice${overflowCount > 1 ? 's' : ''} didn't fit and ${overflowCount > 1 ? 'were' : 'was'} left out`
      : 'Downloaded!';
    wordStatusError.value = overflowCount > 0;
    setTimeout(() => { wordStatus.value = ''; }, overflowCount ? 8000 : 3000);
  }

  return { doWord };
}
