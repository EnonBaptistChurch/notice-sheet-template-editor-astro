<script setup lang="ts">
import { computed, ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import type { Sheet } from '../store';
import { fontSizes, fontScale } from '../store/fonts';
import { noticePlacement, type NoticeSlot } from '../store/layout';
import { formatAdvanceNoticeDate } from '../composables/formatAdvanceNoticeDate';
import Header from './NoticeSheetContent/header.vue';
import NoticeBlock from './NoticeSheetContent/NoticeBlock.vue';

const props = defineProps<{
  sheet: Sheet;
  /** Only one of the two identical halves needs to publish the placement for the Word export. */
  report?: boolean;
}>();
const fs = fontSizes;
const verseLines = computed(() => (props.sheet.verseText || '').split('\n'));

// ── Smart notice placement ────────────────────────────────────────────────
// Notices are placed in the order they were entered. Each one goes in the left
// column if it fits in the space left there; otherwise under the Week Ahead box
// in the right column if it fits there; otherwise it is flagged as not fitting.
// A later, shorter notice can still fill a gap an earlier, longer one couldn't.

const visibleIndexes = computed(() =>
  props.sheet.notices.map((n, i) => (n.hidden ? -1 : i)).filter(i => i >= 0)
);

const slots = ref<NoticeSlot[]>([]);
const leftNotices = computed(() =>
  props.sheet.notices.filter((_, i) => slots.value[i] === 'left')
);
const rightNotices = computed(() =>
  props.sheet.notices.filter((_, i) => slots.value[i] === 'right')
);
const overflowCount = computed(() => slots.value.filter(s => s === 'overflow').length);

const leftCol = ref<HTMLElement | null>(null);
const rightCol = ref<HTMLElement | null>(null);
const welcomeEl = ref<HTMLElement | null>(null);
const weekBox = ref<HTMLElement | null>(null);
const measurer = ref<HTMLElement | null>(null);
const measureWidth = ref(0);

function layout() {
  const l = leftCol.value, r = rightCol.value, w = welcomeEl.value, wb = weekBox.value, m = measurer.value;
  if (!l || !r || !w || !wb || !m) return;

  measureWidth.value = l.clientWidth;

  const gap = parseFloat(getComputedStyle(l).rowGap) || 8;
  const SAFETY = 3; // px, so rounding never lets text touch the bottom edge
  const heights = Array.from(m.children).map(c => (c as HTMLElement).offsetHeight);

  const budget = {
    left:  l.clientHeight - w.offsetHeight - SAFETY,
    right: r.clientHeight - wb.offsetHeight - SAFETY,
  };
  const used = { left: 0, right: 0 };

  const next: NoticeSlot[] = props.sheet.notices.map(() => 'hidden');
  visibleIndexes.value.forEach((noticeIndex, k) => {
    const cost = gap + (heights[k] ?? 0);
    if (used.left + cost <= budget.left) {
      used.left += cost;
      next[noticeIndex] = 'left';
    } else if (used.right + cost <= budget.right) {
      used.right += cost;
      next[noticeIndex] = 'right';
    } else {
      next[noticeIndex] = 'overflow';
    }
  });

  if (next.length !== slots.value.length || next.some((s, i) => s !== slots.value[i])) {
    slots.value = next;
  }
  if (props.report) noticePlacement.value = next;
}

let ro: ResizeObserver | null = null;
onMounted(() => {
  layout();
  ro = new ResizeObserver(() => layout());
  [leftCol, rightCol, weekBox, measurer].forEach(r => r.value && ro!.observe(r.value));
  // Web fonts arriving later change line breaks, so measure again once they're in.
  document.fonts?.ready.then(() => layout());
});
onBeforeUnmount(() => ro?.disconnect());

watch(
  () => [JSON.stringify(props.sheet), fontScale.value],
  () => nextTick(layout)
);

// ── Advance notice dates ──────────────────────────────────────────────────
</script>

<template>
  <div class="relative flex flex-col h-full sheet-font-body text-neutral-900">
    <Header :sheet="sheet" />

    <hr class="black-rule" style="flex-shrink:0">
    <!-- Verse -->
    <div class="verse-border" style="flex-shrink:0">
      <div :style="{ fontSize: fs.bodyText }" class="sheet-font-display italic text-neutral-800 leading-relaxed">
        <span v-for="(line, i) in verseLines" :key="i">
          {{ line }}<br v-if="i < verseLines.length - 1">
        </span>
      </div>
      <div :style="{ fontSize: fs.xsmall }" class="text-neutral-500 italic text-right">{{ sheet.verseRef }}</div>
    </div>

    <hr class="thin-rule" style="flex-shrink:0">

    <!-- Two columns: left = welcome + notices, right = week ahead + overflow notices -->
    <div class="grid grid-cols-2 gap-3 flex-1 min-h-0" style="grid-template-rows: minmax(0, 1fr)">
      <!-- LEFT -->
      <div ref="leftCol" class="flex flex-col gap-2 overflow-hidden min-h-0">
        <div ref="welcomeEl" :style="{ fontSize: fs.welcomeMessage }" class="text-neutral-950" style="flex-shrink:0">
          We welcome you and thank you for coming.
        </div>
        <NoticeBlock v-for="(n, i) in leftNotices" :key="'l' + i" :notice="n" />
      </div>

      <!-- RIGHT -->
      <div ref="rightCol" class="flex flex-col gap-2 overflow-hidden min-h-0">
        <!-- Week Ahead -->
        <div ref="weekBox" class="week-box overflow-hidden p-2" style="flex-shrink:0">
          <div>
            <div class="flex">
              <div class="flex gap-1">
                <div :style="{ fontSize: fs.weekTitle }" class="font-bold sheet-font-display text-neutral-900 mr-2">Week Ahead</div>
              </div>
              <div :style="{ fontSize: fs.eventDay }" class="text-neutral-500 italic">- God Willing</div>
            </div>
            <div class="overflow-hidden">
              <div v-for="(day, i) in sheet.days.filter(d => d.events.filter(e => !e.hidden).length > 0)" :key="i">
                <div :style="{ fontSize: fs.eventDay }" class="font-bold text-neutral-900 mt-1">{{ day.heading }}</div>
                <div v-for="(ev, j) in day.events.filter(e => !e.hidden)" :key="j" :style="{ fontSize: fs.eventItem }" class="text-neutral-600 pl-1">
                  <span class="font-semibold text-neutral-700">{{ ev.time }}</span> {{ ev.desc }}
                </div>
              </div>
            </div>
            <div v-if="sheet.advanceNotices.length > 0">
              <div class="h-[10px]"></div>
              <hr class="thin-rule mt-4" style="flex-shrink:0">
              <div v-if="sheet.advanceNotices.filter(n => !n.hidden).length > 0"
                :style="{ fontSize: fs.weekTitle }"
                class="font-bold sheet-font-display text-neutral-900">Advanced Notices</div>
              <div
                v-for="(notice, i) in sheet.advanceNotices.filter(n => !n.hidden)"
                :key="i"
                class="grid grid-cols-[auto_1fr] gap-x-1"
              >
                <div :style="{ fontSize: fs.eventDay }" class="font-bold text-neutral-900 whitespace-nowrap">
                  {{ formatAdvanceNoticeDate(notice.date) }}
                </div>
                <div :style="{ fontSize: fs.eventItem }" class="text-neutral-600">
                  {{ notice.desc }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <NoticeBlock v-for="(n, i) in rightNotices" :key="'r' + i" :notice="n" />
      </div>
    </div>

    <!-- Screen-only warning (never printed) -->
    <div
      v-if="overflowCount > 0"
      class="print:hidden absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-red-600 px-2 py-0.5 text-white shadow"
      style="bottom:-26px; font-size:12px; font-family: system-ui, sans-serif"
    >
      {{ overflowCount }} notice{{ overflowCount > 1 ? 's' : '' }} won't fit — shorten or hide one
    </div>

    <!-- Off-screen copy of every visible notice at column width, used only for measuring -->
    <div
      ref="measurer"
      aria-hidden="true"
      class="print:hidden absolute left-0 top-0 flex flex-col gap-2 pointer-events-none"
      :style="{ width: measureWidth + 'px', visibility: 'hidden', zIndex: -1 }"
    >
      <NoticeBlock v-for="i in visibleIndexes" :key="'m' + i" :notice="sheet.notices[i]" />
    </div>
  </div>
</template>
