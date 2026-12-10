<template>
  <main class="detail-page">
    <header class="site-header">
      <RouterLink
        class="wordmark"
        to="/"
        aria-label="Allobank frontend assessment home"
      >
        <span class="wordmark__name">
          <img
            class="wordmark__logo"
            src="https://www.allobank.com/assets/logo-allo.png"
            alt="Allobank"
          >
          <span class="wordmark__assessment">frontend assessment</span>
        </span>
      </RouterLink>
      <span class="site-header__edition">
        SPACEX <span aria-hidden="true">/</span> VEHICLE FILE
      </span>
    </header>

    <nav
      class="detail-nav"
      aria-label="Breadcrumb"
    >
      <RouterLink to="/">
        <span aria-hidden="true">←</span> ALL VEHICLES
      </RouterLink>
      <span>VEHICLE PROFILE</span>
    </nav>

    <div
      v-if="status === 'loading'"
      class="detail-loading"
      role="status"
    >
      <span class="eyebrow">RETRIEVING VEHICLE DATA</span>
      <div class="detail-loading__image" />
      <div class="detail-loading__line" />
      <div class="detail-loading__line detail-loading__line--short" />
    </div>

    <section
      v-else-if="status === 'error'"
      class="detail-state"
      role="alert"
    >
      <p class="eyebrow">
        VEHICLE UNAVAILABLE
      </p>
      <h1>We couldn’t open this vehicle file.</h1>
      <p>{{ errorMessage }}</p>
      <div class="detail-state__actions">
        <button
          type="button"
          class="retry-button"
          @click="loadRocket"
        >
          Try again <span aria-hidden="true">↗</span>
        </button>
        <RouterLink
          class="text-link"
          to="/"
        >
          Return to the collection
        </RouterLink>
      </div>
    </section>

    <template v-else-if="rocket">
      <section class="detail-hero">
        <div class="detail-hero__copy">
          <p class="eyebrow">
            {{ entryLabel }} <span>—</span> {{ rocket.id }}
          </p>
          <h1>{{ displayName }}</h1>
          <p class="detail-hero__description">
            {{ rocket.description || 'A description for this rocket is not available.' }}
          </p>
        </div>

        <div class="detail-image">
          <img
            v-if="rocket.image_url && !imageFailed"
            :src="rocket.image_url"
            :alt="`${displayName} rocket`"
            @error="imageFailed = true"
          >
          <div
            v-else
            class="detail-image__empty"
            role="img"
            :aria-label="`${displayName} image unavailable`"
          >
            <span>IMAGE UNAVAILABLE</span>
          </div>
        </div>
      </section>

      <section
        class="vehicle-data"
        aria-labelledby="vehicle-data-title"
      >
        <div class="vehicle-data__intro">
          <p class="eyebrow">
            SPECIFICATIONS
          </p>
          <h2 id="vehicle-data-title">
            At a glance
          </h2>
        </div>
        <dl class="vehicle-data__list">
          <div class="vehicle-data__row">
            <dt>Cost per launch</dt>
            <dd>{{ launchCost }}</dd>
          </div>
          <div class="vehicle-data__row">
            <dt>Country</dt>
            <dd>{{ country }}</dd>
          </div>
          <div class="vehicle-data__row">
            <dt>First flight</dt>
            <dd>{{ firstFlight }}</dd>
          </div>
        </dl>
      </section>
    </template>

    <footer class="site-footer">
      <span>LAUNCH INDEX</span>
      <span>DATA: LAUNCH LIBRARY 2</span>
      <RouterLink to="/">
        BACK TO THE COLLECTION <span aria-hidden="true">↑</span>
      </RouterLink>
    </footer>
  </main>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref, watch } from 'vue'
  import { RouterLink, useRoute } from 'vue-router'
  import { useRocketStore } from '@/composables/useRocketStore'
  import type { Rocket } from '@/types/rocket'

  type DetailStatus = 'loading' | 'success' | 'error'

  const route = useRoute()
  const { fetchRocketById } = useRocketStore()
  const rocket = ref<Rocket | null>(null)
  const status = ref<DetailStatus>('loading')
  const errorMessage = ref('')
  const imageFailed = ref(false)
  let requestSequence = 0

  const displayName = computed(() => rocket.value?.full_name || rocket.value?.name || 'Unnamed rocket')
  const entryLabel = computed(() => rocket.value && rocket.value.id < 0 ? 'LOCAL ENTRY' : 'SPACEX VEHICLE')
  const launchCost = computed(() => {
    const rawCost = rocket.value?.launch_cost
    const cost = typeof rawCost === 'number'
      ? rawCost
      : typeof rawCost === 'string' && rawCost.trim()
        ? Number(rawCost)
        : Number.NaN

    return Number.isFinite(cost) && cost >= 0
      ? new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
      }).format(cost)
      : 'Not available'
  })
  const country = computed(() => rocket.value?.manufacturer?.country_code || 'Not available')
  const firstFlight = computed(() => {
    const dateValue = rocket.value?.maiden_flight
    if (!dateValue) return 'Not available'

    const date = new Date(dateValue)
    if (Number.isNaN(date.getTime())) return dateValue

    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(date)
  })

  async function loadRocket() {
    const currentRequest = ++requestSequence
    const routeId = route.params.id
    const id = typeof routeId === 'string' ? Number(routeId) : Number.NaN

    rocket.value = null
    imageFailed.value = false
    errorMessage.value = ''

    if (!Number.isSafeInteger(id) || id === 0) {
      errorMessage.value = 'The vehicle address is not valid.'
      status.value = 'error'
      return
    }

    status.value = 'loading'

    try {
      const result = await fetchRocketById(id)
      if (currentRequest !== requestSequence) return

      rocket.value = result
      status.value = 'success'
    } catch (error) {
      if (currentRequest !== requestSequence) return

      errorMessage.value = error instanceof Error
        ? error.message
        : 'An unexpected error occurred while loading this vehicle.'
      status.value = 'error'
    }
  }

  onMounted(() => {
    void loadRocket()
  })

  watch(() => route.params.id, () => {
    void loadRocket()
  })
