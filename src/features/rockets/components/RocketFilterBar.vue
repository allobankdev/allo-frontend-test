<template>
  <section
    aria-label="Filter rockets"
    class="mb-6"
  >
    <v-row align="center">
      <v-col
        cols="12"
        md="5"
      >
        <v-text-field
          v-model="query"
          aria-label="Search rockets by name"
          clearable
          hide-details
          label="Search by name"
          prepend-inner-icon="mdi-magnify"
        />
      </v-col>

      <v-col
        class="d-flex align-center flex-wrap ga-4"
        cols="12"
        md="7"
      >
        <v-switch
          v-model="activeOnly"
          color="primary"
          density="compact"
          hide-details
          inset
          label="Active only"
        />

        <v-select
          v-model="ordering"
          aria-label="Sort rockets"
          density="compact"
          hide-details
          :items="ORDERING_OPTIONS"
          label="Sort by"
          max-width="260"
        />

        <v-btn
          :disabled="!hasActiveFilters"
          prepend-icon="mdi-filter-remove-outline"
          variant="text"
          @click="emit('reset')"
        >
          Reset filters
        </v-btn>
      </v-col>
    </v-row>

    <p
      aria-live="polite"
      class="text-body-2 text-medium-emphasis mt-2"
    >
      {{ total }} {{ total === 1 ? 'rocket' : 'rockets' }}
    </p>
  </section>
</template>

<script lang="ts" setup>
  import { ORDERING_OPTIONS, type RocketOrdering } from '../types'

  defineProps<{
    hasActiveFilters: boolean
    total: number
  }>()

  const emit = defineEmits<{ reset: [] }>()

  const query = defineModel<string | null>('query', { required: true })
  const activeOnly = defineModel<boolean | null>('activeOnly', { required: true })
  const ordering = defineModel<RocketOrdering | null>('ordering', { required: true })
</script>

<style scoped>

.v-btn--disabled {
  opacity: 0.6;
}
</style>
