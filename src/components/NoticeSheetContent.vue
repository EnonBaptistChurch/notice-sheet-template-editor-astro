<script setup lang="ts">
import { computed } from 'vue';
import type { Sheet } from '../store';
import { fontSizes } from '../store';

const props = defineProps<{ sheet: Sheet }>();
const fs = fontSizes;
const verseLines = computed(() => (props.sheet.verseText || '').split('\n'));
</script>

<template>
  <div class="flex flex-col h-full overflow-hidden sheet-font-body text-neutral-900">

    <!-- Header -->
    <div class="flex gap-3 items-start mb-1" style="flex-shrink:0">
      <div>
        <div :style="{ fontSize: fs.churchName }" class="sheet-font-display font-bold leading-tight">
            {{ sheet.churchName }}
        </div>
        <div :style="{ fontSize: fs.xsmall }" class="text-neutral-400" style="flex-shrink:0">
          {{ sheet.address }}
        </div>
        <div :style="{ fontSize: fs.xsmall }" class="text-neutral-400" style="flex-shrink:0"> 
          {{ sheet.website }}
        </div>
      </div>
      <!-- Title block -->
      <div class="flex-1 text-right">
        
        <div :style="{ fontSize: fs.date }" class="sheet-font-display leading-tight text-neutral-800 mt-0.5 ">
          {{ sheet.date }}
        </div>
        <div :style="{ fontSize: fs.small }" class="text-neutral-500 mt-0.5">Our preacher today is</div>
        <div :style="{ fontSize: fs.preacherName }" class="sheet-font-display font-bold text-neutral-900 leading-tight">
          {{ sheet.preacher }}
        </div>
        <div :style="{ fontSize: fs.sundayTimes }" class=" text-md text-neutral-500 italic mt-0.5">
          {{ sheet.times }}

        </div>
      </div>
    </div>
    

    <hr class="black-rule" style="flex-shrink:0">

    

    <!-- Verse -->
    <div class="verse-border mb-1" style="flex-shrink:0">
      <div :style="{ fontSize: fs.bodyText }" class="sheet-font-display italic text-neutral-800 leading-relaxed">
        <span v-for="(line, i) in verseLines" :key="i">
          {{ line }}<br v-if="i < verseLines.length - 1">
        </span>
      </div>
      <div :style="{ fontSize: fs.xsmall }" class="text-neutral-500 italic text-right mt-0.5">{{ sheet.verseRef }}</div>
    </div>

    <hr class="thin-rule" style="flex-shrink:0">
    <div class=" grid grid-cols-2 gap-3 min-h-0 overflow-hidden">
      <div class="flex flex-col gap-2 overflow-hidden">
        <div :style="{ fontSize: fs.welcomeMessage }" class="text-neutral-950 text-bold mb-1" style="flex-shrink:0">
          We welcome you and thank you for coming.
        </div>
        <div v-for="(n, i) in sheet.notices" :key="i" class="overflow-hidden">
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
          <div :style="{ fontSize: fs.xsmall }" class="text-neutral-500 italic  mb-1">God Willing</div>
          <div class="flex gap-1">
            <div :style="{ fontSize: fs.weekTitle }" class="font-bold sheet-font-display text-neutral-900">THE WEEK AHEAD</div>
          </div>
          <div class="overflow-hidden">
            <div v-for="(day, i) in sheet.days" :key="i">
              <div :style="{ fontSize: fs.eventDay }" class="font-bold text-neutral-900 mt-1">{{ day.heading }}</div>
              <div v-for="(ev, j) in day.events" :key="j" :style="{ fontSize: fs.eventItem }" class="text-neutral-600 pl-1">
                <span class="font-semibold text-neutral-700">{{ ev.time }}</span> {{ ev.desc }}
              </div>
            </div>
          </div>
          <br />
          <div :style="{ fontSize: fs.weekTitle }" class="font-bold  sheet-font-display text-neutral-900">ADVANCE NOTICES</div>
          <div v-for="(notice, i) in sheet.advanceNotices" :key="i">
              <div :style="{ fontSize: fs.eventDay }" class="font-bold text-neutral-900 mt-1">{{ notice.date }} - {{ notice.desc }}</div>
              <div :style="{ fontSize: fs.eventItem }" class="text-neutral-600 pl-1">
              </div>
          </div>
        </div>
      </div>
      <div class="text-left overflow-hidden m-auto max-w-[190px] w-[190px]">
        <div v-for="(n, i) in sheet.notices.slice(0,1)" :key="i" class="">
          <div :style="{ fontSize: fs.sectionTitle }" class="font-bold text-black sheet-font-display border-b border-neutral-200 pb-0.5 mb-1">
            {{ n.title }}
          </div>
          <div :style="{ fontSize: fs.bodyText }" class="text-neutral-600 leading-[1.5]">{{ n.body }}</div>
        </div>
      </div>
      </div>
      

    </div>
  </div>
</template>