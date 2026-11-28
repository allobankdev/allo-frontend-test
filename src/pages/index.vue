<template>
  <section>
    <header class="mb-6">
      <h1 class="text-h4 font-weight-bold">
        Rockets
      </h1>
      <p
        v-if="listStatus === 'success'"
        class="text-medium-emphasis"
      >
        {{ rockets.length }} rockets
      </p>
    </header>
    <ErrorState
      v-if="listStatus === 'error'"
      :message="listError"
      @retry="loadRockets"
    />
    <RocketListSkeleton v-else-if="listStatus !== 'success'" />
    <v-row v-else>
      <v-col
        v-for="rocket in rockets"
        :key="rocket.id"
        cols="12"
        lg="4"
        sm="6"
      >
        <RocketCard :rocket="rocket" />
      </v-col>
    </v-row>
  </section>
</template>

<script lang="ts" setup>
  import { storeToRefs } from 'pinia'
  import { onMounted } from 'vue'
  import { useAbortController } from '@/composables/useAbortController'
  import { useRocketStore } from '@/stores/rockets'

  const rocketStore = useRocketStore()
  const { rockets, listStatus, listError } = storeToRefs(rocketStore)
  const { nextSignal } = useAbortController()

  function loadRockets () {
    rocketStore.fetchRockets(nextSignal())
  }

  onMounted(() => {
    if (listStatus.value !== 'success') {
      loadRockets()
    }
  })
</script>
