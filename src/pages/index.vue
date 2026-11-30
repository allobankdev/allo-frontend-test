

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRockets } from '@/composables/useRockets'
import type { CostFilterOption } from '@/components/RocketFilterBar.vue'
import type { NewRocketPayload } from '@/types/rocket'

const { rockets, loading, error, loadRockets, addRocket } = useRockets()

const search = ref('')
const costFilter = ref<CostFilterOption>('all')
const isAddDialogOpen = ref(false)

onMounted(() => {
  loadRockets()
})

const filteredRockets = computed(() => {
  const query = search.value.trim().toLowerCase()

  return rockets.value.filter((rocket) => {
    const matchesSearch =
      !query ||
      rocket.full_name.toLowerCase().includes(query) ||
      (rocket.description && rocket.description.toLowerCase().includes(query))

    const hasCost =
      rocket.launch_cost !== null &&
      rocket.launch_cost !== undefined &&
      String(rocket.launch_cost).trim() !== ''

    const matchesCost =
      costFilter.value === 'all' ||
      (costFilter.value === 'has_cost' && hasCost) ||
      (costFilter.value === 'missing_cost' && !hasCost)

    return matchesSearch && matchesCost
  })
})

function handleAddRocket(payload: NewRocketPayload) {
  addRocket(payload)
}
</script>

<template>
  <v-container class="py-6">
    <!-- Header -->
    <div class="d-flex flex-wrap align-center justify-space-between ga-4 mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold">
          SpaceX Launch Vehicles
        </h1>
        <p class="text-body-2 text-medium-emphasis mt-1 mb-0">
          Explore SpaceX rockets from Launch Library 2 or add your own custom vehicles
        </p>
      </div>

      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        size="large"
        rounded="pill"
        class="text-none font-weight-medium px-5"
        @click="isAddDialogOpen = true"
      >
        Add Rocket
      </v-btn>
    </div>

    <!-- Search & Filter -->
    <RocketFilterBar
      v-model:search="search"
      v-model:cost-filter="costFilter"
    />

    <!-- Result Count -->
    <div
      v-if="!loading && !error"
      class="d-flex align-center justify-space-between mb-4"
    >
      <span class="text-body-2 text-medium-emphasis">
        Showing <strong>{{ filteredRockets.length }}</strong> of <strong>{{ rockets.length }}</strong> rockets
      </span>
    </div>

    <!-- Loading / Error / Empty States -->
    <StateFeedback
      v-if="loading || error || filteredRockets.length === 0"
      :loading="loading"
      :error="error"
      :empty="!loading && !error && filteredRockets.length === 0"
      :skeleton-count="6"
      :show-reset="Boolean(search || costFilter !== 'all')"
      @retry="loadRockets(true)"
      @reset="search = ''; costFilter = 'all'"
    />

    <!-- Rocket Grid -->
    <v-row v-else>
      <v-col
        v-for="rocket in filteredRockets"
        :key="rocket.id"
        cols="12"
        sm="6"
        md="4"
      >
        <RocketCard :rocket="rocket" />
      </v-col>
    </v-row>

    <!-- Add Rocket Modal -->
    <AddRocketDialog
      v-model="isAddDialogOpen"
      @submit="handleAddRocket"
    />
  </v-container>
</template>