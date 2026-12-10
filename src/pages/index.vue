<template>
  <v-container class="py-8">
    <header class="d-flex flex-wrap align-center ga-4 mb-6">
      <div class="flex-grow-1">
        <h1 class="text-h4 font-weight-bold">
          SpaceX Rockets
        </h1>
        <p class="text-medium-emphasis">
          Browse every rocket built by SpaceX.
        </p>
      </div>
      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        variant="flat"
        @click="isAddDialogOpen = true"
      >
        Add rocket
      </v-btn>
    </header>

    <RocketFilters
      v-model="store.filters"
      class="mb-6"
      :countries="store.countries"
    />

    <LoadingState
      v-if="store.listStatus === 'loading'"
      message="Loading rockets…"
    />

    <ErrorState
      v-else-if="store.listStatus === 'error'"
      :message="store.listError"
      title="Couldn't load rockets"
      @retry="store.fetchRockets({ force: true })"
    />

    <template v-else-if="store.listStatus === 'success'">
      <p class="text-body-2 text-medium-emphasis mb-4">
        Showing {{ store.filteredRockets.length }} of {{ store.allRockets.length }} rockets
      </p>

      <v-row v-if="store.filteredRockets.length">
        <v-col
          v-for="rocket in store.filteredRockets"
          :key="rocket.id"
          cols="12"
          lg="4"
          sm="6"
        >
          <RocketCard
            :rocket="rocket"
            @select="openDetail"
          />
        </v-col>
      </v-row>

      <EmptyState
        v-else
        icon="mdi-magnify-remove-outline"
        message="Try a different search term or country."
        title="No rockets match your filters"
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
    </template>

    <RocketForm
      v-model="isAddDialogOpen"
      @submit="handleAddRocket"
    />

    <RocketDetailDialog
      v-model="isDetailOpen"
      :rocket-id="selectedRocketId"
    />

    <v-snackbar
      v-model="snackbar.show"
      color="success"
      timeout="3000"
    >
      {{ snackbar.text }}
    </v-snackbar>
  </v-container>
</template>

<script lang="ts" setup>
  import { onMounted, reactive, ref } from 'vue'
  import RocketForm from '@/components/rocket/RocketForm.vue'
  import EmptyState from '@/components/common/EmptyStates.vue'
  import ErrorState from '@/components/common/ErrorState.vue'
  import LoadingState from '@/components/common/LoadingState.vue'
  import RocketCard from '@/components/rocket/RocketCard.vue'
  import RocketDetailDialog from '@/components/rocket/RocketDetailDialog.vue'
  import RocketFilters from '@/components/rocket/RocketFilters.vue'
  import { useRocketStore } from '@/stores/rockets'
  import type { NewRocketInput } from '@/types/rocket'

  const store = useRocketStore()

  const isAddDialogOpen = ref(false)
  const isDetailOpen = ref(false)
  const selectedRocketId = ref<string | null>(null)

  function openDetail (id: string) {
    selectedRocketId.value = id
    isDetailOpen.value = true
  }
  const snackbar = reactive({ show: false, text: '' })

  onMounted(() => {
    store.fetchRockets()
  })

  function handleAddRocket (input: NewRocketInput) {
    const rocket = store.addRocket(input)
    store.resetFilters()
    snackbar.text = `${rocket.name} was added.`
    snackbar.show = true
  }
</script>
