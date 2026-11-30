<template>
  <div
    class="theme-switch"
    :class="{ 'theme-switch--large': large }"
    role="radiogroup"
    aria-label="Color theme"
  >
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      role="radio"
      class="theme-switch__option"
      :class="{ 'theme-switch__option--active': preference === option.value }"
      :aria-checked="preference === option.value"
      :tabindex="preference === option.value ? 0 : -1"
      :title="option.label"
      @click="pick(option.value, $event)"
      @keydown="onKeydown($event, option.value)"
    >
      <AppIcon
        :icon="option.icon"
        :motion="option.motion"
        size="18"
        class="theme-switch__icon"
      />
      <span class="visually-hidden">{{ option.label }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
  import { mdiMonitor, mdiWeatherNight, mdiWeatherSunny } from '@mdi/js'
  import { nextTick } from 'vue'
  import { useThemePreference } from '@/composables/useThemePreference'
  import type { ThemePreference } from '@/plugins/vuetify'
  import AppIcon from '@/components/app/AppIcon.vue'

  const props = defineProps<{
    /** 44px touch targets, for the phone menu. */
    large?: boolean
    /** Where the theme reveal starts. Defaults to the pressed option. */
    origin?: Element | null
  }>()

  /** An option was activated (click, Enter, Space), not just arrowed past. */
  const emit = defineEmits<{ pick: [] }>()

  const { preference, setPreference } = useThemePreference()

  const options: ReadonlyArray<{ value: ThemePreference, label: string, icon: string, motion: 'spin' | 'swing' | 'pulse' }> = [
    { value: 'light', label: 'Light theme', icon: mdiWeatherSunny, motion: 'spin' },
    { value: 'dark', label: 'Dark theme', icon: mdiWeatherNight, motion: 'swing' },
    { value: 'system', label: 'Match system theme', icon: mdiMonitor, motion: 'pulse' },
  ]

  function select (value: ThemePreference, event?: Event) {
    if (preference.value === value) return
    const pressed = event?.currentTarget instanceof Element ? event.currentTarget : null
    setPreference(value, props.origin ?? pressed)
  }

  function pick (value: ThemePreference, event: Event) {
    select(value, event)
    emit('pick')
  }

  /** Roving tabindex: arrow keys move and select, like a native radio group. */
  async function onKeydown (event: KeyboardEvent, current: ThemePreference) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const index = options.findIndex(option => option.value === current)
    const next = options[(index + step + options.length) % options.length]!
    const group = (event.currentTarget as HTMLElement).parentElement
    select(next.value, event)
    await nextTick()
    group?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus()
  }
</script>

<style scoped>
.theme-switch {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border: var(--app-hairline);
  border-radius: var(--app-radius-pill);
  background: rgb(var(--v-theme-surface));
}

.theme-switch__option {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: var(--app-radius-pill);
  background: transparent;
  color: rgb(var(--v-theme-on-surface-variant));
  cursor: pointer;
  transition:
    background-color var(--app-duration-fast) var(--app-ease-standard),
    color var(--app-duration-fast) var(--app-ease-standard),
    transform var(--app-duration-instant) var(--app-ease-standard);
}

.theme-switch--large .theme-switch__option {
  width: 44px;
  height: 44px;
}

/* Below 160px of room the three large options would not fit. */
@media (max-width: 199.98px) {
  .theme-switch--large .theme-switch__option {
    width: 40px;
    height: 40px;
  }
}

.theme-switch__option:hover {
  color: rgb(var(--v-theme-on-surface));
  background: color-mix(in srgb, rgb(var(--v-theme-on-surface)) 6%, transparent);
}

.theme-switch__option:active {
  transform: scale(0.92);
}

.theme-switch__option--active {
  color: rgb(var(--v-theme-secondary));
  background: color-mix(in srgb, rgb(var(--v-theme-secondary)) 14%, transparent);
}

.theme-switch__icon {
  transition: transform var(--app-duration-slow) var(--app-ease-spring);
}

.theme-switch__option--active .theme-switch__icon {
  transform: rotate(-20deg) scale(1.08);
  animation: theme-icon-in var(--app-duration-slow) var(--app-ease-spring);
}

@keyframes theme-icon-in {
  from { transform: rotate(-90deg) scale(0.6); opacity: 0.4; }
  to { transform: rotate(-20deg) scale(1.08); opacity: 1; }
}
</style>
