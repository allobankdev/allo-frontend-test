<script setup lang="ts">
interface Props {
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}

withDefaults(defineProps<Props>(), {
  type: 'button',
  disabled: false,
});
</script>

<template>
  <button :type="type" :disabled="disabled" class="neo-button">
    <slot />
  </button>
</template>

<style scoped>
.neo-button {
  font-family: var(--neo-font-sans);
  font-weight: 700;
  font-size: 1rem;
  color: #000000;
  background-color: var(--neo-primary);
  border: var(--neo-border);
  box-shadow: var(--neo-shadow-sm);
  padding: 0.625rem 1.25rem;
  cursor: pointer;
  transition: transform 0.1s ease, box-shadow 0.1s ease;
}

.neo-button:hover:not(:disabled) {
  transform: translate(-1px, -1px);
  box-shadow: var(--neo-shadow);
}

.neo-button:active:not(:disabled) {
  transform: translate(4px, 4px);
  box-shadow: 0 0 0 #000000;
}

.neo-button:focus-visible {
  outline: 3px solid #000000;
  outline-offset: 3px;
}

.neo-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
