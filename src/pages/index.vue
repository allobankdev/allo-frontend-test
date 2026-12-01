<template>
  <v-container
    class="py-8"
    max-width="1400"
  >
    <header class="d-flex flex-wrap align-center justify-space-between ga-4 mb-6">
      <div>
        <h1 class="text-h4 text-md-h3">
          SpaceX rockets
        </h1>
        <p class="text-body-1 text-medium-emphasis">
          Every rocket SpaceX has built, from Falcon 1 to Starship.
        </p>
      </div>
      <v-btn
        color="primary"
        :disabled="store.status !== 'success'"
        prepend-icon="mdi-plus"
        size="large"
        variant="flat"
        @click="addDialogOpen = true"
      >
        Add rocket
      </v-btn>
    </header>

    <RocketFilterBar
      v-if="store.status === 'success'"
      v-model:active-only="activeOnly"
      v-model:family="family"
      v-model:query="query"
      :families="families"
      :has-active-filters="hasActiveFilters"
      :shown="filteredRockets.length"
      :total="store.allRockets.length"
      @reset="resetFilters"
    />

    <StateView
      :empty-message="emptyMessage"
      :empty-title="emptyTitle"
      :error-message="store.error ?? undefined"
      loading-label="Loading rockets..."
      :status="viewStatus"
      @retry="store.retry()"
    >
      <template #loading>
        <RocketGridSkeleton />
      </template>

      <template #empty-actions>
        <v-btn
          v-if="hasActiveFilters"
          color="primary"
          variant="tonal"
          @click="resetFilters"
        >
          Clear filters
        </v-btn>
      </template>

      <RocketGrid :rockets="filteredRockets" />
    </StateView>

    <RocketAddDialog
      v-model="addDialogOpen"
      @submit="onAdd"
    />

    <v-snackbar
      v-model="snackbar"
      color="success"
      timeout="3000"
    >
      {{ snackbarText }}
    </v-snackbar>
  </v-container>
</template>

<script lang="ts" setup>
  import { computed, onMounted, ref } from 'vue'
  import { storeToRefs } from 'pinia'
  import StateView from '@/shared/components/StateView.vue'
  import type { ViewStatus } from '@/shared/types'
  import RocketAddDialog from '@/features/rockets/components/RocketAddDialog.vue'
  import RocketFilterBar from '@/features/rockets/components/RocketFilterBar.vue'
  import RocketGrid from '@/features/rockets/components/RocketGrid.vue'
  import RocketGridSkeleton from '@/features/rockets/components/RocketGridSkeleton.vue'
  import { useRocketFilter } from '@/features/rockets/composables/useRocketFilter'
  import { useRocketStore } from '@/features/rockets/store/useRocketStore'
  import type { NewRocketInput } from '@/features/rockets/types'

  const store = useRocketStore()
  const { allRockets } = storeToRefs(store)
  const { query, family, activeOnly, families, filteredRockets, hasActiveFilters, resetFilters } =
    useRocketFilter(allRockets)

  const addDialogOpen = ref(false)
  const snackbar = ref(false)
  const snackbarText = ref('')

  const viewStatus = computed<ViewStatus>(() => {
    if (store.status === 'error') {
      return 'error'
    }
    if (store.status !== 'success') {
      return 'loading'
    }
    return filteredRockets.value.length === 0 ? 'empty' : 'success'
  })

  const emptyTitle = computed(() => hasActiveFilters.value ? 'No rockets match your filters' : 'No rockets yet')
  const emptyMessage = computed(() =>
    hasActiveFilters.value ? 'Try a different name or clear the filters.' : 'Add a rocket to get started.')

  function onAdd (input: NewRocketInput): void {
    const rocket = store.addRocket(input)
    // Active filters would hide the new rocket, so clear them to show it at the top of the list.
    resetFilters()
    snackbarText.value = `${rocket.name} was added to the list`
    snackbar.value = true
  }

  // Loads once. Coming back from a detail page reuses the cached list.
  onMounted(() => store.loadIfIdle())
</script>
