<script setup lang="ts">
import { sheet } from '../store';

function addDay() {
  sheet.days.push({ heading: 'New Day', events: [{ time: '', desc: '' }] });
}
function removeDay(i: number) {
  sheet.days.splice(i, 1);
}
function addEvent(di: number) {
  sheet.days[di].events.push({ time: '', desc: '' });
}
function removeEvent(di: number, ei: number) {
  sheet.days[di].events.splice(ei, 1);
}
</script>

<template>
  <div>
    <div
      v-for="(day, di) in sheet.days"
      :key="di"
      class="mb-3 rounded-md overflow-hidden border border-neutral-700"
    >
      <!-- Day header -->
      <div class="flex items-center gap-2 px-3 py-2 bg-neutral-800 border-b border-neutral-700">
        <input
          v-model="day.heading"
          type="text"
          placeholder="Day heading e.g. Wednesday 29 October"
          class="sd-input flex-1"
          style="font-weight:600"
        >
        <button
          @click="removeDay(di)"
          class="text-xs px-2 py-1 rounded border border-neutral-600 text-neutral-500 hover:bg-red-800 hover:border-red-700 hover:text-white transition-colors"
        >
          Remove
        </button>
      </div>

      <!-- Events -->
      <div class="p-2 bg-neutral-900">
        <div v-for="(ev, ei) in day.events" :key="ei" class="flex items-center gap-1.5 mb-1.5">
          <input
            v-model="ev.time"
            type="text"
            placeholder="Time"
            class="sd-input"
            style="width:70px;flex-shrink:0"
          >
          <input
            v-model="ev.desc"
            type="text"
            placeholder="Description"
            class="sd-input flex-1"
          >
          <button
            @click="removeEvent(di, ei)"
            class="w-5 h-5 flex items-center justify-center rounded border border-neutral-600 text-neutral-500 hover:bg-red-800 hover:border-red-700 hover:text-white text-sm transition-colors flex-shrink-0"
          >
            &times;
          </button>
        </div>
        <button
          @click="addEvent(di)"
          class="w-full py-1 text-xs border border-dashed border-neutral-700 rounded text-neutral-500 hover:border-green-600 hover:text-green-500 transition-colors mt-1"
        >
          + Add event
        </button>
      </div>
    </div>

    <button
      @click="addDay"
      class="w-full py-2 text-sm border border-dashed border-neutral-600 rounded-md text-neutral-500 hover:border-green-600 hover:text-green-500 transition-colors"
    >
      + Add Day
    </button>
  </div>
</template>
