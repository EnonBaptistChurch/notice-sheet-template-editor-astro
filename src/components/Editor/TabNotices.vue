```vue
<script setup lang="ts">
import { sheet } from '../../store/sheet';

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
</script>

<template>
  <div>
    <p class="text-xs text-neutral-500 mb-3">
      Up to 3 notice blocks shown on each sheet.
    </p>

    <div
      v-for="(n, ni) in sheet.notices"
      :key="ni"
      class="mb-3 rounded-md border border-neutral-700 p-3 bg-neutral-800"
      :class="{ 'opacity-50': n.hidden }"
    >
      <div class="flex items-center gap-2 mb-2">
        <span class="text-xs font-bold uppercase tracking-widest text-neutral-500 flex-1">
          Notice {{ ni + 1 }}
        </span>

        <label class="flex items-center gap-2 text-xs text-neutral-500 cursor-pointer">
          <input
            v-model="n.hidden"
            type="checkbox"
            class="accent-green-600"
          >
          Show on sheet
        </label>

        <button
          @click="removeNotice(ni)"
          class="text-xs px-2 py-1 rounded border border-neutral-600 text-neutral-500 hover:bg-red-800 hover:border-red-700 hover:text-white transition-colors"
        >
          Remove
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
```
