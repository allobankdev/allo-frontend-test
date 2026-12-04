<template>
  <v-container class="py-8 py-md-12">
    <v-btn class="mb-6" variant="text" prepend-icon="mdi-arrow-left" @click="router.push('/')">Back to rockets</v-btn>

    <LoadingState v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchDetail" />
    <v-card v-else-if="rocket" rounded="lg" variant="outlined" class="overflow-hidden">
      <v-img v-if="rocket.image_url" :src="rocket.image_url" height="clamp(240px, 45vw, 420px)" cover>
        <template #placeholder><div class="image-placeholder"><v-icon size="64">mdi-rocket-launch</v-icon><span>Loading image...</span></div></template>
        <template #error><div class="image-placeholder"><v-icon size="64">mdi-rocket-launch</v-icon><span>Image unavailable</span></div></template>
      </v-img>
      <div v-else class="image-placeholder missing-image"><v-icon size="64">mdi-rocket-launch</v-icon><span>Image unavailable</span></div>

      <v-card-text class="pa-5 pa-md-8">
        <p class="text-overline text-primary mb-1">SPACEX ROCKET</p>
        <h1 class="text-h4 text-md-h3 font-weight-bold mb-4">{{ rocket.full_name || 'Unnamed Rocket' }}</h1>
        <p class="text-body-1 text-medium-emphasis description">{{ rocket.description || 'No description available.' }}</p>
        <v-divider class="my-7" />
        <h2 class="text-h6 mb-5">Rocket information</h2>
        <v-row>
          <v-col cols="12" sm="4">
            <p class="text-body-2 text-medium-emphasis mb-1">Cost per launch</p>
            <p class="text-h6">{{ formattedCost }}</p>
          </v-col>
          <v-col cols="12" sm="4">
            <p class="text-body-2 text-medium-emphasis mb-1">Country</p>
            <p class="text-h6">{{ rocket.manufacturer?.country_code || 'Not available' }}</p>
          </v-col>
          <v-col cols="12" sm="4">
            <p class="text-body-2 text-medium-emphasis mb-1">First flight</p>
            <p class="text-h6">{{ formattedFlight }}</p>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Rocket } from '@/types/rocket'
import { getRocketById } from '@/services/rocketService'
import { useRockets } from '@/composables/useRockets'
import LoadingState from '@/components/LoadingState.vue'
import ErrorState from '@/components/ErrorState.vue'

const route = useRoute()
const router = useRouter()
const { rockets } = useRockets()
const rocket = ref<Rocket | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const formattedCost = computed(() => {
  if (rocket.value?.launch_cost == null) return 'Not available'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(rocket.value.launch_cost)
})

const formattedFlight = computed(() => {
  const date = rocket.value?.maiden_flight
  if (!date || Number.isNaN(Date.parse(date))) return 'Not available'
  return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
})

async function fetchDetail() {
  const id = Number(route.params.id)
  if (!Number.isInteger(id)) {
    rocket.value = null
    error.value = 'Invalid rocket ID.'
    return
  }

  loading.value = true
  error.value = null
  rocket.value = null
  try {
    const existing = rockets.value.find((item) => item.id === id)
    rocket.value = existing ?? await getRocketById(id)
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load rocket detail.'
  } finally {
    loading.value = false
  }
}

watch(() => route.params.id, () => { void fetchDetail() }, { immediate: true })
</script>

<style scoped>
.image-placeholder {
  display: flex;
  height: 100%;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: #f0eee8;
  color: #282828;
}

.missing-image {
  min-height: 280px;
  border-bottom: 4px solid #ffbc25;
}

.description {
  white-space: pre-line;
  line-height: 1.8;
}

.v-card {
  border-top: 4px solid #ffbc25;
}
</style>
