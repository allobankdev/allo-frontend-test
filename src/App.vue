<template>
  <v-app>
    <v-app-bar
      color="white"
      elevation="0"
      border="b"
    >
      <v-container class="d-flex align-center justify-space-between py-0">
        <router-link
          to="/"
          class="d-flex align-center text-decoration-none ga-3"
        >
          <v-avatar
            color="primary"
            variant="tonal"
            size="36"
            rounded="lg"
          >
            <v-icon
              icon="mdi-rocket-launch"
              size="20"
              color="primary"
            />
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold text-slate-900 lh-1">
              SpaceX Rockets
            </div>
            <div class="text-caption text-medium-emphasis">
              Launch Library 2 Explorer
            </div>
          </div>
        </router-link>
      </v-container>
    </v-app-bar>

    <v-main class="bg-background">
      <router-view />
    </v-main>
  </v-app>
</template>

<style scoped>
.lh-1 {
  line-height: 1.2;
}

.text-slate-900 {
  color: #0f172a;
}
</style>
