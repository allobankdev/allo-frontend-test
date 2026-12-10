<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import StateFeedback from '@/components/StateFeedback.vue'
import { getApiErrorMessage, getRocketById } from '@/services/rocketApi'
import { useRocketStore } from '@/stores/rocketStore'
import type { Rocket } from '@/types/rocket'
import { PLACEHOLDER_IMAGE, formatDate, formatUsd, handleImageError } from '@/utils/formatters'

const route = useRoute()
const store = useRocketStore()

const rocket = ref<Rocket | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const rocketId = computed(() => String(route.params.id ?? ''))

const country = computed(() => rocket.value?.manufacturer?.country_code || 'Unknown')
const description = computed(() => rocket.value?.description?.trim() || 'No description available.')

async function loadRocket() {
  const customRocket = store.rockets.find(
    (item) => item.isCustom && item.id === rocketId.value,
  )

  if (customRocket) {
    rocket.value = customRocket
    error.value = null
    loading.value = false
    return
  }

  // Custom rockets only live in memory, so a refresh cannot recover them.
  if (rocketId.value.startsWith('custom-')) {
    error.value = 'This custom rocket is only available in the current session. Please add it again from the rocket list.'
    rocket.value = null
    loading.value = false
    return
  }

  loading.value = true
  error.value = null
  rocket.value = null

  try {
    rocket.value = await getRocketById(rocketId.value)
  } catch (requestError) {
    error.value = getApiErrorMessage(requestError)
  } finally {
    loading.value = false
  }
}

watch(rocketId, loadRocket, { immediate: true })
</script>

<template>
  <v-container
    class="py-8 py-md-12"
    max-width="1000"
  >
    <v-btn
      to="/"
      variant="text"
      prepend-icon="mdi-arrow-left"
      class="mb-4"
    >
      Back to Rockets
    </v-btn>

    <StateFeedback
      v-if="loading"
      state="loading"
    />

    <StateFeedback
      v-else-if="error"
      state="error"
      :message="error"
      @action="loadRocket"
    />

    <v-card
      v-else-if="rocket"
      class="pa-4 pa-md-6"
      variant="outlined"
    >
      <div class="d-flex align-center flex-wrap ga-3 mb-4">
        <h1 class="text-h4 text-md-h3 font-weight-bold">
          {{ rocket.full_name }}
        </h1>
        <v-chip
          v-if="rocket.isCustom"
          color="primary"
          size="small"
          variant="flat"
        >
          Custom
        </v-chip>
      </div>

      <img
        :src="rocket.image_url || PLACEHOLDER_IMAGE"
        :alt="`${rocket.full_name} rocket`"
        class="detail-image"
        @error="handleImageError"
      >

      <section class="mt-6">
        <h2 class="text-overline text-medium-emphasis">
          Description
        </h2>
        <p class="text-body-1 mb-0">
          {{ description }}
        </p>
      </section>

      <v-row class="mt-2">
        <v-col
          cols="12"
          sm="4"
        >
          <v-card
            class="h-100 pa-4"
            variant="tonal"
          >
            <v-icon
              icon="mdi-cash-multiple"
              color="primary"
            />
            <div class="text-caption text-medium-emphasis mt-2">
              Cost per Launch
            </div>
            <div class="text-body-1 font-weight-medium">
              {{ formatUsd(rocket.launch_cost) }}
            </div>
          </v-card>
        </v-col>

        <v-col
          cols="12"
          sm="4"
        >
          <v-card
            class="h-100 pa-4"
            variant="tonal"
          >
            <v-icon
              icon="mdi-earth"
              color="primary"
            />
            <div class="text-caption text-medium-emphasis mt-2">
              Country
            </div>
            <div class="text-body-1 font-weight-medium">
              {{ country }}
            </div>
          </v-card>
        </v-col>

        <v-col
          cols="12"
          sm="4"
        >
          <v-card
            class="h-100 pa-4"
            variant="tonal"
          >
            <v-icon
              icon="mdi-calendar-clock"
              color="primary"
            />
            <div class="text-caption text-medium-emphasis mt-2">
              First Flight
            </div>
            <div class="text-body-1 font-weight-medium">
              {{ formatDate(rocket.maiden_flight) }}
            </div>
          </v-card>
        </v-col>
      </v-row>
    </v-card>
  </v-container>
</template>
