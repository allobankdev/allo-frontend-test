<template>
  <v-app>
    <v-app-bar
      color="surface"
      flat
      border="b"
    >
      <v-app-bar-title>
        <router-link
          :to="{ name: '/' }"
          class="d-inline-flex align-center ga-2 text-decoration-none text-high-emphasis"
        >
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
