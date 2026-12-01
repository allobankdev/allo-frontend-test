<template>
  <v-app>
    <v-app-bar
      border
      flat
    >
      <v-app-bar-title>
        <router-link
          class="brand text-decoration-none text-high-emphasis"
          to="/"
        >
          <v-icon
            color="primary"
            icon="mdi-rocket-launch"
          />
          Rocket List
        </router-link>
      </v-app-bar-title>
    </v-app-bar>

    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<style scoped>
.brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
}
</style>
