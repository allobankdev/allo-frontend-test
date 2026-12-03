<template>
  <v-app-bar
    border="b"
    elevation="0"
  >
    <v-container class="d-flex align-center py-0">
      <router-link
        class="d-flex align-center ga-3 text-decoration-none text-high-emphasis"
        to="/"
      >
        <v-avatar
          color="primary"
          rounded="lg"
          size="36"
          variant="tonal"
        >
          <v-icon icon="mdi-rocket-launch" />
        </v-avatar>
        <div>
          <div class="text-subtitle-1 font-weight-bold line-height-1">
            SpaceX Rockets
          </div>
          <div class="text-caption text-medium-emphasis">
            Launch Library 2 Catalog
          </div>
        </div>
      </router-link>

      <v-spacer />

      <v-btn
        :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
        :icon="isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'"
        variant="text"
        @click="toggleTheme"
      />
    </v-container>
  </v-app-bar>
</template>

<script lang="ts" setup>
  import { computed } from 'vue'
  import { useTheme } from 'vuetify'

  const theme = useTheme()
  const isDark = computed(() => theme.global.current.value.dark)

  function toggleTheme (): void {
    theme.global.name.value = isDark.value ? 'light' : 'dark'
  }
</script>

<style scoped>
.line-height-1 {
  line-height: 1.2;
}
</style>
