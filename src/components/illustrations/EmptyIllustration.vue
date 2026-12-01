<template>
  <svg
    class="empty-illustration"
    viewBox="0 0 160 120"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <!-- radar sweep over an empty sky -->
    <circle
      cx="80"
      cy="64"
      r="44"
      stroke="currentColor"
      stroke-width="1"
      opacity="0.35"
    />
    <circle
      cx="80"
      cy="64"
      r="28"
      stroke="currentColor"
      stroke-width="1"
      opacity="0.35"
    />
    <circle
      cx="80"
      cy="64"
      r="12"
      stroke="currentColor"
      stroke-width="1"
      opacity="0.35"
    />
    <path
      d="M36 64h88M80 20v88"
      stroke="currentColor"
      stroke-width="1"
      stroke-dasharray="2 4"
      opacity="0.35"
    />
    <path
      d="M80 64 112 34"
      stroke="rgb(var(--v-theme-accent))"
      stroke-width="2"
      stroke-linecap="round"
    />
    <circle
      cx="80"
      cy="64"
      r="3"
      fill="rgb(var(--v-theme-accent))"
    />
    <circle
      cx="58"
      cy="44"
      r="2"
      stroke="currentColor"
      stroke-width="1.5"
    />
    <circle
      cx="104"
      cy="88"
      r="1.5"
      fill="currentColor"
      opacity="0.6"
    />
  </svg>
</template>

<style scoped>
.empty-illustration {
  width: 100%;
  height: 100%;
}

.empty-illustration {
  animation: app-icon-lift 900ms var(--app-ease-standard) 150ms 2;
}
</style>
