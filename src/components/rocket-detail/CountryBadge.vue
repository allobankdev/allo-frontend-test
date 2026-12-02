<template>
  <span
    class="country-badge"
    aria-hidden="true"
  >{{ code }}</span>
</template>

<script setup lang="ts">
  /**
   * CSS only "flag": an ISO 3166-1 alpha-2 code in a tiny bordered plate.
   * Decorative (the country name is always rendered next to it), no emoji.
   */
  defineProps<{
    code: string
  }>()
</script>

<style scoped>
.country-badge {
  position: relative;
  display: inline-grid;
  place-items: center;
  min-width: 2.25em;
  height: 1.5em;
  padding: 0 0.35em;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, rgb(var(--v-theme-on-surface)) 22%, transparent);
  border-radius: 3px;
  background:
    linear-gradient(
      to bottom,
      color-mix(in srgb, rgb(var(--v-theme-secondary)) 14%, transparent) 0 33%,
      transparent 33% 100%
    ),
    rgb(var(--v-theme-surface));
  font-family: var(--app-font-mono);
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.06em;
  color: rgb(var(--v-theme-on-surface));
  vertical-align: middle;
}
</style>
