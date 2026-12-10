<!--
  A rocket picture that falls back to a placeholder when there's no image URL
  or the image fails to load.
-->
<template>
  <v-img
    v-if="src"
    :src="src"
    :alt="alt"
    :height="height"
    :aspect-ratio="height ? undefined : aspectRatio"
    cover
    class="bg-grey-darken-3"
  >
    <template #placeholder>
      <div class="d-flex align-center justify-center fill-height">
        <v-progress-circular
          indeterminate
          color="grey-lighten-1"
        />
      </div>
    </template>

    <template #error>
      <RocketImagePlaceholder />
    </template>
  </v-img>

  <v-responsive
    v-else
    :height="height"
    :aspect-ratio="height ? undefined : aspectRatio"
    class="bg-grey-darken-3"
  >
    <RocketImagePlaceholder />
  </v-responsive>
</template>

<script lang="ts" setup>
  withDefaults(defineProps<{
    src: string | null
    alt: string
    /** Fixed height; when not set, the image keeps `aspectRatio`. */
    height?: number | string
    aspectRatio?: number
  }>(), {
    height: undefined,
    aspectRatio: 16 / 9,
  })
</script>
