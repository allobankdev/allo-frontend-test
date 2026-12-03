<template>
  <!-- Filter sidebar: open beside the grid on desktop; on mobile it slides
       over the page (Vuetify switches it to "temporary" by itself). -->
  <v-navigation-drawer
    v-model="filterOpen"
    aria-label="Filter rockets"
    width="300"
  >
    <RocketFilterSidebar
      v-model:cost-range="store.filters.costRange"
      v-model:countries="store.filters.countries"
      v-model:rocket-types="store.filters.rocketTypes"
      v-model:statuses="store.filters.statuses"
      v-model:year-from="store.filters.yearFrom"
      v-model:year-to="store.filters.yearTo"
      :active-count="store.sidebarFilterCount"
      :country-codes="store.countryCodes"
      @reset="store.resetSidebarFilters()"
    />
  </v-navigation-drawer>

  <!-- Small top padding: the sticky header adds its own 12px above the title. -->
  <v-container class="pt-2 pb-6">
    <!-- Sticky: the title and the Filter / Add buttons stay in view while scrolling. -->
    <header class="list-header d-flex flex-wrap align-center ga-4 py-3 mb-1">
      <div class="flex-grow-1">
        <h1 class="text-h4 font-weight-bold">
          SpaceX Rockets
        </h1>
        <p
          v-if="store.listStatus === 'success'"
          class="text-body-2 text-medium-emphasis"
        >
          Showing {{ store.filteredRockets.length }} of {{ store.rockets.length }} rockets
        </p>
      </div>
      <v-badge
        :content="store.sidebarFilterCount"
        :model-value="store.sidebarFilterCount > 0"
        color="error"
      >
        <v-btn
          :aria-expanded="!!filterOpen"
          color="primary"
          prepend-icon="mdi-filter-variant"
          variant="outlined"
          @click="filterOpen = !filterOpen"
        >
          Filter
        </v-btn>
      </v-badge>
      <v-btn
        :disabled="store.listStatus !== 'success'"
        color="primary"
        prepend-icon="mdi-plus"
        variant="flat"
        @click="addDialogOpen = true"
      >
        Add rocket
      </v-btn>
    </header>

    <RocketFilterBar
      v-model:search="store.filters.search"
      v-model:sort="store.filters.sort"
      class="mb-4"
    />

    <ErrorState
      v-if="store.listStatus === 'error'"
      :message="store.listError"
      title="Could not load rockets"
      @retry="loadRockets(true)"
    />

    <template v-else-if="store.listStatus === 'success'">
      <RocketList
        v-if="store.filteredRockets.length"
        :rockets="store.filteredRockets"
      />
      <EmptyState
        v-else
        message="Try a different search or clear the filters."
        title="No rockets match your filters"
      >
        <template #actions>
          <v-btn
            color="primary"
            variant="flat"
            @click="store.resetFilters()"
          >
            Clear filters
          </v-btn>
        </template>
      </EmptyState>
    </template>

    <!-- `idle` and `loading` both mean "no data yet". -->
    <RocketListSkeleton v-else />

    <AddRocketDialog
      v-model="addDialogOpen"
      @submit="onAddRocket"
    />

    <v-snackbar
      v-model="snackbar.show"
      :timeout="3000"
      color="success"
    >
      {{ snackbar.text }}
    </v-snackbar>
  </v-container>
</template>

<script setup lang="ts">
  import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useRocketsStore } from '@/stores/rockets'
  import AddRocketDialog from '@/components/rocket/AddRocketDialog.vue'
  import EmptyState from '@/components/common/EmptyState.vue'
  import ErrorState from '@/components/common/ErrorState.vue'
  import RocketFilterBar from '@/components/rocket/RocketFilterBar.vue'
  import RocketFilterSidebar from '@/components/rocket/RocketFilterSidebar.vue'
  import RocketList from '@/components/rocket/RocketList.vue'
  import RocketListSkeleton from '@/components/rocket/RocketListSkeleton.vue'
  import type { NewRocketInput } from '@/types/rocket'

  const store = useRocketsStore()
  const route = useRoute('/')
  const router = useRouter()

  const addDialogOpen = ref(false)
  // null lets Vuetify decide: open on desktop, closed on mobile.
  const filterOpen = ref<boolean | null>(null)
  const snackbar = reactive({ show: false, text: '' })

  let controller: AbortController | null = null

  function loadRockets (force = false) {
    controller?.abort()
    controller = new AbortController()
    store.fetchRockets({ force, signal: controller.signal })
  }

  function onAddRocket (input: NewRocketInput) {
    const rocket = store.addRocket(input)
    snackbar.text = `"${rocket.name}" added`
    snackbar.show = true
  }

  // Opening the app always starts from the full, unfiltered list. Filters
  // live only in the store, so they survive going to a detail page and back
  // but never come back from an old URL. Drop a leftover `?q=` from links
  // made by earlier versions so the address bar matches what is shown.
  if (route.query.q !== undefined) {
    router.replace({ query: {} })
  }

  // Lifecycle: load the list when the page appears. The store skips the
  // request if the list is already loaded (e.g. coming back from a detail page).
  onMounted(() => loadRockets())

  // Lifecycle: cancel a request that is still running when the user leaves.
  onBeforeUnmount(() => controller?.abort())
</script>

<style scoped>
.list-header {
  position: sticky;
  top: 0;
  z-index: 5; /* above the cards, below the drawer, dialogs and the top button */
  background: rgb(var(--v-theme-background)); /* cards scroll underneath */
}
</style>
