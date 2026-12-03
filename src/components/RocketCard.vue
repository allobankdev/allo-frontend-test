<template>
  <router-link
    :to="`/rockets/${rocket.id}`"
    class="card"
    :class="`card--${variant}`"
    :aria-label="`View ${rocket.name}`"
  >
    <RocketImage
      :src="rocket.imageUrl"
      :alt="rocket.name"
      :ratio="variant === 'row' ? '1 / 1' : '4 / 3'"
      :label="variant === 'tile'"
      class="card__img"
    />
    <div class="card__body">
      <span
        v-if="rocket.local"
        class="card__tag"
      >Added by you</span>
      <h2 class="card__name">
        {{ rocket.name }}
      </h2>
      <p
        class="card__desc"
        :class="{ 'is-missing': !rocket.description }"
        :title="rocket.description || undefined"
      >
        {{ rocket.description ?? 'No description has been published for this rocket yet.' }}
      </p>
    </div>
  </router-link>
</template>

<script lang="ts" setup>
import type { Rocket } from '@/types/rocket'
import RocketImage from './RocketImage.vue'

withDefaults(defineProps<{ rocket: Rocket, variant?: 'tile' | 'row' }>(), { variant: 'tile' })

</script>

<style scoped>
.card { display: flex; color: inherit; text-decoration: none; background: #fff; border-bottom: 4px solid var(--ink); transition: transform .15s, border-color .15s; }
.card:hover { border-color: var(--pad); }
.card__tag { display: inline-block; background: var(--pad); font-weight: 700; font-size: .75rem; padding: 3px 10px; border-radius: 99px; margin-bottom: 8px; }
.card__name { font-weight: 800; line-height: 1.1; }
.card__desc { color: var(--mute); line-height: 1.5; display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden; }
.card__body { display: flex; flex: 1; flex-direction: column; }
.card__meta { display: flex; flex-wrap: wrap; gap: 6px; margin-top: auto; padding-top: 16px; }
.card__meta span { background: #f1f5f9; border-radius: 999px; color: #475569; font-size: .75rem; line-height: 1.3; padding: 4px 8px; }

.card--tile { flex-direction: column; padding: 16px; border-radius: 22px; color: black}
.card--tile:hover { transform: translateY(-3px); }
.card--tile .card__body { padding-top: 16px; }
.card--tile .card__name { font-size: 1.5rem; margin-bottom: 8px; }
.card--tile .card__desc { -webkit-line-clamp: 4; }

.card--row { gap: 14px; padding: 10px; border-bottom-width: 3px; border-radius: 16px; align-items: center; color: black; }
.card--row .card__img { width: 96px; flex: none; }
.card--row .card__name { font-size: 1.15rem; margin-bottom: 4px; }
.card--row .card__desc { font-size: .9rem; -webkit-line-clamp: 2; }
@media (prefers-reduced-motion: reduce) { .card { transition: none; } }
</style>
