<template>
  <!--
    A plain disclosure, not v-menu: mounting Vuetify's overlay machinery in the
    header pushed mobile LCP from 1.1s to 3.6s (Lighthouse).
  -->
  <div
    ref="root"
    class="theme-menu"
    @keydown.esc="closeAndRefocus"
    @focusout="onFocusOut"
  >
    <button
      ref="trigger"
      type="button"
      class="theme-menu__trigger"
      :class="{ 'theme-menu__trigger--open': open }"
      aria-label="Theme options"
      :aria-expanded="open"
      :aria-controls="panelId"
      @click="open = !open"
    >
      <span
        class="theme-menu__bars"
        aria-hidden="true"
      >
        <span /><span /><span />
      </span>
    </button>

    <Transition
      name="theme-menu"
      @enter="focusChecked"
    >
      <div
        v-if="open"
        :id="panelId"
        ref="panel"
        class="theme-menu__panel"
      >
        <!-- The reveal starts at the trigger: the options unmount with the panel. -->
        <ThemeSwitch
          large
          :origin="trigger"
          @pick="closeAndRefocus"
        />
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
  import { onClickOutside } from '@vueuse/core'
  import { ref, useId, useTemplateRef } from 'vue'
  import ThemeSwitch from './ThemeSwitch.vue'

  const open = ref(false)
  const panelId = useId()
  const root = useTemplateRef<HTMLElement>('root')
  const trigger = useTemplateRef<HTMLButtonElement>('trigger')
  const panel = useTemplateRef<HTMLElement>('panel')

  onClickOutside(root, () => {
    open.value = false
  })

  function focusChecked () {
    panel.value?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus()
  }

  function closeAndRefocus () {
    if (!open.value) return
    open.value = false
    trigger.value?.focus()
  }

  /** Tabbing away closes. A null target (Safari does not focus clicked buttons) does not. */
  function onFocusOut (event: FocusEvent) {
    const next = event.relatedTarget
    if (next instanceof Node && !root.value?.contains(next)) open.value = false
  }
</script>

<style scoped>
.theme-menu {
  position: relative;
  flex: none;
}

.theme-menu__panel {
  position: absolute;
  top: calc(100% + var(--app-space-2));
  right: 0;
  border-radius: var(--app-radius-pill);
  box-shadow: 0 8px 24px -12px color-mix(in srgb, rgb(var(--v-theme-on-surface)) 45%, transparent);
  transform-origin: top right;
}

.theme-menu-enter-active,
.theme-menu-leave-active {
  transition:
    opacity var(--app-duration-fast) var(--app-ease-standard),
    transform var(--app-duration-base) var(--app-ease-out);
}

.theme-menu-enter-from,
.theme-menu-leave-to {
  opacity: 0;
  transform: scale(0.9);
}

.theme-menu__trigger {
  display: grid;
  flex: none;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: var(--app-hairline);
  border-radius: var(--app-radius-pill);
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  cursor: pointer;
  transition: transform var(--app-duration-instant) var(--app-ease-standard);
}

.theme-menu__trigger:active {
  transform: scale(0.92);
}

.theme-menu__bars {
  display: grid;
  gap: 4px;
  width: 18px;
}

.theme-menu__bars > span {
  height: 2px;
  border-radius: 2px;
  background: currentColor;
  transition:
    transform var(--app-duration-base) var(--app-ease-spring),
    opacity var(--app-duration-fast) var(--app-ease-standard),
    width var(--app-duration-fast) var(--app-ease-standard);
}

.theme-menu__trigger:hover .theme-menu__bars > span:nth-child(2),
.theme-menu__trigger:focus-visible .theme-menu__bars > span:nth-child(2) {
  width: 12px;
}

/* Hamburger to cross. 6px = bar height plus gap. */
.theme-menu__trigger--open .theme-menu__bars > span:nth-child(1) {
  transform: translateY(6px) rotate(45deg);
}

.theme-menu__trigger--open .theme-menu__bars > span:nth-child(2) {
  opacity: 0;
}

.theme-menu__trigger--open .theme-menu__bars > span:nth-child(3) {
  transform: translateY(-6px) rotate(-45deg);
}
</style>
