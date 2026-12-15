<template>
  <v-row
    align="center"
    class="mb-4"
    dense
  >
    <v-col
      cols="12"
      md="6"
    >
      <v-text-field
        clearable
        density="comfortable"
        hide-details
        label="Filter rockets by name, description, or country"
        :model-value="searchQuery"
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        @update:model-value="emit('update:searchQuery', $event ?? '')"
      />
    </v-col>

    <v-col
      cols="12"
      md="4"
    >
      <v-chip-group
        color="primary"
        mandatory
        :model-value="quickFilter"
        @update:model-value="emit('update:quickFilter', $event)"
      >
        <v-chip
          filter
          size="small"
          value="all"
          variant="outlined"
        >
          All ({{ totalCount }})
        </v-chip>
        <v-chip
          filter
          size="small"
          value="with-cost"
          variant="outlined"
        >
          Has Cost
        </v-chip>
        <v-chip
          filter
          size="small"
          value="custom"
          variant="outlined"
        >
          Custom ({{ customCount }})
        </v-chip>
      </v-chip-group>
    </v-col>

    <v-col
      class="d-flex justify-md-end"
      cols="12"
      md="2"
    >
      <v-btn
        block
        color="primary"
        prepend-icon="mdi-plus"
        variant="flat"
        @click="emit('openAdd')"
      >
        Add Rocket
      </v-btn>
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
  import type { RocketQuickFilter } from '@/stores/rocketStore'

  defineProps<{
    searchQuery: string
    quickFilter: RocketQuickFilter
    totalCount: number
    customCount: number
  }>()

  const emit = defineEmits<{
    'update:searchQuery': [value: string]
    'update:quickFilter': [value: RocketQuickFilter]
    openAdd: []
  }>()
</script>
