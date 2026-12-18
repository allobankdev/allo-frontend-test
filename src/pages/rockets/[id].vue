<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRocketStore } from '@/stores/rocketStore'
import type { Rocket } from '@/types/rocket'
import { formatCurrency, formatDate, orFallback } from '@/utils/format'
import AsyncState from '@/components/AsyncState.vue'
import RocketImage from '@/components/RocketImage.vue'

const props = defineProps<{ id: string }>()
const store = useRocketStore()

const rocket = ref<Rocket | null>(null)
const loading = ref(false)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    rocket.value = await store.getRocketById(Number(props.id))
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Failed to load rocket'
  } finally {
    loading.value = false
  }
}

onMounted(load)
watch(() => props.id, load)
</script>

<template>
  <v-btn
    variant="text"
    prepend-icon="mdi-arrow-left"
    class="mb-4"
    :to="{ name: 'rocket-list' }"
  >
    Back
  </v-btn>

  <AsyncState
    :loading="loading"
    :error="error"
    @retry="load"
  >
    <v-card v-if="rocket">
      <RocketImage
        :src="rocket.image_url"
        :alt="orFallback(rocket.full_name)"
        height="360"
      />
      <v-card-title class="text-h5">
        {{ orFallback(rocket.full_name) }}
      </v-card-title>
      <v-card-text>
        <p class="mb-6">
          {{ orFallback(rocket.description) }}
        </p>
        <v-list density="compact">
          <v-list-item
            title="Cost per launch"
            :subtitle="formatCurrency(rocket.launch_cost)"
          />
          <v-list-item
            title="Country"
            :subtitle="orFallback(rocket.manufacturer?.country_code)"
          />
          <v-list-item
            title="First flight"
            :subtitle="formatDate(rocket.maiden_flight)"
          />
        </v-list>
      </v-card-text>
    </v-card>
  </AsyncState>
</template>