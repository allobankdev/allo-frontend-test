<template>
  <LoadingState
    v-if="status === 'loading' || status === 'idle'"
    message="Loading rocket details…"
  />

  <ErrorState
    v-else-if="status === 'error'"
    :message="error"
    title="Couldn't load this rocket"
    @retry="reload"
  />

  <div v-else-if="rocket">
    <RocketImage
      :alt="rocket.name"
      :src="rocket.imageUrl"
    />

    <div class="pa-6">
      <h2 class="text-h5 font-weight-bold mb-4">
        {{ rocket.name }}
      </h2>

      <p :class="{ 'font-italic text-medium-emphasis': !rocket.description }">
        {{ rocket.description ?? 'No description available' }}
      </p>

      <v-list class="mt-4 bg-transparent">
        <RocketSpec
          icon="mdi-cash"
          label="Cost per launch"
          :value="formatCost(rocket.launchCost)"
        />
        <RocketSpec
          icon="mdi-flag-outline"
          label="Country"
          :value="rocket.country"
        />
        <RocketSpec
          icon="mdi-calendar-outline"
          label="First flight"
          :value="formatDate(rocket.firstFlight)"
        />
      </v-list>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { toRef } from 'vue'
  import ErrorState from '@/components/common/ErrorState.vue'
  import LoadingState from '@/components/common/LoadingState.vue'
  import RocketImage from '@/components/rocket/RocketImage.vue'
  import RocketSpec from '@/components/rocket/RocketSpec.vue'
  import { useRocketDetail } from '@/composables/useRocketDetail'

  const props = defineProps<{ rocketId: string }>()

  const { rocket, status, error, reload } = useRocketDetail(toRef(props, 'rocketId'))

  function formatCost (cost: number | null): string | null {
    if (cost === null) return null
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(cost)
  }

  function formatDate (date: string | null): string | null {
    if (!date) return null
    const parsed = new Date(date)
    if (Number.isNaN(parsed.getTime())) return date
    return parsed.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  }
</script>
