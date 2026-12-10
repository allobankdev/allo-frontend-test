<template>
  <RouterLink
    :to="`/rockets/${rocket.id}`"
    class="rocket-card"
  >
    <article>
      <div class="rocket-card__image">
        <img
          v-if="rocket.image_url && !imageFailed"
          :src="rocket.image_url"
          :alt="`${displayName} rocket`"
          loading="lazy"
          @error="imageFailed = true"
        >
        <div
          v-else
          class="rocket-card__image-empty"
          aria-label="Rocket image unavailable"
        >
          <span>IMAGE UNAVAILABLE</span>
        </div>
        <span class="rocket-card__number">{{ number }}</span>
      </div>

      <div class="rocket-card__body">
        <div class="rocket-card__heading">
          <span class="rocket-card__maker">{{ rocket.manufacturer?.name || 'SpaceX' }}</span>
          <h2>{{ displayName }}</h2>
        </div>
        <p>{{ rocket.description || 'A description for this rocket is not available.' }}</p>
      </div>
    </article>
  </RouterLink>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { RouterLink } from 'vue-router'
  import type { Rocket } from '@/types/rocket'

  const props = defineProps<{
    rocket: Rocket
    index: number
  }>()

  const imageFailed = ref(false)
  const displayName = computed(() => props.rocket.full_name || props.rocket.name || 'Unnamed rocket')
  const number = computed(() => String(props.index + 1).padStart(2, '0'))
</script>

<style scoped lang="scss">
  .rocket-card {
    display: block;
    min-width: 0;
    color: inherit;
    text-decoration: none;

    &:hover > article,
    &:focus-visible > article {
      border-color: var(--allo-yellow);
      box-shadow: 0 8px 20px rgb(23 23 23 / 7%);
    }

    &:focus-visible {
      outline: 2px solid var(--allo-amber);
      outline-offset: 3px;
    }

    > article {
      display: grid;
      grid-template-columns: minmax(5.5rem, 0.8fr) minmax(0, 1.5fr);
      min-height: 5rem;
      height: 100%;
      overflow: hidden;
      border: 1px solid var(--allo-border);
      border-radius: 0.85rem;
      background: var(--allo-surface);
      transition: border-color 160ms ease, box-shadow 160ms ease;
    }
  }

  .rocket-card__image {
    position: relative;
    overflow: hidden;
    min-height: 5rem;
    background: var(--allo-surface-soft);

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 500ms cubic-bezier(0.2, 0.7, 0.2, 1);
    }

    &:hover img {
      transform: scale(1.035);
    }
  }

  .rocket-card__image-empty {
    display: grid;
    width: 100%;
    height: 100%;
    place-items: center;
    color: var(--allo-muted);
    font-size: 0.65rem;
    letter-spacing: 0.14em;
  }

  .rocket-card__number {
    position: absolute;
    right: 0.5rem;
    bottom: 0.5rem;
    display: grid;
    width: 1.4rem;
    height: 1.4rem;
    place-items: center;
    border-radius: 50%;
    background: var(--allo-yellow);
    color: var(--allo-ink);
    font-size: 0.7rem;
    font-variant-numeric: tabular-nums;
  }

  .rocket-card__body {
    display: flex;
    min-width: 0;
    flex-direction: column;
    justify-content: center;
    padding: 0.3rem 0.5rem;

    p {
      display: -webkit-box;
      overflow: hidden;
      margin: 0.15rem 0 0;
      color: var(--allo-muted);
      font-size: 0.65rem;
      line-height: 1.25;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
    }
  }

  .rocket-card__heading {
    min-width: 0;

    h2 {
      display: -webkit-box;
      overflow: hidden;
      margin: 0;
      font-size: clamp(0.82rem, 0.9vw, 0.98rem);
      font-weight: 500;
      letter-spacing: -0.035em;
      line-height: 1.05;
      overflow-wrap: anywhere;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
    }
  }

  .rocket-card__maker {
    display: block;
    margin-bottom: 0.2rem;
    color: var(--allo-amber);
    font-size: 0.52rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  @media (prefers-reduced-motion: reduce) {
    .rocket-card__image img {
      transition: none;
    }
  }
</style>
