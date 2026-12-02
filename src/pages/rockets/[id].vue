<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useRocketStore } from '@/stores/rocket'
import StateFeedback from '@/components/StateFeedback.vue'

const route = useRoute('/rockets/[id]')
const { state, loadRocketDetail } = useRocketStore()

const rocketId = computed(() => Number(route.params.id))
const rocket = computed(() => state.selectedRocket)

const formattedCost = computed(() => {
  const cost = rocket.value?.launch_cost
  if (cost === null || cost === undefined || cost === '') {
    return 'Not disclosed'
  }

  const numericCost = Number(cost)
  if (!Number.isNaN(numericCost)) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(numericCost)
  }

  return String(cost)
})

const formattedCountry = computed(() => {
  return rocket.value?.manufacturer?.country_code || 'Unknown'
})

const formattedFirstFlight = computed(() => {
  const dateStr = rocket.value?.maiden_flight
  if (!dateStr) {
    return 'No flight recorded'
  }

  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) {
    return dateStr
  }

  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
})

function fetchDetail() {
  if (!Number.isNaN(rocketId.value) && rocketId.value > 0) {
    loadRocketDetail(rocketId.value)
  }
}

onMounted(fetchDetail)
watch(rocketId, fetchDetail)
</script>

<template>
  <v-container class="py-6" style="max-width: 960px">
    <v-btn to="/" variant="text" prepend-icon="mdi-arrow-left" class="mb-4">Back to Rockets</v-btn>

    <StateFeedback
      v-if="state.loadingDetail || state.errorDetail"
      :loading="state.loadingDetail"
      :error="state.errorDetail"
      variant="detail"
      @retry="fetchDetail"
    />

    <v-card v-else-if="rocket" elevation="2" class="overflow-hidden">
      <v-img
        v-if="rocket.image_url"
        :src="rocket.image_url"
        :alt="rocket.full_name"
        max-height="420"
        cover
        class="bg-grey-lighten-3"
      >
        <template #error>
          <div style="height: 300px" class="d-flex flex-column align-center justify-center bg-grey-lighten-3 text-medium-emphasis">
            <v-icon icon="mdi-rocket-launch-outline" size="64" />
            <span class="text-body-2 mt-2">Image unavailable</span>
          </div>
        </template>
      </v-img>

      <div
        v-else
        style="height: 280px"
        class="d-flex flex-column align-center justify-center bg-grey-lighten-3 text-medium-emphasis"
      >
        <v-icon icon="mdi-rocket-launch-outline" size="64" />
        <span class="text-body-2 mt-2">No image available</span>
      </div>

      <v-card-title class="d-flex align-center flex-wrap ga-2 text-h4 font-weight-bold pt-6 px-6">
        <span>{{ rocket.full_name || 'Unnamed Rocket' }}</span>
        <v-chip v-if="rocket.isLocal" color="secondary" size="small" variant="flat">Custom Added</v-chip>
      </v-card-title>

      <v-card-text class="px-6 pb-6">
        <p class="text-body-1 mb-6">{{ rocket.description || 'No description provided for this rocket.' }}</p>

        <v-divider class="mb-6" />

        <v-row>
          <v-col cols="12" sm="4">
            <div class="text-caption text-uppercase text-medium-emphasis font-weight-bold">Cost Per Launch</div>
            <div class="text-h6 mt-1">{{ formattedCost }}</div>
          </v-col>

          <v-col cols="12" sm="4">
            <div class="text-caption text-uppercase text-medium-emphasis font-weight-bold">Country</div>
            <div class="text-h6 mt-1">{{ formattedCountry }}</div>
          </v-col>

          <v-col cols="12" sm="4">
            <div class="text-caption text-uppercase text-medium-emphasis font-weight-bold">First Flight</div>
            <div class="text-h6 mt-1">{{ formattedFirstFlight }}</div>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-container>
</template>