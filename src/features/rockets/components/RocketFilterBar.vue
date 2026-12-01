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

    <div
      v-if="families.length > 1"
      class="d-flex align-center flex-wrap ga-3 mt-2"
    >
      <span class="text-body-2 text-medium-emphasis">Family</span>
      <v-chip-group
        aria-label="Filter by rocket family"
        color="primary"
        :model-value="family"
        @update:model-value="onFamilyChange"
      >
        <v-chip
          v-for="name in families"
          :key="name"
          filter
          :value="name"
          variant="outlined"
        >
          {{ name }}
        </v-chip>
      </v-chip-group>
    </div>

    <p
      aria-live="polite"
      class="text-body-2 text-medium-emphasis mt-2"
    >
      Showing {{ shown }} of {{ total }} rockets
    </p>
  </section>
</template>

<script lang="ts" setup>
  defineProps<{
    families: readonly string[]
    hasActiveFilters: boolean
    shown: number
    total: number
  }>()

  const emit = defineEmits<{ reset: [] }>()

  const query = defineModel<string | null>('query', { required: true })
  const family = defineModel<string | null>('family', { required: true })
  const activeOnly = defineModel<boolean | null>('activeOnly', { required: true })

  // The chip group reports undefined when the selected chip is clicked again.
  function onFamilyChange (value: unknown): void {
    family.value = typeof value === 'string' ? value : null
  }
</script>

<style scoped>
/* A disabled Reset button must stay readable, it explains how filters are cleared. */
.v-btn--disabled {
  opacity: 0.6;
}
</style>
