<template>
  <v-container class="py-6 py-md-8">
    <div class="d-flex flex-wrap align-center justify-space-between ga-4 mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold text-high-emphasis mb-1">
          SpaceX Rockets
        </h1>
        <p class="text-body-2 text-medium-emphasis mb-0">
          Explore SpaceX launch vehicles powered by the Launch Library 2 API.
        </p>
      </div>

      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        size="large"
        variant="flat"
        @click="isAddDialogOpen = true"
      >
        Add Rocket
      </v-btn>
    </div>

    <v-alert
      v-if="showInlineError"
      class="mb-6"
      color="error"
      icon="mdi-alert-circle-outline"
      rounded="lg"
      variant="tonal"
    >
      <div class="d-flex flex-wrap align-center justify-space-between ga-3">
        <span>{{ rocketStore.listError }}</span>

        <v-btn
          color="error"
          density="comfortable"
          prepend-icon="mdi-refresh"
          size="small"
          variant="flat"
          @click="handleRetry"
        >
          Retry
        </v-btn>
      </div>
    </v-alert>

    <LoadingState
      v-if="showFullLoading"
      :count="6"
      variant="list"
    />

    <ErrorState
      v-else-if="showFullError"
      :message="rocketStore.listError ?? 'Failed to load rockets.'"
      title="Failed to Load Rockets"
      @retry="handleRetry"
    />

    <template v-else>
      <RocketFilterBar
        :families="rocketStore.availableFamilies"
        :family="rocketStore.filters.family"
        :filtered-count="rocketStore.filteredRockets.length"
        :has-active-filters="rocketStore.hasActiveFilters"
        :search="rocketStore.filters.search"
        :status="rocketStore.filters.status"
        :total-count="rocketStore.allRockets.length"
        @reset="rocketStore.resetFilters"
        @update:family="rocketStore.setFamilyFilter"
        @update:search="rocketStore.setSearch"
        @update:status="rocketStore.setStatusFilter"
      />

      <EmptyState
        v-if="rocketStore.filteredRockets.length === 0"
        :action-label="rocketStore.hasActiveFilters ? 'Reset Filters' : ''"
        :description="emptyDescription"
        icon="mdi-magnify-close"
        :title="emptyTitle"
        @action="rocketStore.resetFilters"
      />

      <v-row v-else>
        <v-col
          v-for="rocket in rocketStore.filteredRockets"
          :key="rocket.id"
          cols="12"
          md="4"
          sm="6"
        >
          <RocketCard :rocket="rocket" />
        </v-col>
      </v-row>
    </template>

    <AddRocketDialog
      v-model="isAddDialogOpen"
      @submit="handleAddRocket"
    />

    <v-snackbar
      v-model="snackbar.visible"
      color="success"
      location="bottom end"
      timeout="4000"
    >
      <span>{{ snackbar.message }}</span>

      <template #actions>
        <v-btn
          v-if="snackbar.rocketId"
          :to="`/rockets/${snackbar.rocketId}`"
          variant="text"
        >
          View
        </v-btn>

        <v-btn
          icon="mdi-close"
          size="small"
          variant="text"
          @click="snackbar.visible = false"
        />
      </template>
    </v-snackbar>
  </v-container>
</template>

<script lang="ts" setup>
  import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
  import { useRocketStore } from '@/stores/rockets'
  import type { CreateRocketInput } from '@/types/rocket'

  const rocketStore = useRocketStore()
  const isAddDialogOpen = ref(false)

  const snackbar = reactive({
    visible: false,
    message: '',
    rocketId: null as string | null,
  })

  const showFullLoading = computed(() => {
    return (
      (rocketStore.listStatus === 'loading' || rocketStore.listStatus === 'idle') &&
      rocketStore.allRockets.length === 0
    )
  })

  const showFullError = computed(() => {
    return rocketStore.listStatus === 'error' && rocketStore.allRockets.length === 0
  })

  const showInlineError = computed(() => {
    return rocketStore.listStatus === 'error' && rocketStore.allRockets.length > 0
  })

  const emptyTitle = computed(() => {
    return rocketStore.hasActiveFilters
      ? 'No matching rockets'
      : 'No rockets available'
  })

  const emptyDescription = computed(() => {
    return rocketStore.hasActiveFilters
      ? 'Try adjusting or clearing your search query and filters.'
      : 'Add a new rocket or retry loading data from the API.'
  })

  onMounted(() => {
    document.title = 'SpaceX Rockets Explorer'
    rocketStore.fetchRockets()
  })

  onBeforeUnmount(() => {
    rocketStore.abortListRequest()
  })

  function handleRetry () {
    rocketStore.fetchRockets({ force: true })
  }

  function handleAddRocket (payload: CreateRocketInput) {
    const created = rocketStore.addRocket(payload)
    snackbar.message = `"${created.name}" has been added to the rocket list.`
    snackbar.rocketId = created.id
    snackbar.visible = true
  }
</script>
