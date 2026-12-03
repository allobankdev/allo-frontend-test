<template>
  <div
    class="toolbar"
    :class="{ 'toolbar--mobile': mobile }"
  >
    <v-text-field
      :model-value="store.query"
      label="Filter by name or description"
      prepend-inner-icon="mdi-magnify"
      clearable
      @update:model-value="updateQuery"
      @click:clear="clearSearch"
    />
    <v-select
      v-model="store.sortBy"
      label="Sort by"
      :items="sorts"
      item-title="label"
      item-value="key"
    />
    <v-btn
      v-if="!mobile"
      color="primary"
      size="large"
      prepend-icon="mdi-plus"
      @click="$emit('add')"
    >
      Add rocket
    </v-btn>
  </div>
</template>

<script lang="ts" setup>
import { useRocketStore } from '@/stores/rockets'

defineProps<{ mobile?: boolean }>()
defineEmits<{ add: [] }>()
const store = useRocketStore()
const updateQuery = (value: string | null) => { store.query = value ?? '' }
const clearSearch = () => { store.query = '' }
const sorts = [
  { key: 'name', label: 'Name (A–Z)' },
  { key: 'firstFlight', label: 'First flight (oldest)' },
  { key: 'cost', label: 'Cost (highest)' },
]
</script>

<style scoped>
.toolbar { display: grid; grid-template-columns: 1fr 220px auto; gap: 12px; margin-bottom: 32px; align-items: start; }
.toolbar .v-btn { height: 56px; }
.toolbar :deep(.v-field--variant-solo) { background: #fff; }
.toolbar--mobile { grid-template-columns: 1fr; gap: 8px; margin: 0 -16px 16px; padding: 8px 16px; position: sticky; top: 0; z-index: 5; background: var(--fog); }
</style>
