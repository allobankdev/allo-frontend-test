<template>
  <v-card
    border
    class="mx-auto my-8 pa-8 text-center"
    max-width="520"
    rounded="lg"
    variant="tonal"
  >
    <v-icon
      class="mb-4"
      :color="color"
      :icon="icon"
      size="56"
    />

    <h2 class="text-h5 font-weight-bold mb-2">
      {{ title }}
    </h2>

    <p class="text-body-1 text-medium-emphasis mb-6">
      {{ message }}
    </p>

    <div class="d-flex flex-wrap justify-center ga-3">
      <v-btn
        v-if="actionLabel"
        :color="color"
        :prepend-icon="actionIcon"
        variant="flat"
        @click="emit('action')"
      >
        {{ actionLabel }}
      </v-btn>
      <slot name="secondary-action" />
    </div>
  </v-card>
</template>

<script lang="ts" setup>
withDefaults(
  defineProps<{
    icon?: string
    title: string
    message: string
    actionLabel?: string
    actionIcon?: string
    color?: string
  }>(),
  {
    icon: 'mdi-alert-circle-outline',
    actionLabel: undefined,
    actionIcon: 'mdi-refresh',
    color: 'primary',
  }
)

const emit = defineEmits<{
  action: []
}>()
</script>
