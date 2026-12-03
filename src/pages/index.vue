<!--
  Rocket list screen.
  Filters live in the URL query (?q=falcon&country=USA&cost=1), so they survive
  a refresh, can be shared, and are restored when coming back from a detail page.
-->
<template>
  <v-container class="py-6">
    <div class="d-flex flex-wrap align-center ga-4 mb-4">
      <div class="flex-grow-1">
        <h1 class="text-h4">
          SpaceX Rockets
        </h1>
        <p
          v-if="store.listStatus === 'success'"
          class="text-medium-emphasis"
          data-testid="result-count"
        >
          Showing {{ visibleRockets.length }} of {{ store.rockets.length }} rockets
        </p>
      </div>
      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        data-testid="open-add-rocket"
        @click="addDialogOpen = true"
      >
        Add rocket
      </v-btn>
    </div>

    <AsyncContent
      :status="store.listStatus"
      :error="store.listError"
      loading-text="Loading rockets…"
      error-title="Could not load rockets"
      @retry="store.loadRockets({ force: true })"
    >
      <RocketFilters
        v-model="filter"
        :countries="countries"
        class="mb-4"
      />

      <v-row v-if="visibleRockets.length > 0">
        <v-col
          v-for="rocket in visibleRockets"
          :key="rocket.id"
          cols="12"
          sm="6"
          md="4"
          lg="3"
        >
          <RocketCard :rocket="rocket" />
        </v-col>
      </v-row>

      <div
        v-else
        class="text-center py-12 text-medium-emphasis"
        data-testid="empty-results"
      >
        <v-icon
          icon="mdi-magnify-close"
          size="48"
        />
        <p class="mt-2 mb-4">
          No rockets match your filters.
        </p>
        <v-btn
          v-if="isFilterActive(filter)"
          variant="tonal"
          @click="filter = EMPTY_FILTER"
        >
          Clear filters
        </v-btn>
      </div>
    </AsyncContent>

    <AddRocketDialog
      v-model="addDialogOpen"
      @add="onAdd"
    />

    <v-snackbar
      v-model="snackbar.open"
      color="success"
      timeout="4000"
    >
      “{{ snackbar.name }}” was added.
      <template #actions>
        <v-btn
          variant="text"
          :to="snackbar.id ? { name: '/rockets/[id]', params: { id: snackbar.id } } : undefined"
        >
          View
        </v-btn>
      </template>
    </v-snackbar>
  </v-container>
</template>

<script lang="ts" setup>
  import { computed, onMounted, reactive, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import type { LocationQueryValue } from 'vue-router'
  import { useRocketsStore } from '@/stores/rockets'
  import type { NewRocketInput } from '@/models/rocket'
  import { countriesOf, EMPTY_FILTER, filterRockets, isFilterActive, type RocketFilter } from '@/utils/filterRockets'

  const store = useRocketsStore()
  const route = useRoute()
  const router = useRouter()

  const addDialogOpen = ref(false)
  const snackbar = reactive({ open: false, name: '', id: '' })

  const firstValue = (value: LocationQueryValue | LocationQueryValue[] | undefined): string =>
    (Array.isArray(value) ? value[0] : value) ?? ''

  /** The filter is read from and written to the URL query. */
  const filter = computed<RocketFilter>({
    get: () => ({
      query: firstValue(route.query.q),
      country: firstValue(route.query.country) || null,
      withCostOnly: firstValue(route.query.cost) === '1',
    }),
    set: next => {
      router.replace({
        query: {
          ...(next.query.trim() ? { q: next.query } : {}),
          ...(next.country ? { country: next.country } : {}),
          ...(next.withCostOnly ? { cost: '1' } : {}),
        },
      })
    },
  })

  const visibleRockets = computed(() => filterRockets(store.rockets, filter.value))
  const countries = computed(() => countriesOf(store.rockets))

  // Fetch when the screen is first shown. The store skips the request if the list is already loaded.
  onMounted(() => {
    store.loadRockets()
  })

  function onAdd (input: NewRocketInput) {
    const rocket = store.addRocket(input)
    // Make sure the new rocket is not hidden by the current filters.
    filter.value = EMPTY_FILTER
    Object.assign(snackbar, { open: true, name: rocket.name, id: rocket.id })
  }
</script>
