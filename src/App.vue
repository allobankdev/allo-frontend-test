<template>
  <v-app>
    <v-app-bar density="comfortable" flat border="b">
      <v-app-bar-title>
        <router-link class="d-inline-flex align-center ga-2 text-high-emphasis brand" to="/">
          <v-icon icon="mdi-rocket-launch" />
          Rocket Explorer
        </router-link>
      </v-app-bar-title>
    </v-app-bar>

    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<script lang="ts" setup>
//
</script>

<style scoped>
.brand {
  text-decoration: none;
}
</style>
