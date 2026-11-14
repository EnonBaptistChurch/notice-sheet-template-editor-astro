<script setup lang="ts">
import { onMounted } from 'vue';
import { sheet, loadCalendarIntoSheet } from '../../store/sheet';

const monthNames: Record<string, number> = {
  january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
  july: 6, august: 7, september: 8, october: 9, november: 10, december: 11,
};

function dateInputValue(date: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  const match = date.match(/(\d{1,2})\s+([A-Za-z]+)/);
  if (!match) return '';
  const month = monthNames[match[2].toLowerCase()];
  if (month === undefined) return '';
  return `${new Date().getFullYear()}-${String(month + 1).padStart(2, '0')}-${match[1].padStart(2, '0')}`;
}

function updateAdvanceNoticeDate(index: number, event: Event) {
  if (event.target instanceof HTMLInputElement) {
    sheet.advanceNotices[index].date = event.target.value;
  }
}

function addAdvanceNotice() {
  const today = new Date();
  const date = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');
  sheet.advanceNotices.push({
    date,
    desc: '',
    hidden: false,
    manual: true,
  });
}

function removeAdvanceNotice(index: number) {
  sheet.advanceNotices.splice(index, 1);
}

function addDay() {
  sheet.days.push({
    heading: 'New Day',
    events: [{ time: '', desc: '', hidden: false }]
  });
}

function removeDay(i: number) {
  sheet.days.splice(i, 1);
}

function addEvent(di: number) {
  sheet.days[di].events.push({
    time: '',
    desc: '',
    hidden: false
  });
}

function removeEvent(di: number, ei: number) {
  sheet.days[di].events.splice(ei, 1);
}

onMounted(async () => {
  await loadCalendarIntoSheet();
});
</script>

<template>
  <div>
    <!-- Days -->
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
        <div
          v-for="(ev, ei) in day.events"
          :key="ei"
          class="flex items-center gap-1.5 mb-1.5"
          :class="{ 'opacity-50': ev.hidden }"
        >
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

          <label
            class="flex items-center gap-1 text-xs text-neutral-500 cursor-pointer shrink-0"
          >
            <input
              v-model="ev.hidden"
              type="checkbox"
              class="accent-green-600"
            >
            Hide
          </label>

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


    <!-- Advance Notices -->
    <div class="mt-6 pt-5 border-t border-neutral-700">
      <div class="mb-3">
        <h3 class="text-xs font-bold uppercase tracking-widest text-neutral-500">
          Advance Notices
        </h3>

        <p class="text-xs text-neutral-600 mt-1">
          Calendar notices and extra notices you add here appear after Week Ahead.
        </p>
      </div>

      <div
        v-for="(notice, i) in sheet.advanceNotices"
        :key="i"
        class="mb-2 rounded-md border border-neutral-700 p-3 bg-neutral-800"
        :class="{ 'opacity-50': notice.hidden }"
      >
        <div class="mb-2 flex items-center gap-2">
          <label class="flex-1 text-xs text-neutral-500">
            Date
            <input
              :value="dateInputValue(notice.date)"
              @input="updateAdvanceNoticeDate(i, $event)"
              type="date"
              class="sd-input mt-1"
            >
          </label>
          <label class="flex-1 text-xs text-neutral-500">
            Description
            <input v-model="notice.desc" type="text" placeholder="Notice" class="sd-input mt-1">
          </label>
        </div>
        <div class="flex items-center justify-between gap-2">
          <label class="flex items-center gap-2 text-xs text-neutral-500 cursor-pointer">
            <input v-model="notice.hidden" type="checkbox" class="accent-green-600">
            Hide
          </label>
          <button
            @click="removeAdvanceNotice(i)"
            class="text-xs px-2 py-1 rounded border border-neutral-600 text-neutral-500 hover:bg-red-800 hover:border-red-700 hover:text-white transition-colors"
          >
            Remove
          </button>
        </div>
        <div v-if="notice.time" class="mt-1 text-xs text-neutral-600">
          Calendar time: {{ notice.time }}
        </div>
      </div>

      <button
        @click="addAdvanceNotice"
        class="w-full py-2 text-sm border border-dashed border-neutral-600 rounded-md text-neutral-500 hover:border-green-600 hover:text-green-500 transition-colors"
      >
        + Add Advanced Notice
      </button>
    </div>
  </div>
</template>
