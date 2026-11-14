<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { sheet } from '../../store/sheet';
import { noticePlacement } from '../../store/layout';
import type { SheetNotice } from '../../types';

interface SavedNotice {
  title: string;
  body: string;
}

const STORAGE_KEY = 'notice-sheet-editor.saved-default-notices.v1';
const savedNotices = ref<SavedNotice[]>([]);
const selectedSavedNotice = ref('');
const templateStatus = ref('');
const templateStatusError = ref(false);

const slotLabel: Record<string, { text: string; cls: string }> = {
  left:     { text: 'Left column',        cls: 'text-green-500' },
  right:    { text: 'Bottom right',       cls: 'text-sky-400' },
  overflow: { text: "Doesn't fit",        cls: 'text-red-400' },
};

function addNotice() {
  sheet.notices.push({
    title: 'New Notice',
    body: '',
    hidden: false,
  });
}

function removeNotice(ni: number) {
  sheet.notices.splice(ni, 1);
}

function isSavedNotice(value: unknown): value is SavedNotice {
  return typeof value === 'object' && value !== null
    && 'title' in value && typeof value.title === 'string'
    && 'body' in value && typeof value.body === 'string';
}

onMounted(() => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed: unknown = JSON.parse(stored);
      if (!Array.isArray(parsed) || !parsed.every(isSavedNotice)) {
        throw new Error('Saved default notices have an invalid format.');
      }
      savedNotices.value = parsed;
    }
  } catch (error) {
    templateStatus.value = error instanceof Error
      ? `Could not load saved notices: ${error.message}`
      : 'Could not load saved notices.';
    templateStatusError.value = true;
  }
});

function persistNotices(next: SavedNotice[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    savedNotices.value = next;
    templateStatus.value = 'Saved in this browser.';
    templateStatusError.value = false;
  } catch (error) {
    templateStatus.value = error instanceof Error
      ? `Could not save this notice: ${error.message}`
      : 'Could not save this notice.';
    templateStatusError.value = true;
  }
}

function saveNoticeAsDefault(notice: SheetNotice) {
  const title = notice.title.trim();
  if (!title) {
    templateStatus.value = 'Add a title before saving a default notice.';
    templateStatusError.value = true;
    return;
  }
  const next = [...savedNotices.value];
  const existingIndex = next.findIndex(saved => saved.title.toLocaleLowerCase() === title.toLocaleLowerCase());
  const saved = { title, body: notice.body };
  if (existingIndex >= 0) next[existingIndex] = saved;
  else next.push(saved);
  persistNotices(next);
  selectedSavedNotice.value = String(existingIndex >= 0 ? existingIndex : next.length - 1);
}

function addSavedNotice() {
  const saved = savedNotices.value[Number(selectedSavedNotice.value)];
  if (saved) {
    sheet.notices.push({ ...saved, hidden: false });
  }
}

function removeSavedNotice() {
  const index = Number(selectedSavedNotice.value);
  if (!Number.isInteger(index) || index < 0 || index >= savedNotices.value.length) return;
  const next = savedNotices.value.filter((_, i) => i !== index);
  persistNotices(next);
  selectedSavedNotice.value = '';
}
</script>

<template>
  <div>
    <p class="text-xs text-neutral-500 mb-3">
      Notices fill the left column first, then the space under the Week Ahead box. Anything that still won't fit is flagged.
    </p>

    <div class="mb-4 rounded-md border border-neutral-700 bg-neutral-800 p-3">
      <label class="mb-1 block text-xs font-bold uppercase tracking-widest text-neutral-500">
        Saved default notices
      </label>
      <div class="flex gap-2">
        <select v-model="selectedSavedNotice" class="sd-input flex-1">
          <option value="">Choose a saved notice…</option>
          <option v-for="(saved, i) in savedNotices" :key="`${saved.title}-${i}`" :value="String(i)">
            {{ saved.title }}
          </option>
        </select>
        <button
          @click="addSavedNotice"
          :disabled="selectedSavedNotice === ''"
          class="rounded border border-green-800 px-2 text-xs text-green-400 enabled:hover:bg-green-900 disabled:opacity-40"
        >
          Add
        </button>
      </div>
      <button
        v-if="selectedSavedNotice !== ''"
        @click="removeSavedNotice"
        class="mt-2 text-xs text-neutral-500 hover:text-red-400"
      >
        Delete selected default
      </button>
      <p v-if="templateStatus" class="mt-2 text-xs" :class="templateStatusError ? 'text-red-400' : 'text-green-400'">
        {{ templateStatus }}
      </p>
      <p v-else class="mt-2 text-xs text-neutral-600">
        Save a notice below as a reusable default; saved notices stay in this browser.
      </p>
    </div>

    <div
      v-for="(n, ni) in sheet.notices"
      :key="ni"
      class="mb-3 rounded-md border border-neutral-700 p-3 bg-neutral-800"
      :class="{ 'opacity-50': n.hidden }"
    >
      <div class="flex items-center gap-2 mb-2">
        <span class="text-xs font-bold uppercase tracking-widest text-neutral-500 flex-1">
          Notice {{ ni + 1 }}
          <span v-if="slotLabel[noticePlacement[ni]]" class="normal-case tracking-normal font-normal ml-1" :class="slotLabel[noticePlacement[ni]].cls">
            · {{ slotLabel[noticePlacement[ni]].text }}
          </span>
        </span>

        <label class="flex items-center gap-2 text-xs text-neutral-500 cursor-pointer">
          <input
            v-model="n.hidden"
            type="checkbox"
            class="accent-green-600"
          >
          Hide
        </label>

        <button
          @click="removeNotice(ni)"
          class="text-xs px-2 py-1 rounded border border-neutral-600 text-neutral-500 hover:bg-red-800 hover:border-red-700 hover:text-white transition-colors"
        >
          Remove
        </button>
        <button
          @click="saveNoticeAsDefault(n)"
          class="text-xs px-2 py-1 rounded border border-neutral-600 text-neutral-400 hover:border-green-700 hover:text-green-400 transition-colors"
        >
          Save as default
        </button>
      </div>

      <div class="mb-2">
        <label class="block text-xs font-bold uppercase tracking-widest text-neutral-500 mb-1">
          Title
        </label>
        <input
          v-model="n.title"
          type="text"
          class="sd-input"
        >
      </div>

      <div>
        <label class="block text-xs font-bold uppercase tracking-widest text-neutral-500 mb-1">
          Text
        </label>
        <textarea
          v-model="n.body"
          rows="3"
          class="sd-input"
          style="resize:vertical;line-height:1.5"
        ></textarea>
      </div>
    </div>

    <button
      @click="addNotice"
      class="w-full py-2 text-sm border border-dashed border-neutral-600 rounded-md text-neutral-500 hover:border-green-600 hover:text-green-500 transition-colors"
    >
      + Add Notice
    </button>
  </div>
</template>
