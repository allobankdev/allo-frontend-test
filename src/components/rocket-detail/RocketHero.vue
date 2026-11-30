<template>
  <header class="rocket-hero">
    <div class="rocket-hero__media">
      <RocketImage
        :src="rocket.imageUrl"
        :alt="rocket.name"
        :aspect-ratio="aspectRatio"
        eager
        rounded="lg"
        :view-transition-name="morph.image.value"
      />
    </div>

    <div class="rocket-hero__content">
      <div class="rocket-hero__meta">
        <span
          v-if="eyebrow"
          class="rocket-hero__eyebrow"
        >{{ eyebrow }}</span>
        <ul
          class="rocket-hero__pills"
          role="list"
          aria-label="Status"
        >
          <li
            class="pill"
            :class="`pill--${status.tone}`"
          >
            <span
              class="pill__dot"
              aria-hidden="true"
            />
            {{ status.label }}
          </li>
          <li
            v-if="reusable"
            class="pill"
          >
            <AppIcon
              :icon="rocket.reusable ? mdiRecycle : mdiArrowDownBold"
              size="14"
              aria-hidden="true"
              :motion="rocket.reusable ? 'spin' : 'drop'"
            />
            {{ reusable }}
          </li>
          <li
            v-if="isLocal"
            class="pill pill--local"
          >
            <AppIcon
              :icon="mdiAccountOutline"
              size="14"
              aria-hidden="true"
              motion="lift"
            />
            Added by you
          </li>
        </ul>
      </div>

      <h1
        ref="heading"
        class="rocket-hero__name"
        tabindex="-1"
        :style="morph.name.value ? { viewTransitionName: morph.name.value, viewTransitionClass: 'rocket-title' } : undefined"
      >
        {{ rocket.name }}
      </h1>

      <p
        v-if="rocket.manufacturer"
        class="rocket-hero__manufacturer"
      >
        Built by <span class="rocket-hero__maker">{{ rocket.manufacturer }}</span>
      </p>

      <p
        class="rocket-hero__description"
        :class="{ 'rocket-hero__description--missing': !rocket.description }"
      >
        {{ rocket.description ?? FALLBACK_COPY.description }}
      </p>

      <div
        v-if="rocket.wikiUrl"
        class="rocket-hero__links"
      >
        <a
          :href="rocket.wikiUrl"
          class="rocket-hero__link"
          target="_blank"
          rel="noopener noreferrer"
        >
          Read more on Wikipedia
          <AppIcon
            :icon="mdiArrowTopRight"
            size="16"
            class="rocket-hero__link-icon"
            aria-hidden="true"
            motion="nudge-up"
          />
          <span class="visually-hidden">(opens in a new tab)</span>
        </a>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
  /**
   * Split hero: large photo on the left, identity and story on the right.
   * Shares view transition names with the list card for the morph.
   */
  import { mdiAccountOutline, mdiArrowDownBold, mdiArrowTopRight, mdiRecycle } from '@mdi/js'
  import { computed, useTemplateRef } from 'vue'
  import RocketImage from '@/components/rockets/RocketImage.vue'
  import type { Rocket } from '@/features/rockets/model'
  import { FALLBACK_COPY } from '@/lib/format'
  import { useMorphNames } from '@/router/view-transitions'
  import {
    HERO_ASPECT_RATIO,
    reusableLabel,
    rocketEyebrow,
    rocketStatus,
  } from './detail-format'
  import AppIcon from '@/components/app/AppIcon.vue'

  const props = defineProps<{
    rocket: Rocket
  }>()

  /** Shared element names, only while a list <-> detail route transition runs. */
  const morph = useMorphNames(() => props.rocket.id)

  const aspectRatio = HERO_ASPECT_RATIO

  const eyebrow = computed(() => rocketEyebrow(props.rocket))
  const status = computed(() => rocketStatus(props.rocket.active))
  const reusable = computed(() => reusableLabel(props.rocket.reusable))
  const isLocal = computed(() => props.rocket.source === 'local')

  const heading = useTemplateRef<HTMLHeadingElement>('heading')

  defineExpose({
    /** Move focus to the rocket name (route change, first load). */
    focusHeading: () => heading.value?.focus({ preventScroll: true }),
  })
