<template>
  <div class="toaster">
    <!-- Two always mounted live regions: screen readers only announce changes inside an existing region. -->
    <section
      v-for="region in regions"
      :key="region.live"
      class="toaster__region"
      :aria-live="region.live"
      :aria-label="region.label"
      aria-relevant="additions text"
      :data-testid="`toaster-${region.live}`"
    >
      <TransitionGroup
        name="toast"
        tag="ol"
        class="toaster__list"
      >
        <li
          v-for="toast in region.items"
          :key="toast.id"
          class="toast"
          :class="`toast--${toast.tone}`"
          :data-tone="toast.tone"
          @mouseenter="pause(toast.id)"
          @mouseleave="resume(toast.id)"
          @focusin="pause(toast.id)"
          @focusout="resume(toast.id)"
        >
          <AppIcon
            :icon="iconFor(toast.tone)"
            size="18"
            class="toast__icon"
            aria-hidden="true"
            motion="pop"
          />
          <p class="toast__message">
            {{ toast.message }}
          </p>
          <button
            v-if="toast.actionLabel"
            type="button"
            class="toast__action"
            @click="runAction(toast.id)"
          >
            {{ toast.actionLabel }}
          </button>
          <button
            type="button"
            class="toast__close"
            aria-label="Dismiss notification"
            @click="dismiss(toast.id)"
          >
            <AppIcon
              :icon="mdiClose"
              size="16"
              motion="turn"
            />
          </button>
        </li>
      </TransitionGroup>
    </section>
  </div>
</template>

<script setup lang="ts">
  import { mdiAlertCircleOutline, mdiCheckCircleOutline, mdiClose, mdiInformationOutline } from '@mdi/js'
  import { computed } from 'vue'
  import { type ToastTone, useToast } from '@/composables/useToast'
  import AppIcon from '@/components/app/AppIcon.vue'

  const { toasts, dismiss, runAction, pause, resume } = useToast()

  const regions = computed(() => [
    { live: 'polite' as const, label: 'Notifications', items: toasts.value.filter(toast => toast.tone !== 'error') },
    { live: 'assertive' as const, label: 'Alerts', items: toasts.value.filter(toast => toast.tone === 'error') },
  ])

  const ICONS: Record<ToastTone, string> = {
    success: mdiCheckCircleOutline,
    error: mdiAlertCircleOutline,
    info: mdiInformationOutline,
  }

  const iconFor = (tone: ToastTone) => ICONS[tone]
</script>

<style scoped>
.toaster {
  position: fixed;
  z-index: 3000;
  right: var(--app-gutter);
  bottom: var(--app-space-5);
  left: var(--app-gutter);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--app-space-2);
  pointer-events: none;
}

@media (min-width: 600px) {
  .toaster {
    left: auto;
    align-items: flex-end;
  }
}

.toaster__region {
  display: contents;
}

.toaster__list {
  display: flex;
  flex-direction: column;
  gap: var(--app-space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.toast {
  --toast-accent: rgb(var(--v-theme-info));

  position: relative;
  display: flex;
  align-items: center;
  gap: var(--app-space-3);
  width: min(420px, calc(100vw - 2 * var(--app-gutter)));
  min-height: 48px;
  padding: var(--app-space-2) var(--app-space-2) var(--app-space-2) var(--app-space-4);
  border: var(--app-hairline);
  border-radius: var(--app-radius-md);
  background: rgb(var(--v-theme-surface-bright));
  color: rgb(var(--v-theme-on-surface));
  box-shadow: var(--app-shadow-float);
  pointer-events: auto;
}

.toast::before {
  content: '';
  position: absolute;
  top: 12px;
  bottom: 12px;
  left: 0;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: var(--toast-accent);
}

.toast--success { --toast-accent: rgb(var(--v-theme-success)); }
.toast--error { --toast-accent: rgb(var(--v-theme-error)); }

.toast__icon {
  flex: none;
  color: var(--toast-accent);
}

.toast__message {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
  margin: 0;
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.35;
}

.toast__action,
.toast__close {
  flex: none;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition:
    background-color var(--app-duration-fast) var(--app-ease-standard),
    transform var(--app-duration-instant) var(--app-ease-standard);
}

.toast__action {
  padding: 6px 12px;
  border-radius: var(--app-radius-sm);
  font-weight: 600;
  font-size: 0.8125rem;
  color: rgb(var(--v-theme-secondary));
}

.toast__close {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: var(--app-radius-pill);
  opacity: 0.7;
}

.toast__action:hover,
.toast__close:hover {
  background: color-mix(in srgb, rgb(var(--v-theme-surface)) 12%, transparent);
  opacity: 1;
}

.toast__action:active,
.toast__close:active {
  transform: scale(0.94);
}

.toast__action:focus-visible,
.toast__close:focus-visible {
  outline: var(--app-focus-ring-width) solid currentColor;
  outline-offset: 1px;
}

/* Slide up + fade in, slide right + fade out. Global reduced motion guard in base.css. */
.toast-enter-active {
  transition:
    opacity var(--app-duration-base) var(--app-ease-out),
    transform var(--app-duration-slow) var(--app-ease-spring);
}

.toast-leave-active {
  position: absolute;
  transition:
    opacity var(--app-duration-fast) var(--app-ease-in),
    transform var(--app-duration-fast) var(--app-ease-in);
}

.toast-move {
  transition: transform var(--app-duration-base) var(--app-ease-standard);
}

.toast-enter-from {
  opacity: 0;
  transform: translateY(16px) scale(0.98);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(24px);
}

/* Very narrow screens: the message takes a full row, the buttons sit below it. */
@media (max-width: 239.98px) {
  .toast {
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--app-space-1) var(--app-space-2);
    padding-inline-start: var(--app-space-3);
  }

  .toast__message {
    flex-basis: calc(100% - 28px);
  }
}
</style>
