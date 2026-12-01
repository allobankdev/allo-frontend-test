<template>
  <v-container
    class="py-8"
    max-width="1400"
  >
    <header class="mb-6">
      <h1 class="text-h4 text-md-h3">
        SpaceX rockets
      </h1>
      <p class="text-body-1 text-medium-emphasis">
        Every rocket SpaceX has built, from Falcon 1 to Starship.
      </p>
    </header>

    <StateView
      empty-title="No rockets yet"
      :status="status"
    >
      <RocketGrid :rockets="rockets" />
    </StateView>
  </v-container>
</template>

<script lang="ts" setup>
  import { computed } from 'vue'
  import StateView from '@/shared/components/StateView.vue'
  import type { ViewStatus } from '@/shared/types'
  import RocketGrid from '@/features/rockets/components/RocketGrid.vue'
  import { SAMPLE_ROCKETS } from '@/features/rockets/data/sampleRockets'

  const rockets = SAMPLE_ROCKETS
  const status = computed<ViewStatus>(() => rockets.length === 0 ? 'empty' : 'success')
</script>
