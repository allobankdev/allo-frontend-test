<!--
  RocketImage: shows the rocket picture, or a placeholder when the URL is
  missing or the image fails to load.
-->
<template>
  <v-img
    v-if="src"
    :src="src"
    :alt="alt"
    :aspect-ratio="aspectRatio"
    :height="height"
    cover
    class="bg-surface-variant"
  >
    <template #placeholder>
      <div class="fill-height d-flex align-center justify-center">
        <v-progress-circular
          indeterminate
          size="32"
          color="primary"
        />
      </div>
    </template>
    <template #error>
      <RocketImagePlaceholder label="Image unavailable" />
    </template>
  </v-img>

  <v-responsive
    v-else
    :aspect-ratio="aspectRatio"
    :height="height"
    class="bg-surface-variant"
  >
    <RocketImagePlaceholder label="No image" />
  </v-responsive>
</template>

<script lang="ts" setup>
  withDefaults(defineProps<{
    src: string | null
    alt: string
    aspectRatio?: number
    height?: number | string
  }>(), {
    aspectRatio: 16 / 10,
    height: undefined,
  })
</script>
