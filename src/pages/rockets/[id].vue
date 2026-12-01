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

    <RocketDetailView
      v-if="rocket"
      :rocket="rocket"
    />
    <NotFoundView
      v-else
      message="We could not find a rocket with that id."
      title="Rocket not found"
    />
  </v-container>
</template>

<script lang="ts" setup>
  import { computed } from 'vue'
  import { useRoute } from 'vue-router/auto'
  import NotFoundView from '@/shared/components/NotFoundView.vue'
  import RocketDetailView from '@/features/rockets/components/RocketDetailView.vue'
  import { findSampleRocket } from '@/features/rockets/data/sampleRockets'

  const route = useRoute('/rockets/[id]')
  const rocket = computed(() => findSampleRocket(route.params.id))
</script>
