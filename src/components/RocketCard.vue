<!--
  RocketCard.vue

  One rocket in the list. Navigates to the detail screen on click and copes
  with a missing image or description.
-->

<template>
  <v-card
    class="rocket-card h-100 d-flex flex-column"
    :to="`/rockets/${rocket.id}`"
    variant="flat"
  >
    <!-- Clips the image while it scales on hover. -->
    <div class="rocket-card__media">
      <RocketImage
        :alt="rocket.name"
        height="200"
        :src="rocket.imageUrl"
      />
    </div>

    <div class="flex-grow-1 px-5 pt-5 pb-4">
      <h2 class="text-h6 font-weight-bold mb-1">
        {{ rocket.name }}
      </h2>

      <p
        v-if="shortDescription"
        class="text-body-2 text-medium-emphasis mb-0"
      >
        {{ shortDescription }}
      </p>
      <p
        v-else
        class="text-body-2 text-disabled font-italic mb-0"
      >
        No description available
      </p>
    </div>

    <div class="rocket-card__footer d-flex align-center px-5 py-3">
      <span class="text-caption font-weight-medium text-primary">
        View details
      </span>
      <v-icon
        class="rocket-card__arrow ms-1"
        color="primary"
        icon="mdi-arrow-right"
        size="16"
      />
    </div>
  </v-card>
</template>

<script lang="ts" setup>
  import { computed } from 'vue'
  import { truncate } from '@/utils/format'
  import type { Rocket } from '@/types/rocket'

  const props = defineProps<{ rocket: Rocket }>()

  const shortDescription = computed(() => truncate(props.rocket.description))
</script>

<style scoped>
/*
 * The page is white, so the border is what gives the card its edge. It stays
 * the same colour on hover — only the shadow changes.
 */
.rocket-card {
  border: 2px solid #f5f5f5;
  transition: box-shadow 180ms ease, transform 180ms ease;
}

.rocket-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 14px 32px rgba(30, 46, 79, 0.12);
}

/*
 * The wrapper clips the scaled image, so the zoom stays inside the card's
 * rounded corners instead of spilling past them.
 */
.rocket-card__media {
  overflow: hidden;
}

/*
 * `:deep` is needed because the element that actually carries the image is
 * rendered inside `v-img`, beyond this component's scoped styles.
 */
.rocket-card__media :deep(.v-img__img) {
  transition: transform 450ms cubic-bezier(0.22, 0.61, 0.36, 1);
}

/* The placeholder glyph is not a photograph, so it is not zoomed. */
.rocket-card:hover .rocket-card__media :deep(.v-img:not(.rocket-image--empty) .v-img__img) {
  transform: scale(1.07);
}

/* A hairline, not a full divider — it separates the action from the copy. */
.rocket-card__footer {
  border-top: 1px solid rgba(30, 46, 79, 0.08);
}

.rocket-card__arrow {
  transition: transform 180ms ease;
}

.rocket-card:hover .rocket-card__arrow {
  transform: translateX(3px);
}

/* The lift reads as decoration, so it is dropped when motion is reduced. */
@media (prefers-reduced-motion: reduce) {
  .rocket-card,
  .rocket-card__arrow,
  .rocket-card__media :deep(.v-img__img) {
    transition: none;
  }

  .rocket-card:hover,
  .rocket-card:hover .rocket-card__arrow,
  .rocket-card:hover .rocket-card__media :deep(.v-img__img) {
    transform: none;
  }
}
</style>
