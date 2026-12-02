<script lang="ts" setup>
import { useThemeToggle } from '@/composables/useThemeToggle'

const { isDark, toggleTheme } = useThemeToggle()
</script>

<template>
  <v-app>
    <v-app-bar flat border="b">
      <v-app-bar-title>SpaceX Launch Catalog</v-app-bar-title>
      <template #append>
        <v-btn
          variant="text"
          :icon="isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'"
          :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
          @click="toggleTheme"
        />
      </template>
    </v-app-bar>

    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>