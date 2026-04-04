import { reactive, ref, computed } from 'vue';
import type { Sheet } from './types';
import { defaultSheet } from './defaultSheet';

export type { Sheet, SheetDay, SheetEvent, SheetNotice } from './types';

export const sheet = reactive<Sheet>({
  ...defaultSheet,
  days:    defaultSheet.days.map(d => ({ ...d, events: d.events.map(e => ({ ...e })) })),
  notices: defaultSheet.notices.map(n => ({ ...n })),
});

export const wordStatus      = ref('');
export const wordStatusError = ref(false);

export const fontScale = ref(1);

export const fontSizes = computed(() => ({
  churchName:   `clamp(9px,  ${(1.55 * fontScale.value).toFixed(3)}cqw, 28px)`,
  date:         `clamp(10px,  ${(1.25 * fontScale.value).toFixed(3)}cqw, 22px)`,
  preacherName: `clamp(10px,  ${(1.1  * fontScale.value).toFixed(3)}cqw, 20px)`,
  sundayTimes:  `clamp(15px,  ${(1.0  * fontScale.value).toFixed(3)}cqw, 20px)`,
  small:        `clamp(13px,  ${(0.85 * fontScale.value).toFixed(3)}cqw, 15px)`,
  xsmall:       `clamp(12px,  ${(0.72 * fontScale.value).toFixed(3)}cqw, 13px)`,
  welcomeMessage:`clamp(14px,  ${(0.82 * fontScale.value).toFixed(3)}cqw, 16px)`,
  bodyText:     `clamp(14px,  ${(0.82 * fontScale.value).toFixed(3)}cqw, 14px)`,
  sectionTitle: `clamp(12px,  ${(0.85 * fontScale.value).toFixed(3)}cqw, 15px)`,
  weekTitle:    `clamp(10px,  ${(1.0  * fontScale.value).toFixed(3)}cqw, 18px)`,
  eventDay:     `clamp(12px,  ${(0.8  * fontScale.value).toFixed(3)}cqw, 14px)`,
  eventItem:    `clamp(12px,  ${(0.72 * fontScale.value).toFixed(3)}cqw, 13px)`,
}));