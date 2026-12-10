<template>
  <v-row dense>
    <v-col
      cols="12"
      md="8"
    >
      <v-text-field
        v-model="filters.search"
        clearable
        density="comfortable"
        hide-details
        label="Search by name or description"
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        @click:clear="filters.search = ''"
      />
    </v-col>
    <v-col
      cols="12"
      md="4"
    >
      <v-select
        v-model="filters.country"
        clearable
        density="comfortable"
        hide-details
        :items="countries"
        label="Country"
        prepend-inner-icon="mdi-earth"
        variant="outlined"
      />
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
  import type { RocketFilters } from '@/types/rocket'

  defineProps<{ countries: string[] }> ()

  const filters = defineModel<RocketFilters>({ required: true })
</script>