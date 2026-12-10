<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{
    src?: string | null
    alt?: string
}>()

const failed = ref(false)

//if src changes, set failed to false
watch(() => props.src, () => {
    failed.value = false
})
</script>

<template>
  <img
    v-if="src && !failed"
    :src="src"
    :alt="alt || 'Rocket image'"
    width="200"
    style="max-width: 100%; height: auto;"
    @error="failed = true"
  >

  <div v-else>
    No image available
  </div>
</template>