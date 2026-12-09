<template>
  <v-img
    v-if="src && !failed"
    :alt="alt"
    :aspect-ratio="aspectRatio"
    class="bg-grey-darken-4"
    cover
    :src="src"
    @error="failed = true"
  >
    <template #placeholder>
      <div class="d-flex align-center justify-center fill-height">
        <v-progress-circular 
          color="grey-lighten-1"
          indeterminate
        />
      </div>
    </template>
  </v-img>

  <v-responsive
    v-else
    :aria-label="`No image available for ${alt}`"
    :aspect-ratio="aspectRatio"
    class="bg-grey-darken-4"
    role="img"
  >
    <div class="d-flex flex-column align-center justify-center fill-height text-medium-emphasis">
      <v-icon
        icon="mdi-rocket-launch-outline"
        size="48"
      />
      <span class="text-caption mt-2">No image available</span>
    </div>
  </v-responsive>
</template>

<script lang="ts" setup>
  import { ref, watch } from 'vue'
  const props = withDefaults(defineProps<{
    src: string | null,
    alt: string,
    aspectRatio?: number
  }>(), {
    aspectRatio: 16/9,
  })

  const failed = ref(false)
  watch(() => props.src, () => { failed.value = false })
</script>