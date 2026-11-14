<script setup lang="ts">
import { computed } from 'vue';
import type { Sheet } from '../../store';
import { fontSizes } from '../../store/fonts';

const props = defineProps<{ sheet: Sheet }>();
const fs = fontSizes;
const hasMessageDetails = computed(() => {
  const { morningMessage, morningMessageBibleReference, eveningMessage, eveningMessageBibleReference } = props.sheet;
  return [morningMessage, morningMessageBibleReference, eveningMessage, eveningMessageBibleReference].some(Boolean);
});
</script>

<template>
    <div class="flex w-full min-w-0 gap-3 items-start" style="flex-shrink:0">
      <div class="min-w-0">
        <div :style="{ fontSize: fs.churchName }" class="sheet-font-display font-bold leading-tight">
            {{ sheet.churchName }}
        </div>
        <div :style="{ fontSize: fs.xsmall }" class="text-neutral-400" style="flex-shrink:0">
          {{ sheet.address }}
        </div>
        <div :style="{ fontSize: fs.xsmall }" class="text-neutral-400" style="flex-shrink:0"> 
          {{ sheet.website }}
        </div>
        <div class="flex h-18 max-w-full items-center justify-end space-x-1">
          <img 
            src="/images/linktree-qr.webp"
            alt="QR Code" 
            class="h-full w-auto object-contain" 
          />
          <img 
            src="/images/enonOutside-1920.webp"
            alt="Building" 
            class="h-full w-auto object-contain" 
          />
        </div>
        
      </div>
      <!-- Title block -->
      <div class="min-w-0 flex-1 text-right">
        
        <div :style="{ fontSize: fs.date }" class="sheet-font-display leading-tight text-neutral-800 mt-0.5 ">
          {{ sheet.date }}
        </div>
        <div v-if="sheet.preacherCount == 1" :style="{ fontSize: fs.small }" class="text-neutral-500 mt-0.5">Our preacher today is:</div>
        <div v-if="sheet.preacherCount > 1" :style="{ fontSize: fs.small }" class="text-neutral-500 mt-0.5">Our preachers today are:</div>
        <div :style="{ fontSize: fs.preacherName }" class="sheet-font-display font-bold text-neutral-900 leading-tight">
          {{ sheet.preacher }}
        </div>
        <div :style="{ fontSize: fs.sundayTimes }" class=" text-md text-neutral-500 italic mt-0.5">
          {{ sheet.times }}
        </div>
        <div class="flex min-w-0 justify-end text-right">

        <div v-if="hasMessageDetails" class="min-w-0 max-w-full border border-black/20 px-2 py-0.5">
          <p class="" :style="{ fontSize: fs.messageBanner }">Morning Message:</p>
          <div class="flex min-w-0 flex-wrap gap-1 justify-end">
            <div :style="{ fontSize: fs.message }" class="min-w-0 sheet-font-display text-md font-bold break-words">
              {{ sheet.morningMessage }}
            </div>
            <div v-if="sheet.morningMessageBibleReference" :style="{ fontSize: fs.message }" class="min-w-0 sheet-font-display text-md italic line-clamp-1">
              {{ "(" +sheet.morningMessageBibleReference + ")" }}
            </div>
          </div>
          <div v-if="sheet.eveningMessage || sheet.eveningMessageBibleReference">
            <p class="" :style="{ fontSize: fs.messageBanner }">Evening Message:</p>
            <div class="flex min-w-0 flex-wrap gap-1 justify-end">
              <div :style="{ fontSize: fs.message }" class="min-w-0 sheet-font-display text-md font-bold break-words">
                {{ sheet.eveningMessage }}
              </div>
              <div v-if="sheet.eveningMessageBibleReference" :style="{ fontSize: fs.message }" class="min-w-0 sheet-font-display text-md italic">
                
                {{ "(" + sheet.eveningMessageBibleReference + ")" }}
              </div>
          </div>
        </div>
        </div>
        </div>
      </div>
    </div>
    </template>