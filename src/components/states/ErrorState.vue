<template>
  <div
    class="error-state"
    :class="{ 'error-state--compact': compact }"
    role="alert"
  >
    <div
      v-if="!compact"
      class="error-state__art"
    >
      <ErrorIllustration />
    </div>
    <div class="error-state__body">
      <h2 class="error-state__title">
        {{ title }}
      </h2>
      <p class="error-state__message">
        {{ message }}
      </p>
    </div>
    <v-btn
      class="error-state__retry"
      :class="{ 'error-state__retry--spinning': retrying }"
      :color="compact ? 'secondary' : 'primary'"
      :variant="compact ? 'tonal' : 'flat'"
      :size="compact ? 'small' : 'default'"
      :disabled="retrying"
      :aria-busy="retrying"
      @click="emit('retry')"
    >
      <template #prepend>
        <AppIcon
          :icon="mdiRefresh"
          class="error-state__retry-icon"
          motion="spin"
        />
      </template>
      {{ retrying ? 'Retrying' : 'Try again' }}
    </v-btn>
  </div>
</template>

<script setup lang="ts">
  import { mdiRefresh } from '@mdi/js'
  import ErrorIllustration from '@/components/illustrations/ErrorIllustration.vue'
  import AppIcon from '@/components/app/AppIcon.vue'

  withDefaults(defineProps<{
    title?: string
    message: string
    retrying?: boolean
    compact?: boolean
  }>(), {
    title: 'Something went wrong',
    retrying: false,
    compact: false,
  })

  const emit = defineEmits<{
    retry: []
  }>()
</script>

<style scoped>
.error-state {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  justify-items: center;
  gap: var(--app-space-4);
  padding: var(--app-space-7) var(--app-space-5);
  border: var(--app-hairline);
  border-radius: var(--app-radius-lg);
  background: rgb(var(--v-theme-surface));
  text-align: center;
  animation: app-fade-up var(--app-duration-slow) var(--app-ease-out) both;
}

.error-state__art {
  width: min(160px, 100%);
  aspect-ratio: 4 / 3;
  color: rgb(var(--v-theme-on-surface-variant));
}

.error-state__body {
  display: grid;
  gap: var(--app-space-2);
  max-width: 44ch;
}

.error-state__title {
  font-size: 1.375rem;
}

.error-state__message {
  color: rgb(var(--v-theme-on-surface-variant));
}

.error-state--compact {
  grid-template-columns: 1fr auto;
  justify-items: start;
  align-items: center;
  padding: var(--app-space-4);
  text-align: start;
}

.error-state--compact .error-state__title {
  font-size: 1rem;
}

.error-state--compact .error-state__message {
  font-size: 0.875rem;
}

.error-state__retry--spinning .error-state__retry-icon {
  animation: error-state-spin 0.9s linear infinite;
}

.error-state__retry:not(.error-state__retry--spinning):hover .error-state__retry-icon {
  transform: rotate(-90deg);
}

.error-state__retry-icon {
  transition: transform var(--app-duration-base) var(--app-ease-spring);
}

@keyframes error-state-spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 239.98px) {
  .error-state {
    padding-inline: var(--app-space-3);
  }
}
</style>
