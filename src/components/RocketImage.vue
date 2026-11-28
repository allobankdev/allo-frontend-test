<template>
  <v-img
    v-if="showImage"
    :alt="alt"
    cover
    :height="height"
    :src="src ?? undefined"
    @error="hasError = true"
  >
    <template #placeholder>
      <div class="d-flex align-center justify-center fill-height">
        <v-progress-circular indeterminate />
      </div>
    </template>
  </v-img>
  <v-sheet
    v-else
    class="d-flex flex-column align-center justify-center text-medium-emphasis"
    color="surface-variant"
    :height="height"
  >
    <v-icon
      icon="mdi-rocket-outline"
      size="48"
    />
    <span class="text-caption mt-2">{{ FALLBACK_TEXT.image }}</span>
  </v-sheet>
</template>

<script lang="ts" setup>
  import { computed, ref, watch } from 'vue'
  import { FALLBACK_TEXT } from '@/constants/fallback'

  const props = defineProps<{
    src: string | null
    alt: string
    height: number
  }>()

  const hasError = ref(false)

  const showImage = computed(() => Boolean(props.src) && !hasError.value)

  watch(() => props.src, () => {
    hasError.value = false
  })
</script>
