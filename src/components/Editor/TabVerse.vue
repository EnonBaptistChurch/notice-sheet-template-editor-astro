<script setup lang="ts">
import { sheet } from '../../store/sheet';
</script>

<template>
  <div>
    <div class="mb-3">
      <label class="block text-xs font-bold uppercase tracking-widest text-neutral-500 mb-1">
        Bible Verse Text
      </label>
      <textarea v-model="sheet.verseText" rows="6" class="sd-input" style="resize:vertical;line-height:1.5"></textarea>
    </div>
    <div class="mb-3">
      <label class="block text-xs font-bold uppercase tracking-widest text-neutral-500 mb-1">
        Reference
      </label>
      <input v-model="sheet.verseRef" type="text" class="sd-input">
    </div>
  </div>
</template>
