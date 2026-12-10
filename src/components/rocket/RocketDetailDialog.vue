<template>
  <v-dialog
    v-model="open"
    class="rocket-detail-dialog"
    max-width="720"
    scrollable
  >
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center">
        <v-icon
          class="mr-2"
          icon="mdi-rocket-launch"
        />
        Rocket details
        <v-spacer />
        <v-btn
          aria-label="Close"
          icon="mdi-close"
          size="small"
          variant="text"
          @click="open = false"
        />
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-0">
        <RocketDetailContent
          v-if="rocketId"
          :rocket-id="rocketId"
        />
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
  import RocketDetailContent from './RocketDetailContent.vue'

  const open = defineModel<boolean>({ default: false })
  defineProps<{ rocketId: string | null }>()
</script>

<style>
.rocket-detail-dialog > .v-overlay__scrim {
  --v-overlay-opacity: 1;
  background: rgb(0 0 0 / 0.7);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
</style>
