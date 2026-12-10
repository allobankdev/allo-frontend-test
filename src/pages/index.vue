<!-- Rocket list screen. -->
<template>
  <div class="d-flex flex-wrap align-center ga-4 mb-6">
    <h1 class="text-h5 text-sm-h4 flex-grow-1">
      SpaceX rockets
    </h1>
    <AddRocketDialog
      :families="store.families"
      @save="addRocket"
    />
  </div>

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
        lg="3"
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

  <v-snackbar
    v-model="showAdded"
    color="success"
    timeout="3000"
  >
    {{ addedName }} was added.
  </v-snackbar>
</template>

<script lang="ts" setup>
  import { onMounted, ref } from 'vue'
  import { usePageTitle } from '@/composables/usePageTitle'
  import { useRocketStore } from '@/stores/rockets'
  import type { NewRocket } from '@/types/rocket'

  const store = useRocketStore()
  const showAdded = ref(false)
  const addedName = ref('')

  usePageTitle(null)

  // Load when the screen opens. The store skips the request if the list is already loaded.
  onMounted(() => {
    store.load()
  })

  function addRocket (newRocket: NewRocket) {
    const rocket = store.addRocket(newRocket)
    // Clear the filter so the new rocket, first in the list, is visible.
    store.clearFilter()
    addedName.value = rocket.name
    showAdded.value = true
  }
</script>