</script>

<style scoped lang="scss">
  .detail-page {
    display: flex;
    height: 100vh;
    height: 100dvh;
    flex-direction: column;
    overflow: hidden;
    padding: 0 clamp(1.25rem, 5.5vw, 6rem);
    background: var(--allo-surface);
    color: var(--allo-ink);
  }

  .site-header,
  .site-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--allo-border);
  }

  .site-header {
    min-height: 3.75rem;
    flex: 0 0 auto;
    gap: 1rem;
  }

  .wordmark {
    display: inline-flex;
    align-items: center;
    min-width: 0;
    color: inherit;
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: -0.045em;
    text-decoration: none;
  }

  .wordmark__name {
    display: inline-flex;
    align-items: flex-end;
    flex-wrap: nowrap;
    gap: 0.45rem;
  }

  .wordmark__logo {
    display: block;
    width: auto;
    height: 1.55rem;
    object-fit: contain;
  }

  .wordmark__assessment {
    display: inline-flex;
    align-items: center;
    flex: 0 0 auto;
    font-size: clamp(0.75rem, 1vw, 0.85rem);
    line-height: 1;
    white-space: nowrap;
  }

  .site-header__edition {
    display: inline-flex;
    align-items: center;
    flex: 0 0 auto;
    gap: 0.5rem;
    padding: 0.42rem 0.75rem;
    border: 1px solid var(--allo-border);
    border-radius: 999px;
    color: var(--allo-muted);
    font-size: 0.6rem;
    font-weight: 600;
    letter-spacing: 0.08em;

    span {
      color: var(--allo-yellow);
    }
  }

  .eyebrow,
  .site-footer {
    font-size: 0.65rem;
    letter-spacing: 0.12em;
  }

  .eyebrow {
    color: var(--allo-muted);
  }

  .detail-nav {
    display: flex;
    flex: 0 0 auto;
    justify-content: space-between;
    padding: 0.55rem 0;
    border-bottom: 1px solid var(--allo-border);
    color: var(--allo-muted);
    font-size: 0.65rem;
    letter-spacing: 0.12em;

    a {
      color: var(--allo-ink);
      text-decoration: none;

      span {
        margin-right: 0.4rem;
        color: var(--allo-amber);
      }

      &:hover {
        color: var(--allo-amber);
      }
    }
  }

  .eyebrow {
    margin: 0;
    font-weight: 500;

    span {
      padding: 0 0.35rem;
      color: var(--allo-amber);
    }
  }

  .detail-hero {
    display: grid;
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
    align-items: center;
    gap: clamp(1rem, 3vw, 2rem);
    padding: clamp(0.65rem, 2vh, 1.25rem) 0 0.5rem;
  }

  .detail-hero__copy {
    h1 {
      margin: 0.7rem 0 0.6rem;
      font-size: clamp(2.8rem, 5.5vw, 5rem);
      font-weight: 700;
      letter-spacing: -0.07em;
      line-height: 0.88;
      overflow-wrap: anywhere;
    }
  }

  .detail-hero__description {
    max-width: 34rem;
    margin: 0;
    color: var(--allo-muted);
    font-size: clamp(0.82rem, 1.1vw, 0.95rem);
    line-height: 1.5;
  }

  .detail-image {
    display: grid;
    max-height: clamp(9rem, 28vh, 16rem);
    aspect-ratio: 1.7;
    place-items: center;
    overflow: hidden;
    border-radius: 1rem;
    background: var(--allo-surface-soft);

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .detail-image__empty {
    display: grid;
    width: 100%;
    height: 100%;
    place-items: center;
    color: var(--allo-muted-light);
    font-size: 0.65rem;
    letter-spacing: 0.14em;
  }

  .vehicle-data {
    display: grid;
    grid-template-columns: 1fr;
    flex: 0 0 auto;
    gap: 0.5rem;
    padding: 0.65rem 0 1rem;
    border-top: 1px solid var(--allo-border);
  }

  .vehicle-data__intro {
    display: flex;
    align-items: baseline;
    gap: 1rem;

    h2 {
      margin: 0;
      font-size: clamp(1.25rem, 2.2vw, 1.75rem);
      font-weight: 700;
      letter-spacing: -0.04em;
    }
  }

  .vehicle-data__list {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.9rem;
    margin: 0;
  }

  .vehicle-data__row {
    display: flex;
    min-width: 0;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
    padding: 0.8rem;
    border: 1px solid var(--allo-border);
    border-radius: 0.75rem;
    background: var(--allo-surface-soft);

    dt {
      color: var(--allo-muted);
      font-size: 0.66rem;
    }

    dd {
      margin: 0;
      font-size: 0.8rem;
      overflow-wrap: anywhere;
    }
  }

  .detail-loading {
    width: 100%;
    max-width: 60rem;
    margin: auto;
    padding: 1rem 0;
  }

  .detail-loading__image,
  .detail-loading__line {
    background: linear-gradient(100deg, #f3f3f3 30%, var(--allo-surface-soft) 45%, #f3f3f3 60%);
    background-size: 200% 100%;
    animation: shimmer 1.5s ease-in-out infinite;
  }

  .detail-loading__image {
    max-height: clamp(9rem, 28vh, 16rem);
    margin-top: 0.8rem;
    aspect-ratio: 1.7;
  }

  .detail-loading__line {
    width: 55%;
    height: 1.1rem;
    margin-top: 1.5rem;
  }

  .detail-loading__line--short {
    width: 35%;
    height: 0.8rem;
    margin-top: 0.7rem;
  }

  .detail-state {
    width: 100%;
    max-width: 45rem;
    margin: auto;
    padding: 2rem 0;

    h1 {
      margin: 1.1rem 0 0.8rem;
      font-size: clamp(2.4rem, 6vw, 5rem);
      font-weight: 700;
      letter-spacing: -0.04em;
      line-height: 0.98;
    }

    > p:not(.eyebrow) {
      color: var(--allo-muted);
      line-height: 1.65;
    }
  }

  .detail-state__actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 1rem;
    margin-top: 1.5rem;
  }

  .retry-button {
    display: inline-flex;
    align-items: center;
    gap: 1.5rem;
    padding: 0.8rem 1rem;
    border: 1px solid var(--allo-yellow);
    border-radius: 999px;
    background: var(--allo-yellow);
    color: inherit;
    cursor: pointer;
    font: inherit;
    transition: background-color 180ms ease, color 180ms ease;

    &:hover {
      background: var(--allo-yellow-hover);
    }

    &:focus-visible {
      outline: 2px solid var(--allo-amber);
      outline-offset: 3px;
    }
  }

  .text-link {
    color: var(--allo-ink);
    font-size: 0.85rem;
    text-decoration-color: var(--allo-yellow);
    text-underline-offset: 0.25rem;
  }

  .site-footer {
    min-height: 2.5rem;
    flex: 0 0 auto;
    margin-top: auto;
    border-top: 1px solid var(--allo-border);
    border-bottom: 0;
    color: var(--allo-muted-light);

    a {
      color: inherit;
      text-decoration: none;

      &:hover {
        color: var(--allo-amber);
      }
    }
  }

  @keyframes shimmer {
    to {
      background-position-x: -200%;
    }
  }

  @media (max-width: 760px) {
    .site-header {
      min-height: auto;
      align-items: flex-start;
      flex-wrap: nowrap;
      gap: 0.75rem;
      padding: 0.65rem 0;
    }

    .wordmark {
      width: auto;
      flex: 0 1 auto;
    }

    .wordmark__name {
      align-items: flex-start;
      flex-direction: column;
      gap: 0.2rem;
    }

    .wordmark__logo {
      height: 1.3rem;
    }

    .wordmark__assessment {
      font-size: 0.68rem;
    }

    .site-header__edition {
      margin-left: auto;
      padding: 0.35rem 0.5rem;
      font-size: 0.5rem;
    }

    .detail-hero {
      grid-template-columns: 1fr;
      gap: 0.65rem;
      padding: 0.75rem 0 0.5rem;
    }

    .detail-hero__copy h1 {
      margin: 0.45rem 0;
      font-size: clamp(2.4rem, 9vw, 3.5rem);
    }

    .detail-image {
      max-height: clamp(7.5rem, 24vh, 12rem);
    }

    .vehicle-data {
      grid-template-columns: 1fr;
      gap: 0.5rem;
      padding-top: 0.6rem;
    }

    .vehicle-data__list {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.5rem 0.8rem;
    }

    .vehicle-data__row:last-child {
      grid-column: 1 / -1;
    }

    .detail-loading {
      padding: 0.8rem 0;
    }

    .detail-loading__image {
      margin-top: 0.6rem;
    }

    .site-footer {
      min-height: 2rem;
      font-size: 0.48rem;

      span:last-child {
        display: none;
      }
    }
  }

  @media (max-height: 650px) {
    .detail-hero {
      padding-top: 0.4rem;
    }

    .detail-hero__description {
      font-size: 0.78rem;
      line-height: 1.35;
    }

    .detail-image {
      max-height: 22vh;
    }

    .vehicle-data {
      padding-bottom: 0.5rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .detail-loading__image,
    .detail-loading__line {
      animation: none;
    }
  }
</style>
