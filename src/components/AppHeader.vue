<template>
  <v-app-bar
    border="b"
    elevation="0"
    flat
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
          size="26"
        />
        <span class="text-h6 font-weight-bold">SpaceX Rockets</span>
      </router-link>

      <v-spacer />

      <v-chip
        color="primary"
        prepend-icon="mdi-api"
        size="small"
        variant="tonal"
      >
        Launch Library 2.2
      </v-chip>
    </v-container>
  </v-app-bar>
</template>

<script lang="ts" setup>
  // Shared navigation header
</script>
