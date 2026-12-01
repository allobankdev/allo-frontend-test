<template>
  <!-- Decorative: orbits around a planet, one trajectory drawn once on arrival. Every shape stays inside the viewBox. -->
  <svg
    class="orbit-art"
    viewBox="0 0 400 220"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <g class="orbit-art__rings">
      <ellipse
        cx="200"
        cy="110"
        rx="180"
        ry="70"
        transform="rotate(-18 200 110)"
      />
      <ellipse
        cx="200"
        cy="110"
        rx="120"
        ry="46"
        transform="rotate(-18 200 110)"
      />
      <circle
        cx="200"
        cy="110"
        r="104"
        stroke-dasharray="2 8"
      />
    </g>
    <circle
      class="orbit-art__planet"
      cx="200"
      cy="110"
      r="40"
    />
    <path
      class="orbit-art__trajectory"
      pathLength="1"
      d="M14 206C96 196 150 164 200 124S300 36 384 16"
    />
    <circle
      class="orbit-art__craft"
      cx="384"
      cy="16"
      r="4.5"
    />
  </svg>
</template>

<style scoped>
.orbit-art {
  height: auto;
  pointer-events: none;
}

.orbit-art__rings {
  stroke: color-mix(in srgb, rgb(var(--v-theme-secondary)) 22%, transparent);
  stroke-width: 1;
}

.orbit-art__planet {
  fill: color-mix(in srgb, rgb(var(--v-theme-primary)) 45%, transparent);
  stroke: color-mix(in srgb, rgb(var(--v-theme-secondary)) 45%, transparent);
}

.orbit-art__trajectory {
  stroke: rgb(var(--v-theme-accent));
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-dasharray: 1;
  opacity: 0.75;
  animation: orbit-art-draw 1.6s var(--app-ease-out) 200ms both;
}

.orbit-art__craft {
  fill: rgb(var(--v-theme-accent));
  animation: app-fade-in var(--app-duration-slow) var(--app-ease-standard) 1.6s both;
}

@keyframes orbit-art-draw {
  from { stroke-dashoffset: 1; }
}
</style>
