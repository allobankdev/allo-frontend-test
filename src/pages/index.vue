<template>
  <v-container class="py-8">
    <div class="d-flex flex-wrap align-end justify-space-between ga-4 mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold mb-1">
          SpaceX Launch Vehicles
        </h1>
        <p class="text-body-2 text-medium-emphasis">
          Explore SpaceX rockets powered by the Launch Library 2 API (v2.2.0), or add custom vehicles locally.
        </p>
      </div>
      <v-chip
        v-if="store.listStatus === 'success'"
        color="primary"
        label
        variant="tonal"
      >
        Showing {{ store.filteredRockets.length }} of {{ store.allRockets.length }} rockets
      </v-chip>
    </div>

    <RocketFilterBar
      v-model:known-cost-only="store.knownCostOnly"
      v-model:search-query="store.searchQuery"
      v-model:sort-by="store.sortBy"
      v-model:status-filter="store.statusFilter"
      @add-rocket="isAddDialogOpen = true"
    />

    <StateFeedback
      v-if="store.listStatus === 'loading' || store.listStatus === 'idle'"
      mode="loading-list"
    />

    <StateFeedback
      v-else-if="store.listStatus === 'error'"
      :message="store.listError"
      mode="error"
      @retry="handleRetry"
    />

    <StateFeedback
      v-else-if="store.filteredRockets.length === 0"
      mode="empty"
      @clear="store.resetFilters()"
    />

    <v-row v-else>
      <v-col
        v-for="rocket in store.filteredRockets"
        :key="rocket.id"
        cols="12"
        lg="4"
        sm="6"
      >
        <RocketCard :rocket="rocket" />
      </v-col>
    </v-row>

    <AddRocketDialog
      v-model="isAddDialogOpen"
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
  import { onMounted, onUnmounted, reactive, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useRocketStore } from '@/stores/rocketStore'
  import type { NewRocketInput, SortOption, StatusFilter } from '@/types/rocket'

  const route = useRoute()
  const router = useRouter()
  const store = useRocketStore()
  const isAddDialogOpen = ref(false)
  const snackbar = reactive({
    visible: false,
    text: '',
  })

  const VALID_STATUSES: StatusFilter[] = ['all', 'active', 'retired']
  const VALID_SORTS: SortOption[] = ['default', 'name-asc', 'cost-asc', 'flight-desc']

  function hydrateFiltersFromUrl () {
    const q = typeof route.query.q === 'string' ? route.query.q : ''
    const status = typeof route.query.status === 'string' && VALID_STATUSES.includes(route.query.status as StatusFilter)
      ? (route.query.status as StatusFilter)
      : 'all'
    const knownCost = route.query.knownCost === '1'
    const sort = typeof route.query.sort === 'string' && VALID_SORTS.includes(route.query.sort as SortOption)
      ? (route.query.sort as SortOption)
      : 'default'

    if (route.query.q !== undefined || route.query.status !== undefined || route.query.knownCost !== undefined || route.query.sort !== undefined) {
      store.searchQuery = q
      store.statusFilter = status
      store.knownCostOnly = knownCost
      store.sortBy = sort
    }
  }

  watch(
    () => [store.searchQuery, store.statusFilter, store.knownCostOnly, store.sortBy] as const,
    ([q, status, knownCost, sort]) => {
      const nextQuery: Record<string, string> = {}
      if (q.trim()) {
        nextQuery.q = q.trim()
      }
      if (status !== 'all') {
        nextQuery.status = status
      }
      if (knownCost) {
        nextQuery.knownCost = '1'
      }
      if (sort !== 'default') {
        nextQuery.sort = sort
      }
      router.replace({ query: nextQuery })
    },
  )

  let activeController: AbortController | null = null

  function loadRockets (force = false) {
    activeController?.abort()
    activeController = new AbortController()
    store.fetchRockets({ force, signal: activeController.signal })
  }

  function handleRetry () {
    loadRockets(true)
  }

  function handleAddRocket (input: NewRocketInput) {
    const created = store.addRocket(input)
    snackbar.text = `Added "${created.fullName}" to the rocket list.`
    snackbar.visible = true
  }

  onMounted(() => {
    hydrateFiltersFromUrl()
    loadRockets(false)
  })

  onUnmounted(() => {
    activeController?.abort()
  })
</script>
