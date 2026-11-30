<template>
  <v-img
    v-if="src"
    :src="src"
    :height="height"
    cover
    :alt="alt"
  >
    <template #placeholder>
      <div class="d-flex align-center justify-center fill-height">
        <v-progress-circular
          indeterminate
          size="24"
        />
      </div>
    </template>
    <template #error>
      <div class="d-flex align-center justify-center fill-height bg-grey-darken-3">
        <v-icon
          icon="mdi-image-broken-variant"
          size="48"
        />
      </div>
    </template>
  </v-img>
  <div
    v-else
    class="d-flex align-center justify-center bg-grey-darken-3"
    :style="{ height: `${height}px` }"
  >
    <v-icon
      icon="mdi-rocket-launch-outline"
      size="48"
    />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  src: string | null
  alt: string
  height: number
}>()
</script>