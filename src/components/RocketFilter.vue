<script setup lang="ts">
import type { StatusFilter } from "@/stores/rocketStores";

defineProps<{
  searchQuery: string;
  statusFilter: StatusFilter;
}>();

defineEmits<{
  (e: "update:searchQuery", value: string): void;
  (e: "update:statusFilter", value: StatusFilter): void;
}>();

const statusOptions: { title: string; value: StatusFilter }[] = [
  { title: "All Status", value: "ALL" },
  { title: "Active Only", value: "ACTIVE" },
  { title: "Retired Only", value: "RETIRED" },
];
</script>

<template>
  <v-row class="mb-4" align="center">
    <v-col cols="12" sm="8" md="9">
      <v-text-field
        :model-value="searchQuery"
        label="Search rockets by name or description..."
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        density="comfortable"
        clearable
        hide-details
        @update:model-value="$emit('update:searchQuery', $event ?? '')"
      />
    </v-col>

    <v-col cols="12" sm="4" md="3">
      <v-select
        :model-value="statusFilter"
        :items="statusOptions"
        item-title="title"
        item-value="value"
        label="Filter by Status"
        variant="outlined"
        density="comfortable"
        hide-details
        @update:model-value="$emit('update:statusFilter', $event)"
      />
    </v-col>
  </v-row>
</template>
