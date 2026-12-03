<template>
  <div
    class="fill-height d-flex flex-column align-center justify-center text-medium-emphasis"
    data-testid="image-placeholder"
  >
    <v-icon
      icon="mdi-rocket-launch-outline"
      size="48"
    />
    <span class="text-caption mt-2">{{ label }}</span>
  </div>
</template>

<script lang="ts" setup>
  defineProps<{ label: string }>()
</script>
