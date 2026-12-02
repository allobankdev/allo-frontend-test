<template>
  <div
    class="rocket-stat"
    :class="{ 'rocket-stat--muted': muted }"
    :style="{ '--stat-index': index }"
  >
    <dt class="rocket-stat__label">
      <AppIcon
        v-if="icon"
        :icon="icon"
        size="16"
        class="rocket-stat__icon"
        aria-hidden="true"
        :motion="iconMotion"
      />
      {{ label }}
    </dt>
    <dd class="rocket-stat__body">
      <div
        class="rocket-stat__value"
        :title="title"
      >
        <slot>{{ value }}</slot>
      </div>
      <span
        v-if="hint || $slots.hint"
        class="rocket-stat__hint"
      >
        <slot name="hint">{{ hint }}</slot>
      </span>
      <slot name="footer" />
    </dd>
  </div>
</template>

<script setup lang="ts">
  import AppIcon from '@/components/app/AppIcon.vue'
  /**
   * One "key fact" tile. Renders a <dt>/<dd> pair, so place it inside a <dl>.
   * `muted` styles the value as missing data ("Not disclosed" etc).
   */
  withDefaults(defineProps<{
    label: string
    value?: string
    hint?: string | null
    /** Native tooltip on the value, e.g. the full unabbreviated number. */
    title?: string
    icon?: string
    iconMotion?: 'lift' | 'swing' | 'pulse'
    muted?: boolean
    /** Position in the grid, drives the staggered entrance. */
    index?: number
  }>(), {
    iconMotion: 'lift',
    value: '',
    hint: null,
    title: undefined,
    icon: undefined,
    muted: false,
    index: 0,
  })
</script>

<style scoped>
.rocket-stat {
  display: flex;
  flex-direction: column;
  gap: var(--app-space-3);
  min-width: 0;
  padding: var(--app-space-4) var(--app-space-5) var(--app-space-5);
  border: var(--app-hairline);
  border-radius: var(--app-radius-md);
  background: rgb(var(--v-theme-surface));
  animation: app-fade-up var(--app-duration-slow) var(--app-ease-out) both;
  animation-delay: calc(var(--stat-index, 0) * 60ms + 80ms);
  transition: border-color var(--app-duration-fast) var(--app-ease-standard),
    background-color var(--app-duration-fast) var(--app-ease-standard),
    transform var(--app-duration-base) var(--app-ease-out);
}

.rocket-stat:hover {
  border-color: color-mix(in srgb, rgb(var(--v-theme-secondary)) 45%, transparent);
  background: color-mix(in srgb, rgb(var(--v-theme-secondary)) 3%, rgb(var(--v-theme-surface)));
  transform: translateY(-2px);
}

.rocket-stat__label {
  display: flex;
  align-items: center;
  gap: var(--app-space-2);
  font-family: var(--app-font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.02em;
  color: rgb(var(--v-theme-on-surface-variant));
}

.rocket-stat__icon {
  opacity: 0.8;
}

.rocket-stat__body {
  display: flex;
  flex-direction: column;
  gap: var(--app-space-1);
  margin: 0;
  min-width: 0;
}

.rocket-stat__value {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--app-space-2);
  font-family: var(--app-font-display);
  font-size: clamp(1.5rem, 1.2rem + 1vw, 2rem);
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.rocket-stat--muted .rocket-stat__value {
  font-family: var(--app-font-body);
  font-size: 1.125rem;
  font-weight: 500;
  letter-spacing: 0;
  color: rgb(var(--v-theme-on-surface-variant));
}

.rocket-stat__hint {
  font-size: 0.8125rem;
  color: rgb(var(--v-theme-on-surface-variant));
}
</style>
