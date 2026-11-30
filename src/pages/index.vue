<template>
  <v-container class="py-6">
    <div class="d-flex flex-wrap align-center justify-space-between ga-4 mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold">
          SpaceX Rockets
        </h1>
        <p class="text-body-2 text-medium-emphasis">
          Data from Launch Library 2 by The Space Devs
        </p>
      </div>
      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        variant="flat"
        @click="isFormOpen = true"
      >
        Add rocket
      </v-btn>
    </div>

    <RocketFilters
      v-model="store.filters"
      :families="store.families"
      class="mb-6"
    />

    <LoadingState
      v-if="isLoading"
      message="Loading rockets..."
    />

    <ErrorState
      v-else-if="store.status === 'error'"
      title="Failed to load rockets"
      :message="store.error"
      @retry="store.fetchRockets({ force: true })"
    />

    <template v-else>
      <EmptyState
        v-if="!store.filteredRockets.length"
        :title="store.hasActiveFilters ? 'No rockets match your filters' : 'No rockets yet'"
        :message="store.hasActiveFilters ? 'Try a different keyword or clear the filters.' : undefined"
        icon="mdi-rocket-launch-outline"
      >
        <template #actions>
          <v-btn
            v-if="store.hasActiveFilters"
            variant="tonal"
            @click="store.resetFilters()"
          >
            Clear filters
          </v-btn>
        </template>
      </EmptyState>

      <template v-else>
        <p class="text-body-2 text-medium-emphasis mb-3">
          Showing {{ store.filteredRockets.length }} of {{ store.rockets.length }} rockets
        </p>
        <v-row>
          <v-col
            v-for="rocket in store.filteredRockets"
            :key="rocket.id"
            cols="12"
            sm="6"
            lg="4"
          >
            <RocketCard :rocket="rocket" />
          </v-col>
        </v-row>
      </template>
    </template>

    <RocketFormDialog
      v-model="isFormOpen"
      @submit="handleAddRocket"
    />

    <v-snackbar
      v-model="snackbar.show"
      color="success"
      timeout="3000"
    >
      {{ snackbar.message }}
    </v-snackbar>
  </v-container>
</template>

<script lang="ts" setup>
  import { computed, onMounted, reactive, ref } from 'vue'
  import RocketCard from '@/components/RocketCard.vue'
  import RocketFilters from '@/components/RocketFilters.vue'
  import RocketFormDialog from '@/components/RocketFormDialog.vue'
  import EmptyState from '@/components/states/EmptyState.vue'
  import ErrorState from '@/components/states/ErrorState.vue'
  import LoadingState from '@/components/states/LoadingState.vue'
  import { useRocketStore } from '@/stores/rockets'
  import type { NewRocketInput } from '@/types/rocket'

  const store = useRocketStore()

  const isFormOpen = ref(false)
  const snackbar = reactive({ show: false, message: '' })

  const isLoading = computed(() => store.status === 'idle' || store.status === 'loading')

  function handleAddRocket (input: NewRocketInput) {
    const rocket = store.addRocket(input)
    snackbar.message = `"${rocket.name}" has been added.`
    snackbar.show = true
  }

  onMounted(() => {
    store.fetchRockets()
  })
</script>
