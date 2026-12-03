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
      v-model:search-query="store.searchQuery"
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
  import { onMounted, onUnmounted, reactive, ref } from 'vue'
  import { useRocketStore } from '@/stores/rocketStore'
  import type { NewRocketInput } from '@/types/rocket'

  const store = useRocketStore()
  const isAddDialogOpen = ref(false)
  const snackbar = reactive({
    visible: false,
    text: '',
  })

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
    loadRockets(false)
  })

  onUnmounted(() => {
    activeController?.abort()
  })
</script>
