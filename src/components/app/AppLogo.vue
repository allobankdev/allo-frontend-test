<template>
  <router-link
    to="/"
    class="app-logo"
    aria-label="Allo Rockets, home"
  >
    <svg
      class="app-logo__mark"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M12 2.5c3 2.4 4.6 5.9 4.6 9.6v4.2l-2.3 2.2H9.7l-2.3-2.2v-4.2c0-3.7 1.6-7.2 4.6-9.6Z"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linejoin="round"
      />
      <circle
        cx="12"
        cy="10"
        r="1.9"
        fill="currentColor"
      />
      <path
        d="M10 20.5h4M11 22.5h2"
        stroke="rgb(var(--v-theme-accent))"
        stroke-width="1.6"
        stroke-linecap="round"
      />
    </svg>
    <span class="app-logo__word">Allo <span class="app-logo__accent">Rockets</span></span>
  </router-link>
</template>

<style scoped>
.app-logo {
  display: inline-flex;
  align-items: center;
  gap: var(--app-space-2);
  color: rgb(var(--v-theme-on-surface));
  text-decoration: none;
  border-radius: var(--app-radius-sm);
}

.app-logo__mark {
  animation: app-icon-lift 900ms var(--app-ease-standard) 200ms 2;
  transition: transform var(--app-duration-base) var(--app-ease-spring);
}

.app-logo:hover .app-logo__mark {
  transform: translateY(-2px) rotate(-6deg);
}

.app-logo__word {
  font-family: var(--app-font-display);
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  white-space: nowrap;
}

/* Very narrow screens: the wordmark alone, a size down. */
@media (max-width: 239.98px) {
  .app-logo__mark {
    display: none;
  }

  /* Sora runs wide: this keeps the wordmark and the menu button on 160px. */
  .app-logo__word {
    font-size: 0.75rem;
    letter-spacing: -0.03em;
  }
}

.app-logo__accent {
  font-weight: 450;
  color: rgb(var(--v-theme-on-surface-variant));
}
</style>
