<!-- Rocket list screen. -->
<template>
  <h1 class="text-h4 mb-6">
    SpaceX rockets
  </h1>

  <AsyncState
    :status="store.status"
    :error="store.error"
    loading-text="Loading rockets…"
    error-title="Could not load the rockets"
    @retry="store.load"
  >
    <RocketFilters
      v-model:search="store.filter.search"
      v-model:family="store.filter.family"
      :families="store.families"
    />

    <p class="my-4 text-medium-emphasis">
      Showing {{ store.filteredRockets.length }} of {{ store.rockets.length }} rockets
    </p>

    <v-row v-if="store.filteredRockets.length > 0">
      <v-col
        v-for="rocket in store.filteredRockets"
        :key="rocket.id"
        cols="12"
        sm="6"
        md="4"
      >
        <RocketCard :rocket="rocket" />
      </v-col>
    </v-row>

    <v-empty-state
      v-else
      icon="mdi-magnify-remove-outline"
      title="No rockets match your filters"
    >
      <template #actions>
        <v-btn
          variant="outlined"
          @click="store.clearFilter"
        >
          Clear filters
        </v-btn>
      </template>
    </v-empty-state>
  </AsyncState>
</template>

<script lang="ts" setup>
  import { onMounted } from 'vue'
  import { useRocketStore } from '@/stores/rockets'

  const store = useRocketStore()

  // Load when the screen opens. The store skips the request if the list is already loaded.
  onMounted(() => {
    store.load()
  })
</script>
