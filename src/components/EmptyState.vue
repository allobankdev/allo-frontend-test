<template>
  <v-card
    border
    class="mx-auto text-center pa-8 pa-sm-10"
    max-width="520"
    rounded="xl"
    variant="flat"
  >
    <v-avatar
      class="mb-4"
      color="primary"
      size="64"
      variant="tonal"
    >
      <v-icon
        :icon="icon"
        size="32"
      />
    </v-avatar>

    <h2 class="text-h6 font-weight-bold mb-2">
      {{ title }}
    </h2>

    <p
      v-if="description"
      class="text-body-2 text-medium-emphasis mb-6"
    >
      {{ description }}
    </p>

    <v-btn
      v-if="actionLabel"
      color="primary"
      variant="tonal"
      @click="emit('action')"
    >
      {{ actionLabel }}
    </v-btn>
  </v-card>
</template>

<script setup lang="ts">
  interface Props {
    icon?: string
    title: string
    description?: string
    actionLabel?: string
  }

  withDefaults(defineProps<Props>(), {
    icon: 'mdi-rocket-outline',
    description: '',
    actionLabel: '',
  })

  const emit = defineEmits<{
    action: []
  }>()
</script>
