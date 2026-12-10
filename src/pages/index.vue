<!-- Rocket list screen. -->
<template>
  <h1 class="text-h4 mb-6">
    SpaceX rockets
  </h1>

  <AsyncState
    :status="store.status"
    :error="store.error"
    loading-text="Loading rockets…"
    error-title="Could not load the rockets"
    @retry="store.load"
  >
    <v-row>
      <v-col
        v-for="rocket in store.rockets"
        :key="rocket.id"
        cols="12"
        sm="6"
        md="4"
      >
        <RocketCard :rocket="rocket" />
      </v-col>
    </v-row>
  </AsyncState>
</template>

<script lang="ts" setup>
  import { onMounted } from 'vue'
  import { useRocketStore } from '@/stores/rockets'

  const store = useRocketStore()

  // Load when the screen opens. The store skips the request if the list is already loaded.
  onMounted(() => {
    store.load()
  })
</script>
