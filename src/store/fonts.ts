import { ref, computed } from 'vue';
export const fontScale = ref(1);

// [factor in cqw, min px, max px]
const spec = {
  churchName:     [1.55, 9,  28],
  date:           [1.25, 10, 22],
  preacherName:   [1.1,  10, 20],
  sundayTimes:    [1.0,  15, 20],
  small:          [0.85, 13, 15],
  xsmall:         [0.72, 12, 13],
  welcomeMessage: [0.82, 14, 16],
  bodyText:       [0.72, 12, 14],
  sectionTitle:   [1.25, 12, 15],
  weekTitle:      [1.25, 10, 18],
  eventDay:       [1.25, 12, 14],
  eventItem:      [1.2,  12, 13],
  messageBanner:  [1.05, 10, 20],
  message:        [0.95, 10, 20],
} as const;

type FontKey = keyof typeof spec;

export const fontSizes = computed(() => {
  const out = {} as Record<FontKey, string>;
  for (const k of Object.keys(spec) as FontKey[]) {
    const [f, min, max] = spec[k];
    out[k] = `clamp(${min}px, ${(f * fontScale.value).toFixed(3)}cqw, ${max}px)`;
  }
  return out;
});

/** Width of the A4-landscape sheet in CSS px (297mm @ 96dpi). 1cqw = this / 100. */
export const SHEET_WIDTH_PX = 1122;

/** The same sizes as `fontSizes`, resolved to plain px numbers (used by the Word export). */
export function fontPx(): Record<FontKey, number> {
  const out = {} as Record<FontKey, number>;
  for (const k of Object.keys(spec) as FontKey[]) {
    const [f, min, max] = spec[k];
    const px = f * fontScale.value * (SHEET_WIDTH_PX / 100);
    out[k] = Math.min(max, Math.max(min, px));
  }
  return out;
}
