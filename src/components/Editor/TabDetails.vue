<script setup lang="ts">
import { sheet } from '../../store/sheet';
import { fontScale } from '../../store/fonts';

const fields = [
  { label: 'Church Name',      model: 'churchName' as const },
  { label: 'Date',             model: 'date'       as const },
  { label: 'Preacher/Speaker', model: 'preacher'   as const },
  { label: 'Service Times',    model: 'times'      as const },
  { label: 'Address',          model: 'address'    as const },
  { label: 'Website',          model: 'website'    as const },
  { label: 'Morning Message',   model: 'morningMessage'    as const },
  { label: 'Morning Message Bible Reference',   model: 'morningMessageBibleReference'    as const },
  { label: 'Evening Message',   model: 'eveningMessage'    as const },
  { label: 'Evening Message Bible Reference',   model: 'eveningMessageBibleReference'    as const },
];
</script>

<template>
  <div>
    <div v-for="f in fields" :key="f.model" class="mb-3">
      <label class="block text-xs font-bold uppercase tracking-widest text-neutral-500 mb-1">
        {{ f.label }}
      </label>
      <input v-model="sheet[f.model]" type="text" class="sd-input">
    </div>
  </div>
</template>