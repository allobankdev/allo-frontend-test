<!-- Rocket detail screen: /rockets/:id -->
<template>
  <v-btn
    to="/"
    variant="text"
    prepend-icon="mdi-arrow-left"
    class="mb-4"
  >
    Back to rockets
  </v-btn>

  <AsyncState
    :status="status"
    :error="error"
    loading-text="Loading rocket…"
    error-title="Could not load this rocket"
    @retry="retry"
  >
    <RocketDetails
      v-if="rocket"
      :rocket="rocket"
    />
  </AsyncState>
</template>

<script lang="ts" setup>
  import { useRoute } from 'vue-router'
  import { usePageTitle } from '@/composables/usePageTitle'
  import { useRocket } from '@/composables/useRocket'

  // The route name comes from this file's path, so `params.id` is typed.
  const route = useRoute('/rockets/[id]')
  const { rocket, status, error, retry } = useRocket(() => route.params.id)

  usePageTitle(() => rocket.value?.name ?? null)
</script>
