<script setup lang="ts">
import { computed } from 'vue';
import type { Sheet } from '../store';
import { fontSizes } from '../store/fonts';

const props = defineProps<{ sheet: Sheet }>();
const fs = fontSizes;

// One block per sermon that has a title or text; if none are filled in, a single blank block.
const sermons = computed(() => {
  const s = props.sheet;
  const list: { label: string; title?: string; ref?: string }[] = [];
  if (s.morningMessage || s.morningMessageBibleReference)
    list.push({ label: 'Morning Message', title: s.morningMessage, ref: s.morningMessageBibleReference });
  if (s.eveningMessage || s.eveningMessageBibleReference)
    list.push({ label: 'Evening Message', title: s.eveningMessage, ref: s.eveningMessageBibleReference });
  return list.length ? list : [{ label: 'Sermon Notes' }];
});
</script>

<template>
  <div class="flex flex-col h-full overflow-hidden sheet-font-body text-neutral-900">
    <div class="flex items-baseline justify-between" style="flex-shrink:0">
      <div :style="{ fontSize: fs.churchName }" class="sheet-font-display font-bold leading-tight">{{ sheet.churchName }}</div>
      <div :style="{ fontSize: fs.date }" class="sheet-font-display text-neutral-800">{{ sheet.date }}</div>
    </div>
    <hr class="black-rule" style="flex-shrink:0">

    <div v-for="(m, i) in sermons" :key="i" class="flex flex-col flex-1 min-h-0" :class="{ 'mt-2': i > 0 }">
      <div :style="{ fontSize: fs.small }" class="text-neutral-500" style="flex-shrink:0">{{ m.label }}</div>
      <div v-if="m.title || m.ref" class="flex flex-wrap items-baseline gap-x-2" style="flex-shrink:0">
        <div :style="{ fontSize: fs.sectionTitle }" class="sheet-font-display font-bold">{{ m.title }}</div>
        <div v-if="m.ref" :style="{ fontSize: fs.bodyText }" class="sheet-font-display italic text-neutral-700">({{ m.ref }})</div>
      </div>
      <div class="notes-lines flex-1 min-h-0"></div>
    </div>
  </div>
</template>
