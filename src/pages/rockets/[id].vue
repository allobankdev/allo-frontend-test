<template>
  <v-container class="py-6">
    <v-btn
      class="mb-4"
      color="primary"
      prepend-icon="mdi-arrow-left"
      variant="text"
      @click="goBack"
    >
      Back to list
    </v-btn>

    <ErrorState
      v-if="store.detailNotFound"
      :retryable="false"
      icon="mdi-rocket-outline"
      message="This rocket does not exist. Rockets you added are lost when the page reloads."
      title="Rocket not found"
    >
      <template #actions>
        <v-btn
          :to="{ name: '/' }"
          color="primary"
          variant="flat"
        >
          Go to rocket list
        </v-btn>
      </template>
    </ErrorState>

    <ErrorState
      v-else-if="store.detailStatus === 'error'"
      :message="store.detailError"
      title="Could not load this rocket"
      @retry="loadRocket(route.params.id)"
    />

    <RocketDetail
      v-else-if="rocket"
      :photos="store.galleryFor(rocket)"
      :rocket="rocket"
    />

    <LoadingState
      v-else
      message="Loading rocket…"
    />
  </v-container>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useRocketsStore } from '@/stores/rockets'
  import ErrorState from '@/components/common/ErrorState.vue'
  import LoadingState from '@/components/common/LoadingState.vue'
  import RocketDetail from '@/components/rocket/RocketDetail.vue'
  import { APP_TITLE } from '@/config'

  definePage({ meta: { title: 'Rocket' } })

  const store = useRocketsStore()
  const route = useRoute('/rockets/[id]')
  const router = useRouter()

  const rocket = computed(() => store.getById(route.params.id))

  let controller: AbortController | null = null

  function loadRocket (id: string) {
    controller?.abort()
    controller = new AbortController()
    store.fetchRocketById(id, { signal: controller.signal })
  }

  // Lifecycle: load on first render and again whenever the id changes while
  // this page stays mounted (Vue Router reuses the component).
  watch(() => route.params.id, id => loadRocket(id), { immediate: true })

  // Extra gallery photos, once the rocket is known (and again for another rocket).
  let photosController: AbortController | null = null
  watch(() => rocket.value?.id, () => {
    photosController?.abort()
    if (!rocket.value) return
    photosController = new AbortController()
    store.fetchGalleryPhotos(rocket.value, { signal: photosController.signal })
  }, { immediate: true })

  // Show the rocket's name in the browser tab once it is known.
  watch(rocket, value => {
    if (value) document.title = `${value.name} · ${APP_TITLE}`
  }, { immediate: true })

  // Lifecycle: cancel a request that is still running when the user leaves.
  onBeforeUnmount(() => {
    controller?.abort()
    photosController?.abort()
  })

  // Go back in history when we came from the list (keeps its ?q= filter and
  // scroll position); fall back to the list for direct visits.
  function goBack () {
    if (window.history.state?.back) router.back()
    else router.push({ name: '/' })
  }
</script>
