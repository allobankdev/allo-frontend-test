<template>
  <v-container class="py-6" max-width="1180">
    <v-btn class="mb-4 ml-n2" prepend-icon="mdi-arrow-left" variant="text" @click="goBack">
      Back to rockets
    </v-btn>

    <RocketDetailSkeleton v-if="status === 'loading'" />
    <ErrorState
      v-else-if="status === 'error'"
      :message="error ?? ''"
      title="Could not load this rocket"
      @retry="retry"
    />
    <EmptyState
      v-else-if="status === 'not-found' || !rocket"
      icon="mdi-rocket-outline"
      message="It may have been removed, or the link is wrong."
      title="Rocket not found"
    >
      <v-btn to="/" variant="tonal">See all rockets</v-btn>
    </EmptyState>
    <RocketDetails v-else :rocket="rocket" />
  </v-container>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useRocketDetail } from '@/composables/useRocketDetail'

const APP_TITLE = 'SpaceX Rockets'

const route = useRoute()
const router = useRouter()
const id = computed(() => String((route.params as { id?: string }).id ?? ''))
const { rocket, status, error, retry } = useRocketDetail(id)

watch(
  () => rocket.value?.name,
  name => {
    document.title = name ? `${name} | ${APP_TITLE}` : APP_TITLE
  },
  { immediate: true },
)
onBeforeUnmount(() => {
  document.title = APP_TITLE
})

/** Go back to the list with its filters when the user came from there; else open the list. */
function goBack(): void {
  if (router.options.history.state.back) router.back()
  else router.push('/')
}
</script>
