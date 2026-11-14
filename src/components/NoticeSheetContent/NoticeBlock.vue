<script setup lang="ts">
import type { SheetNotice } from '../../store';
import { fontSizes } from '../../store/fonts';

defineProps<{ notice: SheetNotice }>();
const fs = fontSizes;
</script>

<template>
  <div class="overflow-hidden" style="flex-shrink:0">
    <div
      :style="{ fontSize: fs.sectionTitle }"
      class="font-bold text-black sheet-font-display border-b border-neutral-200 pb-0.5 mb-1"
    >
      {{ notice.title }}
    </div>
    <div :style="{ fontSize: fs.bodyText }" class="text-neutral-600 leading-[1.5] whitespace-pre-line">{{ notice.body }}</div>
  </div>
</template>
