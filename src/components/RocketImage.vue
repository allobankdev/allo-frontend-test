<template>
  <div
    class="rimg"
    :style="{ aspectRatio: ratio }"
  >
    <img
      v-if="showImage"
      :src="src"
      :alt="alt"
      loading="lazy"
      @error="failed = true"
    >
    <div
      v-else
      class="rimg__fallback"
      role="img"
      :aria-label="`No photo available for ${alt}`"
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
      ><path
        :d="mdiRocketLaunchOutline"
        fill="currentColor"
      /></svg>
      <span v-if="label">No image available</span>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { mdiRocketLaunchOutline } from '@mdi/js'

const props = withDefaults(defineProps<{ src?: string, alt: string, ratio?: string, label?: boolean }>(), { ratio: '4 / 3', label: true })
const failed = ref(false)
watch(() => props.src, () => { failed.value = false })
const showImage = computed(() => !!props.src && !failed.value)
</script>

<style scoped>
.rimg { background: var(--panel); border-radius: 18px; overflow: hidden; }
img { width: 100%; height: 100%; object-fit: cover; display: block; }
.rimg__fallback { height: 100%; display: grid; place-content: center; justify-items: center; gap: 8px; color: #6d86a0; font-size: .9rem;
  background: repeating-linear-gradient(135deg, transparent 0 14px, rgba(15, 34, 56, .05) 14px 15px); }
.rimg__fallback svg { width: 38%; max-width: 56px; }
</style>
