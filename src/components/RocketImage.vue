<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{ src: string | null; alt: string; height?: number | string }>()
const failed = ref(false)
watch(() => props.src, () => (failed.value = false))
</script>

<template>
  <v-img
    v-if="src && !failed"
    :src="src"
    :alt="alt"
    :height="height ?? 200"
    cover
    @error="failed = true"
  />
  <div
    v-else
    class="d-flex align-center justify-center bg-grey-lighten-3"
    :style="{ height: `${height ?? 200}px` }"
  >
    <v-icon
      icon="mdi-rocket-launch-outline"
      size="56"
      color="grey"
    />
  </div>
</template>