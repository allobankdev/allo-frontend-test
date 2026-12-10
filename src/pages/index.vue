<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import AsyncStateView from '@/components/common/AsyncStateView.vue'
import AddRocketDialog from '@/components/rockets/AddRocketDialog.vue'
import RocketCard from '@/components/rockets/RocketCard.vue'
import RocketFilterBar from '@/components/rockets/RocketFilterBar.vue'
import { useRocketStore } from '@/stores/rocketStore'

const store = useRocketStore()
const {
  listStatus,
  listError,
  pagedRockets,
  filteredRockets,
  totalCount,
  customCount,
  availableFamilies,
  pageStart,
  pageEnd,
  totalPages,
} = storeToRefs(store)

const dialogOpen = ref(false)

const page = computed({
  get: () => store.page,
  set: value => store.setPage(value),
})

onMounted(() => {
  if (store.listStatus === 'idle') store.fetchRockets()
})

watch(
  () => [
    store.searchQuery,
    store.manufacturerFilter,
    store.reusableFilter,
    store.statusFilter,
    store.familyFilter,
  ],
  () => store.setPage(1),
)
</script>

<template>
  <v-container
    class="py-8 py-md-12"
    style="max-width: 1280px"
  >
    <header class="d-flex flex-wrap align-end justify-space-between ga-4 mb-6">
      <div>
        <p class="text-caption text-medium-emphasis text-uppercase tracking-wide mb-2">
          Fleet
        </p>
        <h1 class="text-h3 font-weight-bold mb-2">
          Launchers
        </h1>
        <p class="text-body-2 text-medium-emphasis mb-0 tabular-nums">
          {{ totalCount }} vehicles, {{ availableFamilies.length }} families, {{ customCount }} added in this session
        </p>
      </div>

      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        size="large"
        @click="dialogOpen = true"
      >
        Add Rocket
      </v-btn>
    </header>

    <RocketFilterBar />

    <AsyncStateView
      :empty="filteredRockets.length === 0"
      :error="listError"
      :status="listStatus"
      @retry="store.fetchRockets(true)"
    >
      <template #loading>
        <v-row>
          <v-col
            v-for="index in 10"
            :key="index"
            cols="12"
            md="4"
            sm="6"
          >
            <v-skeleton-loader
              class="mb-2"
              type="image"
            />
            <v-skeleton-loader type="article" />
          </v-col>
        </v-row>
      </template>

      <template #empty>
        <v-sheet
          class="pa-10 text-center"
          rounded="sm"
          variant="flat"
        >
          <p class="text-body-1 font-weight-medium mb-1">
            No rockets match your filters.
          </p>
          <p class="text-body-2 text-medium-emphasis mb-4">
            Adjust the search term or one of the filters.
          </p>
          <v-btn
            color="primary"
            variant="outlined"
            @click="store.resetFilters()"
          >
            Reset Filters
          </v-btn>
        </v-sheet>
      </template>

      <v-row>
        <v-col
          v-for="rocket in pagedRockets"
          :key="rocket.id"
          cols="12"
          md="4"
          sm="6"
        >
          <RocketCard :rocket="rocket" />
        </v-col>
      </v-row>

      <div class="d-flex flex-wrap align-center justify-space-between ga-3 mt-8">
        <p class="text-caption text-medium-emphasis mb-0 tabular-nums">
          Showing {{ pageStart }}–{{ pageEnd }} of {{ filteredRockets.length }}
        </p>
        <v-pagination
          v-if="totalPages > 1"
          v-model="page"
          density="comfortable"
          :length="totalPages"
          :total-visible="5"
        />
      </div>
    </AsyncStateView>

    <AddRocketDialog v-model="dialogOpen" />
  </v-container>
</template>

<style scoped>
.tracking-wide {
  letter-spacing: 0.18em;
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}
</style>
