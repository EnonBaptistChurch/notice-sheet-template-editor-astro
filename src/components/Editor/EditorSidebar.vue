<script setup lang="ts">
import { ref } from 'vue';
import { wordStatus, wordStatusError } from '../../store.ts';
import { useWordExport } from '../../composables/useWordExport.ts';
import TabDetails from './TabDetails.vue';
import TabVerse from './TabVerse.vue';
import TabEvents from './TabEvents.vue';
import TabNotices from './TabNotices.vue';

const { doWord } = useWordExport();

const activeTab = ref('details');
const tabs = [
  { id: 'details', label: 'Details' },
  { id: 'verse',   label: 'Verse'   },
  { id: 'events',  label: 'Events'  },
  { id: 'notices', label: 'Notices' },
];

function doPrint() {
  window.print();
}
</script>

<template>
  <aside
    id="editor-sidebar"
    class="flex flex-col bg-neutral-900 border-r border-neutral-700"
    style="width:380px;min-width:380px"
  >
    <!-- Header -->
    <div class="px-4 py-3 border-b border-neutral-700 flex-shrink-0">
      <h1 class="text-white font-semibold text-sm tracking-wide">Notice Sheet Editor</h1>
      <p class="text-neutral-500 text-xs mt-0.5">Live preview · Print · Export Word</p>
    </div>

    <!-- Tabs -->
    <div class="flex border-b border-neutral-700 flex-shrink-0">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        @click="activeTab = tab.id"
        :class="activeTab === tab.id ? 'tab-active' : 'tab-inactive'"
        class="flex-1 py-2 text-xs font-bold tracking-widest uppercase transition-colors duration-150"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Tab body -->
    <div class="flex-1 overflow-y-auto sidebar-scroll px-4 py-3">
      <TabDetails  v-show="activeTab === 'details'" />
      <TabVerse    v-show="activeTab === 'verse'" />
      <TabEvents   v-show="activeTab === 'events'" />
      <TabNotices  v-show="activeTab === 'notices'" />
    </div>

    <!-- Footer buttons -->
    <div class="px-4 py-3 border-t border-neutral-700 flex-shrink-0 space-y-2">
      <div class="flex gap-2">
        <button
          @click="doPrint"
          class="flex-1 py-2 rounded-md bg-forest-600 hover:bg-green-700 text-white text-xs font-bold tracking-wide transition-colors"
        >
          🖨 Print / PDF
        </button>
        <button
          @click="doWord"
          class="flex-1 py-2 rounded-md bg-blue-900 hover:bg-blue-700 text-white text-xs font-bold tracking-wide transition-colors"
        >
          📄 Export Word
        </button>
      </div>
      <p
        v-if="wordStatus"
        class="text-center text-xs"
        :class="wordStatusError ? 'text-red-400' : 'text-green-400'"
      >
        {{ wordStatus }}
      </p>
    </div>
  </aside>
</template>
