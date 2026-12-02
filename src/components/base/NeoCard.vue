<script setup lang="ts">
interface Props {
  interactive?: boolean;
}

withDefaults(defineProps<Props>(), {
  interactive: false,
});
</script>

<template>
  <div class="neo-card" :class="{ 'neo-card--interactive': interactive }">
    <slot />
  </div>
</template>

<style scoped>
.neo-card {
  background-color: var(--neo-surface);
  border: var(--neo-border);
  box-shadow: var(--neo-shadow);
  padding: 1.25rem;
  transition: transform 0.1s ease, box-shadow 0.1s ease;
}

.neo-card--interactive {
  cursor: pointer;
}

.neo-card--interactive:hover {
  transform: translate(-2px, -2px);
  box-shadow: 8px 8px 0 #000000;
}

.neo-card--interactive:active {
  transform: translate(4px, 4px);
  box-shadow: 2px 2px 0 #000000;
}
</style>
