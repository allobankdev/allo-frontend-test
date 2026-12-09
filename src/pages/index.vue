<template>
  <v-container class="py-6 py-md-8">
    <div class="mb-6">
      <h1 class="text-h4 font-weight-bold mb-1">
        SpaceX Launch Vehicles
      </h1>
      <p class="text-body-1 text-medium-emphasis">
        Explore SpaceX rockets from the Launch Library 2 catalog or add a custom rocket.
      </p>
    </div>

    <RocketFilterBar
      v-model:country="store.selectedCountry"
      v-model:search="store.searchQuery"
      :countries="store.availableCountries"
      :filtered-count="store.filteredRockets.length"
      :has-active-filters="store.hasActiveFilters"
      :total-count="store.allRockets.length"
      @add="isAddDialogOpen = true"
      @reset="store.resetFilters"
    />

    <v-row v-if="store.listStatus === 'loading'">
      <v-col
        v-for="item in 6"
        :key="item"
        cols="12"
        md="4"
        sm="6"
      >
        <v-skeleton-loader
          border
          class="rounded-lg"
          type="image, article"
        />
      </v-col>
    </v-row>

    <StateFeedback
      v-else-if="store.listStatus === 'error'"
      action-icon="mdi-refresh"
      action-label="Retry"
      color="error"
      icon="mdi-alert-circle-outline"
      :message="store.listError || 'Something went wrong while fetching rockets.'"
      title="Unable to Load Rockets"
      @action="retryLoad"
    />

    <StateFeedback
      v-else-if="store.filteredRockets.length === 0"
      :action-icon="store.hasActiveFilters ? 'mdi-filter-off-outline' : 'mdi-plus'"
      :action-label="store.hasActiveFilters ? 'Clear Filters' : 'Add Rocket'"
      color="primary"
      icon="mdi-rocket-outline"
      :message="emptyStateMessage"
      title="No Rockets Found"
      @action="handleEmptyAction"
    />

    <v-row v-else>
      <v-col
        v-for="rocket in store.filteredRockets"
        :key="rocket.id"
        cols="12"
        md="4"
        sm="6"
      >
        <RocketCard :rocket="rocket" />
      </v-col>
    </v-row>

    <AddRocketDialog
      v-model="isAddDialogOpen"
      :countries="store.availableCountries"
      @submit="handleAddRocket"
    />

    <v-snackbar
      v-model="snackbar.visible"
      color="success"
      timeout="3000"
    >
      {{ snackbar.text }}
    </v-snackbar>
  </v-container>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import AddRocketDialog from '@/components/AddRocketDialog.vue'
import RocketCard from '@/components/RocketCard.vue'
import RocketFilterBar from '@/components/RocketFilterBar.vue'
import StateFeedback from '@/components/StateFeedback.vue'
import { useRocketStore } from '@/stores/rockets'
import type { NewRocketInput } from '@/types/rocket'

const store = useRocketStore()
const isAddDialogOpen = ref(false)
const snackbar = reactive({
  visible: false,
  text: '',
})

let activeController: AbortController | null = null

const emptyStateMessage = computed(() =>
  store.hasActiveFilters
    ? 'No rockets match your current search or country filter.'
    : 'No rockets are available right now. You can add a custom rocket to get started.'
)

function fetchInitialRockets (): void {
  activeController?.abort()
  activeController = new AbortController()
  void store.loadRockets({ signal: activeController.signal })
}

function retryLoad (): void {
  activeController?.abort()
  activeController = new AbortController()
  void store.loadRockets({ force: true, signal: activeController.signal })
}

function handleEmptyAction (): void {
  if (store.hasActiveFilters) {
    store.resetFilters()
    return
  }
  isAddDialogOpen.value = true
}

function handleAddRocket (payload: NewRocketInput): void {
  const created = store.addRocket(payload)
  snackbar.text = `Added "${created.name}" to the rocket list.`
  snackbar.visible = true
}

onMounted(() => {
  fetchInitialRockets()
})

onBeforeUnmount(() => {
  activeController?.abort()
})
</script>
