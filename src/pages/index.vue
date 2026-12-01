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
      :error-message="error ?? undefined"
      loading-label="Loading rockets..."
      :status="viewStatus"
      @retry="retry"
    >
      <template #loading>
        <RocketGridSkeleton />
      </template>

      <RocketGrid :rockets="rockets" />
    </StateView>
  </v-container>
</template>

<script lang="ts" setup>
  import { computed } from 'vue'
  import StateView from '@/shared/components/StateView.vue'
  import type { ViewStatus } from '@/shared/types'
  import RocketGrid from '@/features/rockets/components/RocketGrid.vue'
  import RocketGridSkeleton from '@/features/rockets/components/RocketGridSkeleton.vue'
  import { useRocketList } from '@/features/rockets/composables/useRocketList'

  const { rockets, status, error, retry } = useRocketList()

  const viewStatus = computed<ViewStatus>(() => {
    if (status.value === 'error') {
      return 'error'
    }
    if (status.value !== 'success') {
      return 'loading'
    }
    return rockets.value.length === 0 ? 'empty' : 'success'
  })
</script>
