<template>
  <v-container>
    <v-btn
      to="/"
      variant="text"
      prepend-icon="mdi-arrow-left"
      class="mb-4"
    >
      Back to rockets
    </v-btn>

    <LoadingState
      v-if="status === 'loading'"
      message="Loading rocket..."
    />

    <ErrorState
      v-else-if="status === 'error'"
      :message="errorMessage"
      @retry="load"
    />

    <v-alert
      v-else-if="!rocket"
      type="info"
      variant="tonal"
      title="Rocket not found"
    />

    <v-card v-else>
      <RocketImage
        :src="rocket.imageUrl"
        :alt="rocket.name"
        :height="320"
      />
      <v-card-title class="text-h5 text-wrap">
        {{ rocket.name }}
      </v-card-title>
      <v-card-text>
        <p class="mb-6">
          {{ formatText(rocket.description, 'No description available.') }}
        </p>
        <v-list
          density="compact"
          lines="one"
        >
          <v-list-item
            title="Cost per launch"
            :subtitle="formatCost(rocket.launchCost)"
          />
          <v-list-item
            title="Country"
            :subtitle="formatText(rocket.country)"
          />
          <v-list-item
            title="First flight"
            :subtitle="formatDate(rocket.firstFlight)"
          />
        </v-list>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchRocketById } from '@/services/rocketApi'
import { useRocketStore } from '@/stores/rockets'
import type { Rocket } from '@/types/rocket'
import { formatCost, formatDate, formatText } from '@/utils/format'

const route = useRoute()
const store = useRocketStore()
const id = String((route.params as Record<string, string>).id)

const rocket = ref<Rocket | null>(null)
const status = ref<'loading' | 'success' | 'error'>('loading')
const errorMessage = ref('')

async function load() {
  status.value = 'loading'
  errorMessage.value = ''

  // Reuse what the list already loaded (also covers rockets added locally).
  const cached = store.findById(id)
  if (cached) {
    rocket.value = cached
    status.value = 'success'
    return
  }
  // Local rockets only exist in the store, so there is nothing to fetch for them.
  if (id.startsWith('local-')) {
    status.value = 'success'
    return
  }

  try {
    rocket.value = await fetchRocketById(id)
    status.value = 'success'
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Something went wrong'
    status.value = 'error'
  }
}

onMounted(load)
</script>