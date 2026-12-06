<template>
  <v-container class="py-8">
    <div class="d-flex flex-wrap align-center justify-space-between ga-4 mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold mb-1">
          SpaceX Launch Vehicles
        </h1>
        <p class="text-body-2 text-medium-emphasis mb-0">
          Explore SpaceX rockets from the Launch Library 2 API or add your own custom rocket locally.
        </p>
      </div>

      <div class="d-flex align-center ga-3">
        <v-btn
          :loading="store.listStatus === 'loading'"
          color="secondary"
          prepend-icon="mdi-refresh"
          variant="tonal"
          @click="store.loadRockets(true)"
        >
          Refresh
        </v-btn>
        <v-btn
          color="primary"
          prepend-icon="mdi-plus"
          variant="flat"
          @click="showAddDialog = true"
        >
          Add Rocket
        </v-btn>
      </div>
    </div>

    <RocketFilterBar
      v-model:data-filter="store.dataFilter"
      v-model:search-query="store.searchQuery"
      v-model:selected-country="store.selectedCountry"
      :available-countries="store.availableCountries"
      :has-active-filters="store.hasActiveFilters"
      @reset="store.resetFilters()"
    />

    <StateFeedback
      v-if="store.listStatus === 'loading' && store.allRockets.length === 0"
      mode="loading"
      variant="grid"
    />

    <StateFeedback
      v-else-if="store.listStatus === 'error' && store.allRockets.length === 0"
      :message="store.listError"
      mode="error"
      title="Failed to load rockets"
      @retry="store.loadRockets(true)"
    />

    <template v-else>
      <v-alert
        v-if="store.listStatus === 'error' && store.listError"
        class="mb-6"
        closable
        color="error"
        variant="tonal"
      >
        <div class="d-flex flex-wrap align-center justify-space-between ga-3">
          <span>{{ store.listError }}</span>
          <v-btn
            color="error"
            size="small"
            variant="flat"
            @click="store.loadRockets(true)"
          >
            Retry
          </v-btn>
        </div>
      </v-alert>

      <div class="d-flex align-center justify-space-between mb-4">
        <span class="text-body-2 text-medium-emphasis">
          Showing <strong class="text-high-emphasis">{{ store.filteredRockets.length }}</strong>
          of <strong class="text-high-emphasis">{{ store.allRockets.length }}</strong> rockets
        </span>
      </div>

      <StateFeedback
        v-if="store.filteredRockets.length === 0"
        message="No rockets match your current search or filter settings."
        mode="empty"
        title="No matching rockets"
      >
        <template #action>
          <v-btn
            v-if="store.hasActiveFilters"
            color="primary"
            variant="tonal"
            @click="store.resetFilters()"
          >
            Clear Filters
          </v-btn>
        </template>
      </StateFeedback>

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
            @select="handleSelectRocket"
          />
        </v-col>
      </v-row>
    </template>

    <AddRocketDialog
      v-model="showAddDialog"
      @created="handleRocketCreated"
    />

    <v-snackbar
      v-model="snackbar.visible"
      color="success"
      location="bottom right"
      timeout="3500"
    >
      {{ snackbar.text }}
    </v-snackbar>
  </v-container>
</template>

<script lang="ts" setup>
  import { onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import AddRocketDialog from '@/components/AddRocketDialog.vue'
  import RocketCard from '@/components/RocketCard.vue'
  import RocketFilterBar from '@/components/RocketFilterBar.vue'
  import StateFeedback from '@/components/StateFeedback.vue'
  import { useRocketsStore } from '@/stores/rockets'
  import type { CreateRocketInput } from '@/types/rocket'

  const router = useRouter()
  const store = useRocketsStore()

  const showAddDialog = ref(false)
  const snackbar = reactive({
    visible: false,
    text: '',
  })

  onMounted(() => {
    store.loadRockets()
  })

  function handleSelectRocket (id: number) {
    router.push(`/rockets/${id}`)
  }

  function handleRocketCreated (payload: CreateRocketInput) {
    const created = store.addRocket(payload)
    snackbar.text = `Added "${created.fullName}" to the rocket list.`
    snackbar.visible = true
  }
</script>
