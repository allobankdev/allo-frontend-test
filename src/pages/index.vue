<template>
  <v-container class="py-6" max-width="1280">
    <header class="d-flex flex-wrap align-center justify-space-between ga-4 mb-6">
      <div>
        <h1 class="text-h4">SpaceX rockets</h1>
        <p class="text-body-2 text-medium-emphasis">
          Every SpaceX launch vehicle, from Falcon 1 to Starship.
        </p>
      </div>
      <v-btn
        color="primary"
        :disabled="store.status !== 'success'"
        prepend-icon="mdi-plus"
        variant="flat"
        @click="isFormOpen = true"
      >
        Add rocket
      </v-btn>
    </header>

    <RocketFilterBar :families="families" :filters="filters" @update="updateFilters" />

    <p
      v-if="store.status === 'success'"
      class="text-body-2 text-medium-emphasis my-4"
      role="status"
    >
      Showing {{ visibleRockets.length }} of {{ store.rockets.length }} rockets
    </p>

    <RocketGridSkeleton v-if="isLoading" class="mt-4" />
    <ErrorState
      v-else-if="store.status === 'error'"
      :message="store.error ?? ''"
      title="Could not load rockets"
      @retry="store.fetchRockets()"
    />
    <EmptyState
      v-else-if="visibleRockets.length === 0"
      icon="mdi-magnify-close"
      message="Try another search, or clear the filters."
      title="No rockets match your filters"
    >
      <v-btn v-if="isFiltered" variant="tonal" @click="resetFilters">Clear filters</v-btn>
    </EmptyState>
    <RocketGrid v-else :rockets="visibleRockets" />

    <RocketFormDialog
      v-model="isFormOpen"
      :existing-names="rocketNames"
      :families="families"
      @submit="onAddRocket"
    />

    <v-snackbar v-model="snackbar.open" color="success" timeout="5000">
      {{ snackbar.text }}
      <template #actions>
        <v-btn variant="text" @click="openAddedRocket">View</v-btn>
      </template>
    </v-snackbar>
  </v-container>
</template>

<script lang="ts" setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useRocketFilters } from '@/composables/useRocketFilters'
import { useRocketStore } from '@/stores/rockets'
import type { NewRocketInput } from '@/types/rocket'
import { filterRockets, getFamilies } from '@/utils/rocketFilters'

const store = useRocketStore()
const router = useRouter()
const { filters, isFiltered, updateFilters, resetFilters } = useRocketFilters()

const isFormOpen = ref(false)
const snackbar = reactive({ open: false, text: '', rocketId: '' })

const isLoading = computed(() => store.status === 'idle' || store.status === 'loading')
const visibleRockets = computed(() => filterRockets(store.rockets, filters.value))
const families = computed(() => getFamilies(store.rockets))
const rocketNames = computed(() => store.rockets.map(rocket => rocket.name))

function onAddRocket(input: NewRocketInput): void {
  const rocket = store.addRocket(input)
  Object.assign(snackbar, { open: true, text: `${rocket.name} was added.`, rocketId: rocket.id })
}

function openAddedRocket(): void {
  snackbar.open = false
  router.push(`/rockets/${snackbar.rocketId}`)
}

onMounted(() => {
  store.fetchRockets()
})
</script>
