import { ref } from 'vue';

/** Where a notice ended up on the sheet. */
export type NoticeSlot = 'left' | 'right' | 'hidden' | 'overflow';

/**
 * Placement of every notice (same index as `sheet.notices`), worked out by the
 * live preview from real measured heights. The Word export reuses it so both
 * outputs put each notice in the same place.
 */
export const noticePlacement = ref<NoticeSlot[]>([]);
