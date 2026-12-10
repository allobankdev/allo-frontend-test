<template>
  <v-app>
    <v-app-bar
      color="surface"
      flat
      border="b"
    >
      <v-app-bar-title>
        <router-link
          to="/"
          class="app-title"
        >
          <v-icon
            icon="mdi-rocket-launch"
            class="mr-2"
          />
          SpaceX Rockets
        </router-link>
      </v-app-bar-title>
    </v-app-bar>

    <v-main>
      <v-container class="py-8">
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>

<style scoped>
  .app-title {
    color: inherit;
    text-decoration: none;
  }
</style>
