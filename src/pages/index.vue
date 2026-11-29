<template>
  <div>
    <div class="d-flex flex-wrap align-center justify-space-between ga-4 mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold mb-1">
          SpaceX Rockets
        </h1>
        <p class="text-body-2 text-medium-emphasis mb-0">
          Browse SpaceX launch vehicles, filter specifications, or add a new rocket to your session.
        </p>
      </div>

      <v-btn
        v-if="hasLoadedList && !listLoading"
        data-testid="refresh-rockets-button"
        prepend-icon="mdi-refresh"
        variant="tonal"
        @click="handleRetry"
      >
        Refresh
      </v-btn>
    </div>

    <StateFeedback
      v-if="listLoading && !hasLoadedList"
      mode="loading"
      variant="grid"
    />

    <StateFeedback
      v-else-if="listError && rockets.length === 0"
      :message="listError"
      mode="error"
      title="Unable to load SpaceX rockets"
      @retry="handleRetry"
    />

    <template v-else>
      <v-alert
        v-if="listError"
        class="mb-4"
        data-testid="inline-list-error"
        type="error"
        variant="tonal"
      >
        <div class="d-flex flex-wrap align-center justify-space-between ga-3">
          <span>{{ listError }}</span>
          <v-btn
            color="error"
            size="small"
            variant="flat"
            @click="handleRetry"
          >
            Retry
          </v-btn>
        </div>
      </v-alert>

      <RocketFilterBar
        :families="availableFamilies"
        :filtered-count="filteredRockets.length"
        :filters="filters"
        :has-active-filters="hasActiveFilters"
        :total-count="rockets.length"
        @add-rocket="isAddDialogOpen = true"
        @reset="store.resetFilters()"
        @update:filters="store.setFilters($event)"
      />

      <StateFeedback
        v-if="filteredRockets.length === 0"
        :action-label="hasActiveFilters ? 'Reset filters' : 'Add Rocket'"
        :message="hasActiveFilters
          ? 'No SpaceX rockets match your current filter criteria.'
          : 'No rockets available yet.'"
        mode="empty"
        :title="hasActiveFilters ? 'No matching rockets' : 'No rockets found'"
        @action="hasActiveFilters ? store.resetFilters() : (isAddDialogOpen = true)"
      />

      <v-row
        v-else
        data-testid="rocket-grid"
      >
        <v-col
          v-for="rocket in filteredRockets"
          :key="rocket.id"
          cols="12"
          md="4"
          sm="6"
        >
          <RocketCard
            :rocket="rocket"
            @select="handleSelectRocket"
          />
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
      location="bottom right"
      :timeout="3000"
    >
      {{ snackbar.text }}
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, reactive, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useRocketStore } from '@/stores/rocketStore'
import type { NewRocketInput, Rocket } from '@/types/rocket'

const router = useRouter()
const store = useRocketStore()
const {
  rockets,
  filteredRockets,
  availableFamilies,
  filters,
  hasActiveFilters,
  hasLoadedList,
  listLoading,
  listError,
} = storeToRefs(store)

const isAddDialogOpen = ref(false)
const snackbar = reactive({
  visible: false,
  text: '',
})

let mountAbortController: AbortController | null = null

onMounted(() => {
  if (!hasLoadedList.value) {
    mountAbortController = new AbortController()
    store.fetchRockets({ signal: mountAbortController.signal })
  }
})

onUnmounted(() => {
  if (listLoading.value && mountAbortController) {
    mountAbortController.abort()
  }
})

function handleRetry () {
  store.fetchRockets({ force: true })
}

function handleSelectRocket (rocket: Rocket) {
  router.push(`/rockets/${encodeURIComponent(String(rocket.id))}`)
}

function handleAddRocket (input: NewRocketInput) {
  const created = store.addRocket(input)
  snackbar.text = `"${created.full_name}" added to rocket list.`
  snackbar.visible = true
}
</script>
