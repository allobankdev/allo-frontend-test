<template>
  <svg
    class="rocket-illustration"
    viewBox="0 0 120 120"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <!-- orbit trail -->
    <path
      d="M14 92c18-30 54-52 92-56"
      stroke="currentColor"
      stroke-width="1"
      stroke-dasharray="2 5"
      stroke-linecap="round"
      opacity="0.45"
    />
    <circle
      cx="24"
      cy="30"
      r="1.4"
      fill="currentColor"
      opacity="0.5"
    />
    <circle
      cx="96"
      cy="88"
      r="1.1"
      fill="currentColor"
      opacity="0.5"
    />
    <circle
      cx="88"
      cy="20"
      r="0.9"
      fill="currentColor"
      opacity="0.4"
    />
    <g transform="rotate(35 60 60)">
      <!-- body -->
      <path
        d="M60 18c8 7 12 18 12 30v30H48V48c0-12 4-23 12-30Z"
        stroke="currentColor"
        stroke-width="2"
        stroke-linejoin="round"
      />
      <!-- window -->
      <circle
        cx="60"
        cy="46"
        r="5"
        stroke="currentColor"
        stroke-width="2"
      />
      <!-- fins -->
      <path
        d="M48 64l-9 12v6l9-4M72 64l9 12v6l-9-4"
        stroke="currentColor"
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path
        d="M54 78v6h12v-6"
        stroke="currentColor"
        stroke-width="2"
        stroke-linejoin="round"
      />
      <!-- plume -->
      <path
        class="rocket-illustration__plume"
        d="M56 88c0 6 2 10 4 14 2-4 4-8 4-14"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </g>
  </svg>
</template>

<style scoped>
.rocket-illustration {
  width: 100%;
  height: 100%;
}

.rocket-illustration__plume {
  stroke: rgb(var(--v-theme-accent));
}

.rocket-illustration {
  animation: app-icon-lift 900ms var(--app-ease-standard) 150ms 2;
}
</style>
