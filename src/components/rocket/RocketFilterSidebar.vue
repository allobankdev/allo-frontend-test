<template>
  <div class="pa-4">
    <div class="d-flex align-center mb-2">
      <v-icon
        class="mr-2"
        color="primary"
        icon="mdi-filter-variant"
      />
      <h2 class="text-h6 flex-grow-1">
        Filter
      </h2>
      <v-btn
        :disabled="activeCount === 0"
        color="primary"
        size="small"
        variant="text"
        @click="emit('reset')"
      >
        Reset
      </v-btn>
    </div>

    <!-- Status -->
    <section class="filter-section">
      <h3 class="filter-section__title">
        Status
      </h3>
      <v-checkbox
        v-for="option in STATUS_FILTER_OPTIONS"
        :key="option.value"
        v-model="statuses"
        :label="option.title"
        :value="option.value"
        color="primary"
        density="compact"
        hide-details
      />
    </section>

    <!-- Country -->
    <section class="filter-section">
      <h3 class="filter-section__title">
        Country
      </h3>
      <p
        v-if="!countryCodes.length"
        class="text-body-2 text-medium-emphasis"
      >
        No countries yet.
      </p>
      <v-checkbox
        v-for="code in countryCodes"
        :key="code"
        v-model="countries"
        :value="code"
        color="primary"
        density="compact"
        hide-details
      >
        <template #label>
          <CountryFlag
            :code="code"
            class="mr-2"
          />
          {{ code }}
        </template>
      </v-checkbox>
    </section>

    <!-- First flight year -->
    <section class="filter-section">
      <h3 class="filter-section__title">
        First flight (year)
      </h3>
      <v-row dense>
        <v-col cols="6">
          <v-text-field
            v-model="yearFromInput"
            :max="YEAR_MAX"
            :min="YEAR_MIN"
            :rules="[yearRule]"
            density="compact"
            label="From"
            placeholder="YYYY"
            type="number"
            variant="outlined"
            persistent-placeholder
          />
        </v-col>
        <v-col cols="6">
          <v-text-field
            v-model="yearToInput"
            :max="YEAR_MAX"
            :min="YEAR_MIN"
            :rules="[yearRule]"
            density="compact"
            label="To"
            placeholder="YYYY"
            type="number"
            variant="outlined"
            persistent-placeholder
          />
        </v-col>
      </v-row>
      <p
        v-if="yearFrom != null && yearTo != null && yearFrom > yearTo"
        class="text-caption text-error mt-n2"
      >
        "From" is after "To", so no rocket matches.
      </p>
    </section>

    <!-- Cost -->
    <section class="filter-section">
      <h3 class="filter-section__title">
        Cost per launch (USD millions)
      </h3>
      <v-range-slider
        v-model="costRange"
        :max="COST_RANGE_MAX"
        :min="COST_RANGE_MIN"
        :step="1"
        color="primary"
        hide-details
        strict
      />
      <div class="d-flex justify-space-between text-body-2 text-medium-emphasis">
        <span>${{ costRange[0].toLocaleString('en-US') }}M</span>
        <span>${{ costRange[1].toLocaleString('en-US') }}M</span>
      </div>
    </section>

    <!-- Rocket type -->
    <section class="filter-section">
      <h3 class="filter-section__title">
        Rocket type
      </h3>
      <v-checkbox
        v-for="type in ROCKET_TYPES"
        :key="type"
        v-model="rocketTypes"
        :label="type"
        :value="type"
        color="primary"
        density="compact"
        hide-details
      />
    </section>
  </div>
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue'
  import CountryFlag from '@/components/common/CountryFlag.vue'
  import { COST_RANGE_MAX, COST_RANGE_MIN, ROCKET_TYPES } from '@/types/rocket'
  import { STATUS_FILTER_OPTIONS } from '@/utils/rocketStatus'
  import type { RocketType, StatusFilterValue } from '@/types/rocket'

  const YEAR_MIN = 1900
  const YEAR_MAX = 2100

  defineProps<{
    /** Alpha-3 codes to offer, e.g. ["IDN", "USA"]. */
    countryCodes: string[]
    /** Number of filters set here, used to enable "Reset". */
    activeCount: number
  }>()

  const emit = defineEmits<{ reset: [] }>()

  // Every model change goes straight to the store, so the grid updates at once.
  const statuses = defineModel<StatusFilterValue[]>('statuses', { required: true })
  const countries = defineModel<string[]>('countries', { required: true })
  const yearFrom = defineModel<number | null>('yearFrom', { required: true })
  const yearTo = defineModel<number | null>('yearTo', { required: true })
  const costRange = defineModel<[number, number]>('costRange', { required: true })
  const rocketTypes = defineModel<RocketType[]>('rocketTypes', { required: true })

  /** A full 4-digit year in range, '' for "no bound", or undefined while typing. */
  function parseYear (value: string | number | null): number | null | undefined {
    const text = value == null ? '' : String(value).trim()
    if (text === '') return null
    if (!/^\d{4}$/.test(text)) return undefined
    const year = Number(text)
    return year >= YEAR_MIN && year <= YEAR_MAX ? year : undefined
  }

  function yearRule (value: string | number | null): true | string {
    return parseYear(value) !== undefined || `Enter a year from ${YEAR_MIN} to ${YEAR_MAX}.`
  }

  // The boxes hold what the user types; only complete, valid years reach the store.
  const yearFromInput = ref<string | number | null>(yearFrom.value ?? '')
  const yearToInput = ref<string | number | null>(yearTo.value ?? '')

  watch(yearFromInput, value => {
    const year = parseYear(value)
    if (year !== undefined) yearFrom.value = year
  })
  watch(yearToInput, value => {
    const year = parseYear(value)
    if (year !== undefined) yearTo.value = year
  })

  // Keep the boxes in sync when the filters are reset elsewhere.
  watch(yearFrom, value => {
    if (parseYear(yearFromInput.value) !== value) yearFromInput.value = value ?? ''
  })
  watch(yearTo, value => {
    if (parseYear(yearToInput.value) !== value) yearToInput.value = value ?? ''
  })
</script>

<style scoped>
.filter-section {
  padding: 12px 0;
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.filter-section__title {
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 8px;
}
</style>
