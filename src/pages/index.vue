<template>
  <v-container>
    <div class="d-flex flex-wrap align-center ga-3 mb-4">
      <h1 class="text-h4 mr-auto">
        SpaceX Rockets
      </h1>
      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        @click="showForm = true"
      >
        Add rocket
      </v-btn>
    </div>

    <AsyncState
      :error="store.error"
      :status="store.status"
      @retry="store.loadRockets"
    >
      <template #loading>
        <v-row>
          <v-col
            v-for="n in 8"
            :key="n"
            cols="12"
            lg="3"
            md="4"
            sm="6"
          >
            <RocketCardSkeleton />
          </v-col>
        </v-row>
      </template>
      <RocketFilterBar
        v-model:cost-only="costOnly"
        v-model:search="search"
        v-model:sort="sort"
        v-model:status="status"
        :count="filtered.length"
        :is-filtered="isFiltered"
        :total="store.rockets.length"
        @reset="reset"
      />
      <v-row v-if="filtered.length">
        <v-col
          v-for="rocket in filtered"
          :key="rocket.id"
          cols="12"
          lg="3"
          md="4"
          sm="6"
        >
          <RocketCard :rocket="rocket" />
        </v-col>
      </v-row>
      <div
        v-else
        class="text-center text-medium-emphasis py-12"
      >
        <p class="mb-3">
          No rockets match your filters.
        </p>
        <v-btn
          variant="tonal"
          @click="reset"
        >
          Reset filters
        </v-btn>
      </div>
    </AsyncState>

    <RocketForm
      v-model="showForm"
      @submit="store.addRocket"
    />
  </v-container>
</template>

<script lang="ts" setup>
  import { onMounted, ref, toRef } from 'vue'
  import { useRocketFilter } from '@/composables/useRocketFilter'
  import { useRocketStore } from '@/stores/rockets'

  const store = useRocketStore()
  const showForm = ref(false)

  const { search, status, costOnly, sort, filtered, isFiltered, reset } = useRocketFilter(toRef(store, 'rockets'))

  onMounted(() => {
    if (store.status === 'idle' || store.status === 'error') {
      store.loadRockets()
    }
  })
</script>
