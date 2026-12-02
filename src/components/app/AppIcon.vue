<template>
  <v-icon
    :key="icon"
    :icon="icon"
    class="app-icon"
    :class="`app-icon--${motion}`"
  />
</template>

<script setup lang="ts">
  /**
   * Every icon in the app. Its motion plays once when it appears (and again
   * when the icon changes, via the key), then replays on hover or keyboard
   * focus of the surrounding control. Keyframes live in styles/motion.css.
   */
  withDefaults(defineProps<{
    icon: string
    motion?: 'nudge-left' | 'nudge-up' | 'drop' | 'spin' | 'turn' | 'pop' | 'swing' | 'lift' | 'slide' | 'pulse'
  }>(), {
    motion: 'pop',
  })
</script>
