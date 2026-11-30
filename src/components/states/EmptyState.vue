<template>
  <div class="empty-state">
    <div class="empty-state__art">
      <EmptyIllustration />
    </div>
    <div class="empty-state__body">
      <h2 class="empty-state__title">
        {{ title }}
      </h2>
      <p
        v-if="message"
        class="empty-state__message"
      >
        {{ message }}
      </p>
    </div>
    <div
      v-if="$slots.actions"
      class="empty-state__actions"
    >
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import EmptyIllustration from '@/components/illustrations/EmptyIllustration.vue'

  defineProps<{
    title: string
    message?: string
  }>()

  defineSlots<{
    actions?: () => unknown
  }>()
</script>

<style scoped>
.empty-state {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  justify-items: center;
  gap: var(--app-space-4);
  padding: var(--app-space-7) var(--app-space-5);
  border: 1px dashed rgba(var(--v-border-color), calc(var(--v-border-opacity) * 2));
  border-radius: var(--app-radius-lg);
  text-align: center;
  animation: app-fade-up var(--app-duration-slow) var(--app-ease-out) both;
}

.empty-state__art {
  width: min(160px, 100%);
  aspect-ratio: 4 / 3;
  color: rgb(var(--v-theme-on-surface-variant));
}

.empty-state__body {
  display: grid;
  gap: var(--app-space-2);
  max-width: 44ch;
}

.empty-state__title {
  font-size: 1.375rem;
}

.empty-state__message {
  color: rgb(var(--v-theme-on-surface-variant));
}

.empty-state__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--app-space-2);
}

@media (max-width: 239.98px) {
  .empty-state {
    padding-inline: var(--app-space-3);
  }
}
</style>
