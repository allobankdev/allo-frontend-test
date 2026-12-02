<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRocketStore } from '@/stores/rocket'
import RocketCard from '@/components/RocketCard.vue'
import AddRocketDialog from '@/components/AddRocketDialog.vue'
import StateFeedback from '@/components/StateFeedback.vue'

const { state, rockets, loadRockets, addRocket } = useRocketStore()

const searchQuery = ref('')
const filterOption = ref<'all' | 'with_cost' | 'custom'>('all')

const filteredRockets = computed(() => {
  return rockets.value.filter((rocket) => {
    const query = searchQuery.value?.toLowerCase().trim() || ''
    const matchesQuery =
      !query ||
      rocket.full_name?.toLowerCase().includes(query) ||
      rocket.description?.toLowerCase().includes(query)

    if (!matchesQuery) return false

    if (filterOption.value === 'with_cost') {
      return rocket.launch_cost !== null && rocket.launch_cost !== ''
    }
    if (filterOption.value === 'custom') {
      return Boolean(rocket.isLocal)
    }
    return true
  })
})

onMounted(() => {
  loadRockets()
})
</script>

<template>
  <v-container class="py-6">
    <div class="d-flex flex-wrap align-center justify-space-between ga-4 mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold">SpaceX Rockets</h1>
        <p class="text-body-2 text-medium-emphasis">
          Explore launch vehicles from Launch Library 2
        </p>
      </div>
      <AddRocketDialog @add="addRocket" />
    </div>

    <v-row class="mb-4" align="center">
      <v-col cols="12" sm="7" md="8">
        <v-text-field
          v-model="searchQuery"
          prepend-inner-icon="mdi-magnify"
          label="Filter by rocket name or description..."
          clearable
          hide-details
          variant="outlined"
          density="comfortable"
        />
      </v-col>
      <v-col cols="12" sm="5" md="4">
        <v-select
          v-model="filterOption"
          :items="[
            { title: 'All Rockets', value: 'all' },
            { title: 'Has Launch Cost', value: 'with_cost' },
            { title: 'Custom Added', value: 'custom' },
          ]"
          label="Filter"
          hide-details
          variant="outlined"
          density="comfortable"
        />
      </v-col>
    </v-row>

    <StateFeedback
      v-if="state.loadingList || state.errorList"
      :loading="state.loadingList"
      :error="state.errorList"
      variant="list"
      @retry="loadRockets(true)"
    />

    <template v-else>
      <v-alert
        v-if="filteredRockets.length === 0"
        type="info"
        variant="tonal"
        text="No rockets match your current filter."
      />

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
    </template>
  </v-container>
</template>