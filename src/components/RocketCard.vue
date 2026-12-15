<template>
  <v-card
    border
    class="rocket-card d-flex flex-column h-100"
    hover
    rounded="lg"
    @click="emit('select', rocket.id)"
  >
    <div class="rocket-image-wrapper">
      <v-img
        v-if="rocket.imageUrl && !imageBroken"
        :alt="rocket.fullName"
        cover
        height="210"
        :src="rocket.imageUrl"
        @error="imageBroken = true"
      >
        <template #placeholder>
          <div class="d-flex align-center justify-center fill-height bg-surface-variant">
            <v-progress-circular
              color="primary"
              indeterminate
              size="28"
            />
          </div>
        </template>
      </v-img>

      <div
        v-else
        class="d-flex flex-column align-center justify-center bg-surface-variant"
        style="height: 210px;"
      >
        <v-icon
          color="medium-emphasis"
          icon="mdi-rocket-launch-outline"
          size="56"
        />
        <span class="text-caption text-medium-emphasis mt-2">
          No image available
        </span>
      </div>

      <v-chip
        v-if="rocket.isLocal"
        class="custom-badge"
        color="secondary"
        label
        size="x-small"
        variant="flat"
      >
        Custom
      </v-chip>
    </div>

    <v-card-title class="text-h6 font-weight-bold pt-4 pb-1">
      {{ rocket.fullName }}
    </v-card-title>

    <v-card-text class="flex-grow-1 text-body-2 text-medium-emphasis">
      <p class="rocket-description">
        {{ formattedDescription }}
      </p>
    </v-card-text>

    <v-divider />

    <v-card-actions class="px-4 py-3">
      <span class="text-caption text-medium-emphasis">
        {{ formattedCost }}
      </span>
      <v-spacer />
      <v-btn
        append-icon="mdi-arrow-right"
        color="primary"
        size="small"
        variant="text"
      >
        Details
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script lang="ts" setup>
  import { computed, ref, watch } from 'vue'
  import type { Rocket } from '@/types/rocket'
  import { formatCurrencyUsd, formatDescription } from '@/utils/formatters'

  const props = defineProps<{
    rocket: Rocket
  }>()

  const emit = defineEmits<{
    select: [id: string]
  }>()

  const imageBroken = ref(false)

  watch(
    () => props.rocket.imageUrl,
    () => {
      imageBroken.value = false
    },
  )

  const formattedDescription = computed(() => formatDescription(props.rocket.description))
  const formattedCost = computed(() => formatCurrencyUsd(props.rocket.launchCost))
</script>

<style scoped>
.rocket-card {
  cursor: pointer;
  transition: transform 0.16s ease;
}

.rocket-card:hover {
  transform: translateY(-2px);
}

.rocket-image-wrapper {
  position: relative;
}

.custom-badge {
  position: absolute;
  top: 12px;
  right: 12px;
}

.rocket-description {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.5;
}
</style>
