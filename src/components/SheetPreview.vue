<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { sheet } from '../store/sheet.ts';
import NoticeSheetContent from './NoticeSheetContent.vue';
import NotesSheetContent from './NotesSheetContent.vue';

const sheetStyle = ref<Record<string, string>>({});

function scaleSheet() {
  const preview = document.getElementById('preview-area');
  if (!preview) return;
  const aw = preview.clientWidth  - 40;
  const ah = preview.clientHeight - 40;
  // A4 landscape: 297 × 210 mm at 96dpi ≈ 1122 × 794px
  const sheetW = 1122, sheetH = 794;
  const scale = Math.min(aw / sheetW, ah / sheetH, 1);
  sheetStyle.value = {
    width:     sheetW + 'px',
    height:    sheetH + 'px',
    minWidth:  sheetW + 'px',
    minHeight: sheetH + 'px',
    transform: `scale(${scale})`,
    transformOrigin: 'top left',
    marginRight:  (sheetW * scale - sheetW) + 'px',
    marginBottom: (sheetH * scale - sheetH) + 'px',
  };
}

onMounted(() => {
  scaleSheet();
  window.addEventListener('resize', scaleSheet);
});
onUnmounted(() => {
  window.removeEventListener('resize', scaleSheet);
});
</script>

<template>
  <div
    id="preview-area"
    class="flex-1 bg-neutral-700 overflow-auto flex p-5"
  >
    <div class="sheets m-auto flex flex-col gap-6">
    <div id="sheet-outer" class="sheet-outer" :style="sheetStyle">

      <!-- LEFT SHEET -->
      <div class="notice-sheet">
        <NoticeSheetContent :sheet="sheet" report />
      </div>

      <!-- CUT LINE -->
      <div class="cut-line"></div>

      <!-- RIGHT SHEET (identical) -->
      <div class="notice-sheet">
        <NoticeSheetContent :sheet="sheet" />
      </div>

    </div>

    <!-- PAGE 2: sermon titles + texts with room for notes -->
    <div class="sheet-outer" :style="sheetStyle">
      <div class="notice-sheet">
        <NotesSheetContent :sheet="sheet" />
      </div>
      <div class="cut-line"></div>
      <div class="notice-sheet">
        <NotesSheetContent :sheet="sheet" />
      </div>
    </div>
    </div>
  </div>
</template>
