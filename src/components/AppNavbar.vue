<template>
  <v-app-bar
    border="b"
    color="surface"
    flat
    height="64"
  >
    <v-container class="d-flex align-center py-0">
      <router-link
        class="brand-link d-flex align-center text-decoration-none"
        to="/"
      >
        <v-avatar
          class="mr-3"
          color="primary"
          rounded="lg"
          size="36"
          variant="tonal"
        >
          <v-icon
            icon="mdi-rocket-launch"
            size="20"
          />
        </v-avatar>

        <div>
          <div class="text-subtitle-1 font-weight-bold text-high-emphasis lh-tight">
            SpaceX Rockets
          </div>
          <div class="text-caption text-medium-emphasis d-none d-sm-block lh-tight">
            Launch Library Explorer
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

<script setup lang="ts">
  import { computed } from 'vue'
  import { useTheme } from 'vuetify'

  const theme = useTheme()

  const isDark = computed(() => theme.global.current.value.dark)

  function toggleTheme () {
    theme.global.name.value = isDark.value ? 'light' : 'dark'
  }
</script>

<style scoped>
.brand-link {
  color: inherit;
}

.lh-tight {
  line-height: 1.2;
}
</style>
