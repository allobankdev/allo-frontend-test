<template>
  <svg
    class="error-illustration"
    viewBox="0 0 160 120"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <!-- satellite dish with a broken signal -->
    <path
      d="M48 86c-14-14-14-36 0-50l36 36c-10 10-26 14-36 14Z"
      stroke="currentColor"
      stroke-width="2"
      stroke-linejoin="round"
    />
    <path
      d="M66 54l16-16"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
    />
    <circle
      cx="85"
      cy="35"
      r="3.5"
      stroke="currentColor"
      stroke-width="2"
    />
    <path
      d="M56 82 48 100h28l-8-14"
      stroke="currentColor"
      stroke-width="2"
      stroke-linejoin="round"
    />
    <path
      d="M98 30c6 2 10 6 12 12M104 18c10 4 17 11 20 20"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-dasharray="3 5"
      opacity="0.5"
    />
    <path
      d="M118 62l10 10M128 62l-10 10"
      stroke="rgb(var(--v-theme-error))"
      stroke-width="2.25"
      stroke-linecap="round"
    />
  </svg>
</template>

<style scoped>
.error-illustration {
  width: 100%;
  height: 100%;
}

.error-illustration {
  animation: app-icon-lift 900ms var(--app-ease-standard) 150ms 2;
}
</style>
