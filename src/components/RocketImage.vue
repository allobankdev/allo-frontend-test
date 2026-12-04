<template>
  <v-img
    :alt="alt"
    class="bg-surface-variant"
    cover
    :height="height"
    :src="src ?? undefined"
  >
    <template #placeholder>
      <v-skeleton-loader
        v-if="src"
        class="fill-height"
        height="100%"
        type="image"
      />
      <div
        v-else
        class="d-flex align-center justify-center fill-height"
      >
        <v-icon
          color="grey"
          icon="mdi-rocket-launch-outline"
          size="48"
        />
      </div>
    </template>
    <template #error>
      <div class="d-flex align-center justify-center fill-height">
        <v-icon
          color="grey"
          icon="mdi-image-off-outline"
          size="48"
        />
      </div>
    </template>
  </v-img>
</template>

<script lang="ts" setup>
  defineProps<{
    src: string | null
    alt: string
    height?: string | number
  }>()
</script>
