<!-- RocketFilters: search text, country and "has known cost" filters. -->
<template>
  <v-row
    dense
    align="center"
  >
    <v-col
      cols="12"
      md="6"
    >
      <v-text-field
        :model-value="modelValue.query"
        label="Search rockets"
        placeholder="Name or description, e.g. Falcon"
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        density="comfortable"
        clearable
        hide-details
        data-testid="filter-query"
        @update:model-value="update({ query: $event ?? '' })"
      />
    </v-col>
    <v-col
      cols="12"
      sm="6"
      md="3"
    >
      <v-select
        :model-value="modelValue.country"
        :items="countryItems"
        label="Country"
        variant="outlined"
        density="comfortable"
        clearable
        hide-details
        data-testid="filter-country"
        @update:model-value="update({ country: $event ?? null })"
      />
    </v-col>
    <v-col
      cols="12"
      sm="6"
      md="3"
    >
      <v-switch
        :model-value="modelValue.withCostOnly"
        label="Known cost only"
        color="primary"
        density="comfortable"
        hide-details
        inset
        data-testid="filter-cost"
        @update:model-value="update({ withCostOnly: Boolean($event) })"
      />
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
  import { computed } from 'vue'
  import type { RocketFilter } from '@/utils/filterRockets'
  import { formatCountry } from '@/utils/format'

  const props = defineProps<{
    modelValue: RocketFilter
    countries: string[]
  }>()

  const emit = defineEmits<{ 'update:modelValue': [value: RocketFilter] }>()

  const countryItems = computed(() =>
    props.countries.map(code => ({ value: code, title: formatCountry(code) ?? code })),
  )

  function update (patch: Partial<RocketFilter>) {
    emit('update:modelValue', { ...props.modelValue, ...patch })
  }
</script>
