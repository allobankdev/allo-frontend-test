<template>
  <v-container
    class="py-8"
    max-width="1200"
  >
    <v-btn
      class="mb-4"
      prepend-icon="mdi-arrow-left"
      to="/"
      variant="text"
    >
      All rockets
    </v-btn>

    <NotFoundView
      v-if="status === 'not-found'"
      message="We could not find a rocket with that id."
      title="Rocket not found"
    />

    <StateView
      v-else
      :error-message="error ?? undefined"
      loading-label="Loading rocket..."
      :status="status"
      @retry="retry"
    >
      <RocketDetailView
        v-if="rocket"
        :rocket="rocket"
      />
    </StateView>
  </v-container>
</template>

<script lang="ts" setup>
  import { useRoute } from 'vue-router/auto'
  import NotFoundView from '@/shared/components/NotFoundView.vue'
  import StateView from '@/shared/components/StateView.vue'
  import RocketDetailView from '@/features/rockets/components/RocketDetailView.vue'
  import { useRocketDetail } from '@/features/rockets/composables/useRocketDetail'

  const route = useRoute('/rockets/[id]')
  const { rocket, status, error, retry } = useRocketDetail(() => route.params.id)
</script>
