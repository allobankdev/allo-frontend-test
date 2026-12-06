<template>
  <v-app-bar
    border="b"
    color="surface"
    elevation="0"
  >
    <v-container class="d-flex align-center justify-space-between py-0">
      <router-link
        class="d-flex align-center text-decoration-none text-high-emphasis"
        to="/"
      >
        <v-avatar
          class="mr-3"
          color="primary"
          size="36"
          variant="tonal"
        >
          <v-icon icon="mdi-rocket-launch" />
        </v-avatar>
        <div>
          <div class="text-subtitle-1 font-weight-bold lh-1">
            SpaceX Rockets
          </div>
          <div class="text-caption text-medium-emphasis">
            Launch Library 2 Explorer
          </div>
        </div>
      </router-link>

      <v-chip
        color="primary"
        prepend-icon="mdi-api"
        size="small"
        variant="tonal"
      >
        LL2 v2.2.0
      </v-chip>
    </v-container>
  </v-app-bar>
</template>

<script lang="ts" setup>
// Header navigation component
</script>
