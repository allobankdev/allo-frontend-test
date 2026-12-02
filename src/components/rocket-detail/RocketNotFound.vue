<template>
  <EmptyState
    class="rocket-not-found"
    title="This rocket is not on the manifest"
    :message="message"
  >
    <template #actions>
      <v-btn
        to="/"
        color="primary"
        variant="flat"
      >
        <template #prepend>
          <AppIcon
            :icon="mdiArrowLeft"
            motion="nudge-left"
          />
        </template>
        Browse all rockets
      </v-btn>
    </template>
  </EmptyState>
</template>

<script setup lang="ts">
  /**
   * Unknown id: API 404, malformed id, or a locally added rocket that no
   * longer exists in this browser.
   */
  import { mdiArrowLeft } from '@mdi/js'
  import { computed } from 'vue'
  import EmptyState from '@/components/states/EmptyState.vue'
  import { isLocalRocketId } from '@/features/rockets/model'
  import AppIcon from '@/components/app/AppIcon.vue'

  const props = defineProps<{
    id: string
  }>()

  const message = computed(() => isLocalRocketId(props.id)
    ? 'Rockets you add are saved in this browser only, and this one is not here anymore.'
    : `We could not find a rocket with id "${props.id}". It may have been removed from Launch Library 2.`)
</script>
