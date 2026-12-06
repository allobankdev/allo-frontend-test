
<template>
  <v-text-field
    v-model="searchQuery"
    label="Search rockets"
    placeholder="Search by rocket name..."
    prepend-inner-icon="mdi-magnify"
    variant="outlined"
    density="comfortable"
    clearable
    hide-details
    @click:clear="clearSearch"
  />
</template>

<script setup lang="ts">
import { useRockets } from '@/composables/useRockets';

const { searchQuery } = useRockets();

function clearSearch() {
  searchQuery.value = '';
}
</script>
