<template>
  <v-container class="py-6">
    <div class="d-flex flex-wrap align-center justify-space-between mb-6 ga-2">
      <div>
        <h1 class="text-h4 font-weight-bold">
          SpaceX Launch Vehicles
        </h1>
        <p class="text-body-2 text-medium-emphasis mt-1">
          Explore SpaceX rockets from Launch Library 2 or add a custom rocket to this session.
        </p>
      </div>
    </div>

    <RocketFilterBar
      v-model:quick-filter="store.quickFilter"
      v-model:search-query="store.searchQuery"
      :custom-count="store.localRockets.length"
      :total-count="store.allRockets.length"
      @open-add="addDialogOpen = true"
    />

    <StateFeedback
      v-if="store.listStatus === 'loading'"
      loading-message="Loading SpaceX rockets..."
      status="loading"
    />

    <StateFeedback
      v-else-if="store.listStatus === 'error' && store.allRockets.length === 0"
      :error-message="store.listError"
      status="error"
      @retry="store.loadRockets(true)"
    />

    <template v-else>
      <v-alert
        v-if="store.listStatus === 'error'"
        class="mb-4"
        density="compact"
        type="warning"
        variant="tonal"
      >
        <div class="d-flex align-center justify-space-between flex-wrap ga-2">
          <span>{{ store.listError }} Showing custom rockets added in this session.</span>
          <v-btn
            size="small"
            variant="outlined"
            @click="store.loadRockets(true)"
          >
            Retry
          </v-btn>
        </div>
      </v-alert>

      <StateFeedback
        v-if="store.filteredRockets.length === 0"
        empty-action-label="Reset Filters"
        empty-message="No rockets match your current search or filter."
        empty-title="No matching rockets"
        status="empty"
        @empty-action="store.resetFilters()"
      />

      <v-row v-else>
        <v-col
          v-for="rocket in store.filteredRockets"
          :key="rocket.id"
          cols="12"
          md="4"
          sm="6"
        >
          <RocketCard
            :rocket="rocket"
            @select="goToDetail"
          />
        </v-col>
      </v-row>
    </template>

    <AddRocketDialog
      v-model="addDialogOpen"
      @submit="handleAddRocket"
    />

    <v-snackbar
      v-model="snackbar.visible"
      color="success"
      :timeout="3000"
    >
      {{ snackbar.message }}
    </v-snackbar>
  </v-container>
</template>

<script lang="ts" setup>
  import { onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { useRocketStore } from '@/stores/rocketStore'
  import type { NewRocketPayload } from '@/types/rocket'

  const router = useRouter()
  const store = useRocketStore()

  const addDialogOpen = ref(false)
  const snackbar = reactive({
    visible: false,
    message: '',
  })

  onMounted(() => {
    store.loadRockets()
  })

  function goToDetail (id: string) {
    router.push(`/rockets/${id}`)
  }

  function handleAddRocket (payload: NewRocketPayload) {
    const created = store.addRocket(payload)
    store.resetFilters()
    snackbar.message = `"${created.fullName}" added to the rocket list.`
    snackbar.visible = true
  }
</script>
