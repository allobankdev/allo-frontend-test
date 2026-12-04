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

    <v-text-field
      v-model="search"
      clearable
      hide-details
      label="Filter by name or description"
      prepend-inner-icon="mdi-magnify"
      class="mb-6"
    />

    <AsyncState
      :error="store.error"
      :status="store.status"
      @retry="store.loadRockets"
    >
      <v-row v-if="filtered.length">
        <v-col
          v-for="rocket in filtered"
          :key="rocket.id"
          cols="12"
          md="4"
          sm="6"
          lg="3"
        >
          <RocketCard :rocket="rocket" />
        </v-col>
      </v-row>
      <div
        v-else
        class="text-center text-medium-emphasis py-12"
      >
        No rockets match your filter.
      </div>
    </AsyncState>

    <RocketForm
      v-model="showForm"
      @submit="store.addRocket"
    />
  </v-container>
</template>

<script lang="ts" setup>
  import { computed, onMounted, ref } from 'vue'
  import { useRocketStore } from '@/stores/rockets'

  const store = useRocketStore()
  const search = ref<string | null>('')
  const showForm = ref(false)

  const filtered = computed(() => {
    const term = (search.value ?? '').trim().toLowerCase()
    if (!term) {
      return store.rockets
    }
    return store.rockets.filter(rocket =>
      `${rocket.name} ${rocket.description ?? ''}`.toLowerCase().includes(term),
    )
  })

  onMounted(() => {
    if (store.status === 'idle' || store.status === 'error') {
      store.loadRockets()
    }
  })
</script>
