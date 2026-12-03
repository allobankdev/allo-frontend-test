<template>
  <v-container class="py-8">
    <div class="d-flex flex-column flex-sm-row align-sm-center justify-space-between ga-4 mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold mb-1">
          SpaceX Rockets
        </h1>
        <p class="text-body-2 text-medium-emphasis">
          Explore launch vehicles from Launch Library 2 or add your own custom rocket entry.
        </p>
      </div>

      <div class="d-flex align-center ga-2">
        <v-btn
          :disabled="store.listStatus === 'loading'"
          prepend-icon="mdi-refresh"
          variant="tonal"
          @click="store.fetchRockets(true)"
        >
          Refresh
        </v-btn>
        <v-btn
          color="primary"
          prepend-icon="mdi-plus"
          variant="flat"
          @click="isAddDialogOpen = true"
        >
          Add Rocket
        </v-btn>
      </div>
    </div>

    <RocketFilterBar
      v-model:reusable-filter="store.reusableFilter"
      v-model:search-query="store.searchQuery"
      v-model:status-filter="store.statusFilter"
      :filtered-count="store.filteredRockets.length"
      :has-active-filters="store.hasActiveFilters"
      :total-count="store.allRockets.length"
      @reset="store.resetFilters"
    />

    <AsyncStateView
      :error-message="store.listError"
      error-title="Could not load rockets"
      loading-text="Fetching SpaceX rockets..."
      :status="store.listStatus"
      @retry="store.fetchRockets(true)"
    >
      <v-row v-if="store.filteredRockets.length > 0">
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

      <v-card
        v-else
        class="mx-auto my-8 pa-8 text-center"
        max-width="500"
        variant="tonal"
      >
        <v-icon
          class="mb-3"
          color="medium-emphasis"
          icon="mdi-rocket-outline"
          size="48"
        />
        <h2 class="text-h6 font-weight-bold mb-2">
          No rockets found
        </h2>
        <p class="text-body-2 text-medium-emphasis mb-5">
          {{ store.hasActiveFilters
            ? 'No rockets match your current search or filter criteria.'
            : 'There are currently no rockets available to display.' }}
        </p>
        <v-btn
          v-if="store.hasActiveFilters"
          color="primary"
          variant="flat"
          @click="store.resetFilters"
        >
          Clear Filters
        </v-btn>
      </v-card>
    </AsyncStateView>

    <AddRocketDialog
      v-model="isAddDialogOpen"
      @submit="handleAddRocket"
    />

    <v-snackbar
      v-model="snackbar.show"
      color="success"
      location="bottom right"
      :timeout="3000"
    >
      {{ snackbar.message }}
    </v-snackbar>
  </v-container>
</template>

<script lang="ts" setup>
  import { onMounted, reactive, ref } from 'vue'
  import AddRocketDialog from '@/components/AddRocketDialog.vue'
  import AsyncStateView from '@/components/AsyncStateView.vue'
  import RocketCard from '@/components/RocketCard.vue'
  import RocketFilterBar from '@/components/RocketFilterBar.vue'
  import { useRocketsStore } from '@/stores/rockets'
  import type { NewRocketInput } from '@/types/rocket'

  const store = useRocketsStore()
  const isAddDialogOpen = ref(false)

  const snackbar = reactive({
    show: false,
    message: '',
  })

  onMounted(() => {
    store.fetchRockets()
  })

  function handleAddRocket (payload: NewRocketInput): void {
    const created = store.addRocket(payload)
    snackbar.message = `"${created.fullName}" added to the rocket list.`
    snackbar.show = true
  }
</script>
