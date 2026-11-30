<template>
  <div
    class="rocket-image"
    :class="[roundedClass, `rocket-image--${state}`]"
    :style="frameStyle"
    :data-state="state"
  >
    <div
      v-if="state === 'loading'"
      class="rocket-image__skeleton app-shimmer"
      aria-hidden="true"
    />

    <img
      v-if="src && state !== 'error'"
      ref="imgEl"
      :key="src"
      class="rocket-image__img"
      :src="src"
      :alt="alt"
      :loading="eager ? 'eager' : 'lazy'"
      decoding="async"
      :fetchpriority="eager ? 'high' : undefined"
      @load="onLoad"
      @error="onError"
    >

    <figure
      v-if="state === 'error'"
      class="rocket-image__fallback"
      role="img"
      :aria-label="`${alt}. No image available`"
    >
      <div class="rocket-image__art">
        <RocketIllustration />
      </div>
      <figcaption
        class="rocket-image__caption"
        aria-hidden="true"
      >
        No image available
      </figcaption>
    </figure>
  </div>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
  import RocketIllustration from '@/components/illustrations/RocketIllustration.vue'

  export type RocketImageState = 'loading' | 'loaded' | 'error'

  const props = withDefaults(defineProps<{
    src: string | null
    alt: string
    aspectRatio?: number
    eager?: boolean
    /** Vuetify rounded token ("lg", "xl", "0"...) or any CSS border-radius value. */
    rounded?: string
    viewTransitionName?: string
    timeoutMs?: number
  }>(), {
    aspectRatio: 4 / 3,
    eager: false,
    rounded: undefined,
    viewTransitionName: undefined,
    timeoutMs: 10_000,
  })

  const ROUNDED_TOKENS = new Set(['0', 'xs', 'sm', 'md', 'lg', 'xl', 'pill', 'circle', 'shaped'])

  const imgEl = useTemplateRef<HTMLImageElement>('imgEl')
  const state = ref<RocketImageState>(props.src ? 'loading' : 'error')
  let timer: ReturnType<typeof setTimeout> | undefined

  const roundedClass = computed(() =>
    props.rounded && ROUNDED_TOKENS.has(props.rounded) ? `rounded-${props.rounded}` : undefined,
  )

  const frameStyle = computed(() => ({
    'aspect-ratio': String(props.aspectRatio),
    'view-transition-name': props.viewTransitionName || undefined,
    // Groups the morph styles (object-fit, clipping) in src/styles/motion.css.
    'view-transition-class': props.viewTransitionName ? 'rocket-media' : undefined,
    'border-radius': props.rounded && !ROUNDED_TOKENS.has(props.rounded) ? props.rounded : undefined,
  }))

  function clearTimer () {
    if (timer !== undefined) clearTimeout(timer)
    timer = undefined
  }

  function onLoad () {
    clearTimer()
    state.value = 'loaded'
  }

  function onError () {
    clearTimer()
    state.value = 'error'
  }

  /** Slow or hung image hosts fall back instead of shimmering forever. */
  function start () {
    clearTimer()
    if (!props.src) {
      state.value = 'error'
      return
    }
    state.value = 'loading'
    if (props.timeoutMs > 0) {
      timer = setTimeout(() => {
        if (state.value === 'loading') state.value = 'error'
      }, props.timeoutMs)
    }
  }

  /** Cached images can finish before listeners matter. */
  function checkComplete () {
    const el = imgEl.value
    if (el?.complete && el.naturalWidth > 0) onLoad()
  }

  watch(() => props.src, () => {
    start()
  })

  onMounted(() => {
    start()
    checkComplete()
  })

  onBeforeUnmount(clearTimer)
</script>

<style scoped>
.rocket-image {
  position: relative;
  width: 100%;
  overflow: hidden;
  isolation: isolate;
  background: rgb(var(--v-theme-surface-variant));
}

.rocket-image__skeleton {
  position: absolute;
  inset: 0;
}

.rocket-image__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transform: scale(1.02);
  filter: blur(6px);
  transition:
    opacity var(--app-duration-slow) var(--app-ease-standard),
    transform var(--app-duration-slow) var(--app-ease-out),
    filter var(--app-duration-slow) var(--app-ease-standard);
}

.rocket-image--loaded .rocket-image__img {
  opacity: 1;
  transform: none;
  filter: none;
}

.rocket-image__fallback {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: var(--app-space-2);
  margin: 0;
  color: rgb(var(--v-theme-on-surface-variant));
  background:
    radial-gradient(circle at 1px 1px, color-mix(in srgb, currentColor 22%, transparent) 1px, transparent 0) 0 0 / 14px 14px,
    rgb(var(--v-theme-surface-variant));
  animation: app-fade-in var(--app-duration-base) var(--app-ease-standard) both;
}

.rocket-image__art {
  width: clamp(56px, 28%, 120px);
  aspect-ratio: 1;
}

.rocket-image__caption {
  font-family: var(--app-font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.02em;
}
</style>
