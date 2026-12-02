<template>
  <footer class="app-footer">
    <div class="app-container app-footer__inner">
      <p>
        Rocket data from
        <a
          href="https://thespacedevs.com/llapi"
          target="_blank"
          rel="noopener noreferrer"
        >Launch Library 2</a>
        by
        <a
          href="https://thespacedevs.com"
          target="_blank"
          rel="noopener noreferrer"
        >The Space Devs</a>.
      </p>
      <p class="app-footer__meta font-mono">
        Allo Bank frontend assignment
      </p>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  border-top: var(--app-hairline);
  color: rgb(var(--v-theme-on-surface-variant));
  font-size: 0.875rem;
}

.app-footer__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--app-space-2) var(--app-space-5);
  padding-block: var(--app-space-5);
}

.app-footer a {
  color: rgb(var(--v-theme-on-surface));
  text-decoration-color: color-mix(in srgb, rgb(var(--v-theme-secondary)) 60%, transparent);
  transition: color var(--app-duration-fast) var(--app-ease-standard);
}

.app-footer a:hover {
  color: rgb(var(--v-theme-secondary));
}

.app-footer__meta {
  font-size: 0.75rem;
}
</style>
