<template>
  <v-container class="py-8">
    <div class="mb-6">
      <v-btn
        prepend-icon="mdi-arrow-left"
        to="/"
        variant="text"
      >
        Back to Rockets
      </v-btn>
    </div>

    <StateFeedback
      v-if="store.detailStatus === 'loading' || store.detailStatus === 'idle'"
      mode="loading-detail"
    />

    <StateFeedback
      v-else-if="store.detailStatus === 'error' || !rocket"
      :message="store.detailError || 'Rocket details could not be loaded.'"
      mode="error"
      @retry="handleRetry"
    />

    <RocketDetailCard
      v-else
      :rocket="rocket"
    />
  </v-container>
</template>

<script lang="ts" setup>
  import { computed, onUnmounted, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import { useRocketStore } from '@/stores/rocketStore'

  const route = useRoute('/rockets/[id]')
  const store = useRocketStore()

  const rocketId = computed(() => String(route.params.id))
  const rocket = computed(() => store.getRocketById(rocketId.value))

  let activeController: AbortController | null = null

  function loadDetail (id: string, force = false) {
    activeController?.abort()
    activeController = new AbortController()
    store.fetchRocketById(id, { force, signal: activeController.signal })
  }

  function handleRetry () {
    loadDetail(rocketId.value, true)
  }

  watch(
    rocketId,
    newId => {
      if (newId) {
        loadDetail(newId, false)
      }
    },
    { immediate: true },
  )

  onUnmounted(() => {
    activeController?.abort()
  })
</script>