</script>

<style scoped>
.rocket-hero {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
  gap: clamp(var(--app-space-5), 4vw, var(--app-space-8));
  align-items: start;
}

.rocket-hero__media {
  position: sticky;
  top: calc(var(--app-header-height) + 72px);
  min-width: 0;
}

.rocket-hero__content {
  display: flex;
  flex-direction: column;
  gap: var(--app-space-4);
  min-width: 0;
  padding-top: var(--app-space-2);
}

.rocket-hero__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--app-space-3);
}

.rocket-hero__eyebrow {
  font-family: var(--app-font-mono);
  font-size: 0.8125rem;
  letter-spacing: 0.04em;
  color: rgb(var(--v-theme-accent));
}

.rocket-hero__pills {
  display: flex;
  flex-wrap: wrap;
  gap: var(--app-space-2);
}

.pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding: 0 10px;
  border: var(--app-hairline);
  border-radius: var(--app-radius-pill);
  font-size: 0.75rem;
  font-weight: 550;
  color: rgb(var(--v-theme-on-surface-variant));
  background: rgb(var(--v-theme-surface));
}

.pill__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}

.pill--active {
  color: rgb(var(--v-theme-success));
  border-color: color-mix(in srgb, rgb(var(--v-theme-success)) 35%, transparent);
}

.pill--active .pill__dot {
  box-shadow: 0 0 0 3px color-mix(in srgb, rgb(var(--v-theme-success)) 20%, transparent);
}

.pill--retired .pill__dot {
  background: transparent;
  border: 1.5px solid currentColor;
}

.pill--unknown .pill__dot {
  opacity: 0.45;
}

.pill--local {
  color: rgb(var(--v-theme-accent));
  border-color: color-mix(in srgb, rgb(var(--v-theme-accent)) 40%, transparent);
  background: color-mix(in srgb, rgb(var(--v-theme-accent)) 8%, rgb(var(--v-theme-surface)));
}

.rocket-hero__name {
  font-family: var(--app-font-display);
  font-size: clamp(min(2.25rem, 12vw), 1.6rem + 3vw, 4rem);
  font-weight: 650;
  line-height: 1;
  letter-spacing: -0.03em;
  overflow-wrap: anywhere;
  /* Hug the text so the shared element morph from the card title keeps its aspect ratio. */
  width: fit-content;
  max-width: 100%;
}

/* Programmatic focus target (tabindex -1) for route changes, not a control: no ring. */
.rocket-hero__name:focus,
.rocket-hero__name:focus-visible {
  outline: none;
}

.rocket-hero__manufacturer {
  font-size: 0.9375rem;
  color: rgb(var(--v-theme-on-surface-variant));
}

.rocket-hero__maker {
  color: rgb(var(--v-theme-on-surface));
  font-weight: 550;
}

.rocket-hero__description {
  /* Added rockets can hold anything: links, one long word, blank lines. */
  overflow-wrap: anywhere;
  white-space: pre-line;
  max-width: 62ch;
  padding-top: var(--app-space-4);
  border-top: var(--app-hairline);
  font-size: 1.0625rem;
  line-height: 1.65;
}

.rocket-hero__description--missing {
  font-style: italic;
  color: rgb(var(--v-theme-on-surface-variant));
}

.rocket-hero__links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--app-space-3);
}

.rocket-hero__link {
  display: inline-flex;
  align-items: center;
  gap: var(--app-space-1);
  font-weight: 550;
  color: rgb(var(--v-theme-secondary));
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
  transition: text-decoration-color var(--app-duration-fast) var(--app-ease-standard);
}

.rocket-hero__link:hover {
  text-decoration-color: currentColor;
}

.rocket-hero__link-icon {
  transition: transform var(--app-duration-base) var(--app-ease-spring);
}

.rocket-hero__link:hover .rocket-hero__link-icon,
.rocket-hero__link:focus-visible .rocket-hero__link-icon {
  transform: translate(2px, -2px);
}

@media (max-width: 599.98px) {
  .rocket-hero {
    grid-template-columns: minmax(0, 1fr);
  }

  .rocket-hero__media {
    position: static;
  }

  .rocket-hero__content {
    padding-top: 0;
  }
}
</style>
