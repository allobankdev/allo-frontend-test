<script lang="ts" setup>
withDefaults(defineProps<{ src: string | null; alt: string; height?: number }>(), {
  height: 180,
})
</script>

<template>
  <v-img
    v-if="src"
    :src="src"
    :alt="alt"
    :height="height"
    cover
  >
    <template #error>
      <div class="rocket-image__empty">
        <v-icon
          icon="mdi-rocket-launch-outline"
          size="48"
        />
      </div>
    </template>
  </v-img>
  <div
    v-else
    class="rocket-image__empty"
    :style="{ height: `${height}px` }"
  >
    <v-icon
      icon="mdi-rocket-launch-outline"
      size="48"
    />
  </div>
</template>

<style scoped>
.rocket-image__empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background: rgba(var(--v-theme-on-surface), 0.06);
  color: rgba(var(--v-theme-on-surface), 0.5);
}
</style>