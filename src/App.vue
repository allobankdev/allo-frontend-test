<template>
  <v-app>
    <v-app-bar
      border="b"
      elevation="0"
    >
      <v-container class="d-flex align-center py-0">
        <router-link
          class="d-flex align-center text-decoration-none text-high-emphasis"
          to="/"
        >
          <v-icon
            class="mr-2"
            color="primary"
            icon="mdi-rocket-launch"
            size="28"
          />
          <span class="text-h6 font-weight-bold">SpaceX Rockets</span>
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

    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<script lang="ts" setup>
  import { computed } from 'vue'
  import { useTheme } from 'vuetify'

  const theme = useTheme()
  const isDark = computed(() => theme.global.current.value.dark)

  function toggleTheme () {
    theme.global.name.value = isDark.value ? 'light' : 'dark'
  }
</script>
