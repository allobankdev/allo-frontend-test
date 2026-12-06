<template>
  <v-app>
    <v-app-bar
      color="surface"
      elevation="1"
    >
      <v-container class="d-flex align-center">
        <v-icon
          icon="mdi-rocket-launch"
          color="primary"
          class="mr-3"
        />

        <v-toolbar-title class="font-weight-bold">
          SpaceX Explorer
        </v-toolbar-title>

        <v-spacer />

        <v-btn
          to="/"
          variant="text"
        >
          Rockets
        </v-btn>
      </v-container>
    </v-app-bar>

    <v-main>
      <RouterView />
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
import { RouterView } from 'vue-router';
</script>
