<template>
  <v-row
    class="mb-2"
    dense
  >
    <v-col
      cols="12"
      md="5"
    >
      <v-text-field
        v-model="search"
        clearable
        density="comfortable"
        hide-details
        label="Search name, description or country"
        prepend-inner-icon="mdi-magnify"
      />
    </v-col>
    <v-col
      cols="6"
      md="2"
    >
      <v-select
        v-model="status"
        density="comfortable"
        hide-details
        :items="statusItems"
        label="Status"
      />
    </v-col>
    <v-col
      cols="6"
      md="3"
    >
      <v-select
        v-model="sort"
        density="comfortable"
        hide-details
        :items="sortItems"
        label="Sort by"
      />
    </v-col>
    <v-col
      class="d-flex align-center"
      cols="12"
      md="2"
    >
      <v-switch
        v-model="costOnly"
        color="primary"
        density="comfortable"
        hide-details
        label="Has cost"
      />
    </v-col>
  </v-row>
  <div class="d-flex align-center mb-4">
    <span class="text-body-2 text-medium-emphasis">{{ count }} of {{ total }} rockets</span>
    <v-btn
      v-if="isFiltered"
      class="ml-2"
      size="small"
      variant="text"
      @click="emit('reset')"
    >
      Reset filters
    </v-btn>
  </div>
</template>

<script lang="ts" setup>
  import type { SortKey, StatusFilter } from '@/composables/useRocketFilter'

  const search = defineModel<string | null>('search', { required: true })
  const status = defineModel<StatusFilter>('status', { required: true })
  const sort = defineModel<SortKey>('sort', { required: true })
  const costOnly = defineModel<boolean>('costOnly', { required: true })

  defineProps<{
    count: number
    total: number
    isFiltered: boolean
  }>()

  const emit = defineEmits<{ reset: [] }>()

  const statusItems = [
    { title: 'All', value: 'all' },
    { title: 'Active', value: 'active' },
    { title: 'Retired', value: 'retired' },
  ]

  const sortItems = [
    { title: 'Default', value: 'default' },
    { title: 'Name A-Z', value: 'name-asc' },
    { title: 'Name Z-A', value: 'name-desc' },
    { title: 'Cost high to low', value: 'cost-desc' },
    { title: 'Cost low to high', value: 'cost-asc' },
    { title: 'First flight newest', value: 'flight-desc' },
    { title: 'First flight oldest', value: 'flight-asc' },
  ]
</script>
