<template>
  <v-container class="py-6 py-md-8">
    <div class="mb-6">
      <v-btn
        prepend-icon="mdi-arrow-left"
        to="/"
        variant="text"
      >
        Back to Rockets
      </v-btn>
    </div>

    <v-card
      v-if="store.detailStatus === 'loading'"
      border
      class="overflow-hidden"
      rounded="lg"
    >
      <v-row no-gutters>
        <v-col
          cols="12"
          md="5"
        >
          <v-skeleton-loader
            height="340"
            type="image"
          />
        </v-col>
        <v-col
          cols="12"
          md="7"
        >
          <v-skeleton-loader
            class="pa-4"
            type="article, actions"
          />
        </v-col>
      </v-row>
    </v-card>

    <StateFeedback
      v-else-if="store.detailStatus === 'error'"
      :action-icon="canRetry ? 'mdi-refresh' : undefined"
      :action-label="canRetry ? 'Retry' : undefined"
      color="error"
      icon="mdi-alert-circle-outline"
      :message="store.detailError || 'Unable to load rocket details.'"
      title="Failed to Load Rocket Details"
      @action="retryDetail"
    >
      <template #secondary-action>
        <v-btn
          prepend-icon="mdi-arrow-left"
          to="/"
          variant="outlined"
        >
          Back to Rockets
        </v-btn>
      </template>
    </StateFeedback>

    <RocketDetailCard
      v-else-if="store.currentRocket"
      :rocket="store.currentRocket"
    />
  </v-container>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, watch } from 'vue'
import { useRoute } from 'vue-router'
import RocketDetailCard from '@/components/RocketDetailCard.vue'
import StateFeedback from '@/components/StateFeedback.vue'
import { useRocketStore } from '@/stores/rockets'

const route = useRoute()
const store = useRocketStore()

let activeController: AbortController | null = null

const rocketId = computed(() => {
  const params = route.params as Record<string, string | string[] | undefined>
  const raw = params.id
  return Array.isArray(raw) ? (raw[0] ?? '') : (raw ?? '')
})

const canRetry = computed(() => !rocketId.value.startsWith('local-'))

function loadDetail (id: string, force = false): void {
  if (!id) {
    return
  }
  activeController?.abort()
  activeController = new AbortController()
  void store.loadRocketById(id, { force, signal: activeController.signal })
}

function retryDetail (): void {
  loadDetail(rocketId.value, true)
}

watch(
  rocketId,
  (id) => {
    loadDetail(id)
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  activeController?.abort()
})
</script>
