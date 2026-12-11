<script lang="ts" setup>
</script>

<template>
  <main class="page-container">
    <div class="title-container">
      <div class="title">
        SpaceX Rockets
      </div>
      <div class="watermark">
        By Marvin Scifo Yehezkiel Hutahaean
      </div>
    </div>
    <RouterView v-slot="{ Component }">
      <KeepAlive include="Home">
        <component :is="Component" />
      </KeepAlive>
    </RouterView>
  </main>
</template>

<style scoped>
.title-container {
  margin-bottom: 60px
}

.watermark {
  font-size: xx-small;
  display: flex;
  align-items: center;
  justify-content: center;
}

.title {
  font-size: xx-large;
  display: flex;
  align-items: center;
  justify-content: center;
}

.page-container {
  max-width: 1200px; /* Keeps content readable on large monitors */
  margin: 0 auto;    /* Centers the container horizontally */
  padding: 24px 32px; /* Top/bottom 24px, left/right 32px margin across all pages */
}
</style>

