<script setup lang="ts">
import { computed } from 'vue'

type FeedbackState = 'loading' | 'error' | 'empty'

const props = withDefaults(
  defineProps<{
    state: FeedbackState
    message?: string
    actionLabel?: string
  }>(),
  {
    message: '',
    actionLabel: '',
  },
)

const emit = defineEmits<{
  action: []
}>()

const title = computed(() => {
  if (props.state === 'error') return 'Unable to load data'
  if (props.state === 'empty') return 'No rockets found'
  return 'Loading'
})

const label = computed(() => props.actionLabel || (props.state === 'error' ? 'Retry' : 'Reset Filters'))
</script>

<template>
  <v-card
    v-if="state === 'loading'"
    class="feedback pa-10 text-center"
    variant="tonal"
    aria-live="polite"
  >
    <v-progress-circular
      color="primary"
      indeterminate
      size="48"
    />
    <p class="text-body-1 mt-4 mb-0">
      Loading rockets...
    </p>
  </v-card>

  <v-card
    v-else
    class="feedback pa-10 text-center"
    variant="tonal"
  >
    <v-icon
      :icon="state === 'error' ? 'mdi-alert-circle-outline' : 'mdi-rocket-launch-outline'"
      color="primary"
      size="56"
    />
    <h2 class="text-h6 mt-4">
      {{ title }}
    </h2>
    <p
      v-if="message"
      class="text-body-2 text-medium-emphasis mt-2 mb-0"
    >
      {{ message }}
    </p>
    <v-btn
      class="mt-6"
      color="primary"
      :prepend-icon="state === 'error' ? 'mdi-refresh' : 'mdi-filter-off-outline'"
      @click="emit('action')"
    >
      {{ label }}
    </v-btn>
  </v-card>
</template>
