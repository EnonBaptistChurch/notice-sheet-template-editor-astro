<script setup lang="ts">
import { computed } from 'vue';
import type { Sheet } from '../store';
import { fontSizes } from '../store/fonts';
import Header from './NoticeSheetContent/header.vue';

const props = defineProps<{ sheet: Sheet }>();
const fs = fontSizes;
const verseLines = computed(() => (props.sheet.verseText || '').split('\n'));
const sortedNotices = computed(() => 
  [...props.sheet.notices].sort((a, b) => a.body.length - b.body.length)
);

// If you want all notices up to the shortest one:
const noticesUpToShortest = computed(() => {
  const sorted = sortedNotices.value;
  if (!sorted.length) return [];
  
  // Find where the shortest notice sits in the ORIGINAL notices array
  const shortest = sorted[0];
  const shortestIndex = props.sheet.notices.findIndex(item => item === shortest);

  // Return the original notices array sliced up to that index (inclusive)
  return props.sheet.notices.slice(0, shortestIndex + 1);
});

const monthNames: Record<string, number> = {
  january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
  july: 6, august: 7, september: 8, october: 9, november: 10, december: 11
};

const shortDate = (dateStr: string, year: number = new Date().getFullYear()) => {
  // Extract number and month name (ignores weekday prefix)
  const match = dateStr.match(/(\d{1,2})\s+([A-Za-z]+)/);
  if (!match) return dateStr;

  const day = parseInt(match[1], 10);
  const monthIndex = monthNames[match[2].toLowerCase()];

  if (monthIndex === undefined) return dateStr;

  const date = new Date(year, monthIndex, day);

  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });
};
</script>

<template>
  <div class="flex flex-col h-full overflow-hidden sheet-font-body text-neutral-900">
    <Header :sheet="sheet" />
    <!-- Header -->
    
    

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
    <div class=" grid grid-cols-2 gap-3 min-h-0 overflow-hidden">
      <div class="flex flex-col gap-2 overflow-hidden">
        <div :style="{ fontSize: fs.welcomeMessage }" class="text-neutral-950 text-bold mb-1" style="flex-shrink:0">
          We welcome you and thank you for coming.
        </div>
        <div v-for="(n, i) in sortedNotices.slice(1,sortedNotices.length)" :key="i" class="overflow-hidden">
          <div :style="{ fontSize: fs.sectionTitle }" class="font-bold text-black sheet-font-display border-b border-neutral-200 pb-0.5 mb-1">
            {{ n.title }}
          </div>
          <div :style="{ fontSize: fs.bodyText }" class="text-neutral-600 leading-[1.5]">{{ n.body }}</div>
        </div>
      </div>
<div>
      <!-- Week Ahead -->
      <div class="week-box  overflow-hidden p-2">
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
          <div v-if="sheet.advanceNotices.length > 0" >
            <div class="h-[10px]" v-if="sheet.advanceNotices.length > 0" >
                
            </div>
            <hr class="thin-rule mt-4" style="flex-shrink:0">
            <div v-if="sheet.advanceNotices.filter(n => !n.hidden).length > 0" 
              :style="{ fontSize: fs.weekTitle }" 
              class="font-bold  sheet-font-display text-neutral-900">Advanced Notices</div>
            <div
                v-for="(notice, i) in sheet.advanceNotices.filter(n => !n.hidden)"
                :key="i"
                class="grid grid-cols-[auto_1fr] gap-x-1"
              >
                <div
                  :style="{ fontSize: fs.eventDay }"
                  class="font-bold text-neutral-900 whitespace-nowrap"
                >
                  {{ shortDate(notice.date) }}
                </div>

                <div
                  :style="{ fontSize: fs.eventItem }"
                  class="text-neutral-600"
                >
                  {{ notice.desc }}
                </div>
              </div>
            </div>
        </div>
      </div>
      <div 
  v-for="(n, i) in sortedNotices.slice(0,1)" 
  :key="n.title || i" 
  class=""
>
  <div 
    :style="{ fontSize: fs.sectionTitle }" 
    class="font-bold text-black sheet-font-display border-b border-neutral-200 pb-0.5 mb-1"
  >
    {{ n.title }}
  </div>
  <div 
    :style="{ fontSize: fs.bodyText }" 
    class="text-neutral-600 leading-[1.5]"
  >
    {{ n.body }}
  </div>
</div>
      </div>
      

    </div>
  </div>
</template>