<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <v-btn
        data-testid="back-to-list-button"
        prepend-icon="mdi-arrow-left"
        variant="text"
        @click="goBack"
      >
        Back to Rockets
      </v-btn>
    </div>

    <StateFeedback
      v-if="detailLoading"
      mode="loading"
      variant="detail"
    />

    <StateFeedback
      v-else-if="detailError || !detailRocket"
      action-label="Back to Rockets"
      :message="detailError || 'Unable to display rocket details.'"
      mode="error"
      :show-retry="!detailNotFound"
      :title="detailNotFound ? 'Rocket not found' : 'Failed to load rocket details'"
      @action="goBack"
      @retry="handleRetry"
    />

    <RocketDetailView
      v-else
      :rocket="detailRocket"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { useRocketStore } from '@/stores/rocketStore'

const route = useRoute()
const router = useRouter()
const store = useRocketStore()
const { detailRocket, detailLoading, detailError, detailNotFound } = storeToRefs(store)

const rocketId = computed(() => {
  const params = route.params as { id?: string | string[] }
  const raw = params.id
  return Array.isArray(raw) ? (raw[0] ?? '') : (raw ?? '')
})

watch(
  rocketId,
  id => {
    store.loadRocketDetail(id)
  },
  { immediate: true },
)

onUnmounted(() => {
  store.cancelDetailRequest()
})

function handleRetry () {
  if (rocketId.value) {
    store.loadRocketDetail(rocketId.value)
  }
}

function goBack () {
  router.push('/')
}
</script>
