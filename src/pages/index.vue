<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import AddRocketModal from '@/components/AddRocketModal.vue'
import RocketCard from '@/components/RocketCard.vue'
import StateFeedback from '@/components/StateFeedback.vue'
import { useRocketStore } from '@/stores/rocketStore'
import type { NewRocket } from '@/types/rocket'

type SourceFilter = 'all' | 'api' | 'custom'

const store = useRocketStore()
const search = ref<string | null>('')
const source = ref<SourceFilter>('all')
const showAddModal = ref(false)

const sourceOptions: { title: string; value: SourceFilter }[] = [
  { title: 'All rockets', value: 'all' },
  { title: 'SpaceX API', value: 'api' },
  { title: 'Custom added', value: 'custom' },
]

const filteredRockets = computed(() => {
  const query = (search.value ?? '').trim().toLowerCase()

  return store.rockets.filter((rocket) => {
    const matchesSource =
      source.value === 'all' ||
      (source.value === 'custom' ? rocket.isCustom : !rocket.isCustom)

    const matchesQuery =
      !query ||
      rocket.full_name.toLowerCase().includes(query) ||
      (rocket.description ?? '').toLowerCase().includes(query)

    return matchesSource && matchesQuery
  })
})

const hasActiveFilters = computed(() => (search.value ?? '').trim() !== '' || source.value !== 'all')

const emptyMessage = computed(() =>
  store.rockets.length === 0
    ? 'No rockets are available right now.'
    : 'No rockets match your current search or filter.',
)

function resetFilters() {
  search.value = ''
  source.value = 'all'
}

function retry() {
  store.fetchRockets()
}

function handleAddRocket(rocket: NewRocket) {
  store.addRocket(rocket)
}

onMounted(() => {
  if (!store.rockets.length && !store.loading) {
    store.fetchRockets()
  }
})
</script>

<template>
  <v-container
    class="py-8 py-md-12"
    max-width="1280"
  >
    <header class="page-header">
      <div>
        <div class="d-flex align-center ga-2 text-primary mb-2">
          <v-icon
            icon="mdi-rocket-launch-outline"
            size="28"
          />
          <span class="text-overline">Launch Library 2</span>
        </div>
        <h1 class="text-h4 text-md-h3 font-weight-bold">
          SpaceX Rockets
        </h1>
        <p class="text-body-1 text-medium-emphasis mt-2 mb-0">
          Browse the SpaceX fleet. {{ store.rockets.length }} rockets loaded.
        </p>
      </div>

      <v-btn
        color="primary"
        size="large"
        prepend-icon="mdi-plus"
        @click="showAddModal = true"
      >
        Add New Rocket
      </v-btn>
    </header>

    <v-card
      class="mt-8"
      variant="outlined"
    >
      <v-card-text>
        <v-row
          align="center"
          dense
        >
          <v-col
            cols="12"
            md="7"
          >
            <v-text-field
              v-model="search"
              label="Search by name or description"
              prepend-inner-icon="mdi-magnify"
              variant="solo-filled"
              clearable
              hide-details
            />
          </v-col>

          <v-col
            cols="12"
            sm="8"
            md="3"
          >
            <v-select
              v-model="source"
              :items="sourceOptions"
              label="Source"
              variant="solo-filled"
              hide-details
            />
          </v-col>

          <v-col
            cols="12"
            sm="4"
            md="2"
          >
            <v-btn
              block
              variant="tonal"
              prepend-icon="mdi-filter-off-outline"
              :disabled="!hasActiveFilters"
              @click="resetFilters"
            >
              Reset
            </v-btn>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <section class="mt-8">
      <StateFeedback
        v-if="store.loading"
        state="loading"
      />

      <StateFeedback
        v-else-if="store.error"
        state="error"
        :message="store.error"
        @action="retry"
      />

      <StateFeedback
        v-else-if="!filteredRockets.length"
        state="empty"
        :message="emptyMessage"
        @action="resetFilters"
      />

      <v-row v-else>
        <v-col
          v-for="rocket in filteredRockets"
          :key="rocket.id"
          cols="12"
          sm="6"
          lg="4"
        >
          <RocketCard :rocket="rocket" />
        </v-col>
      </v-row>
    </section>

    <AddRocketModal
      v-model="showAddModal"
      @submit="handleAddRocket"
    />
  </v-container>
</template>
