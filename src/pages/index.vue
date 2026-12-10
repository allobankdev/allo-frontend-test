<template>
  <main class="catalogue">
    <header class="site-header">
      <a
        class="wordmark"
        href="/"
        aria-label="Launch Index home"
      >
        <span
          class="wordmark__mark"
          aria-hidden="true"
        >L</span>
        <span>LAUNCH<br>INDEX</span>
      </a>
      <span class="site-header__note">AN OPEN ARCHIVE OF SPACEFLIGHT</span>
      <span class="site-header__edition">SPACEX&nbsp; / &nbsp;CATALOGUE</span>
    </header>

    <section
      class="intro"
      aria-labelledby="page-title"
    >
      <p class="eyebrow">
        VEHICLE ARCHIVE <span>—</span> 2026
      </p>
      <div class="intro__content">
        <h1 id="page-title">
          Built to<br><em>leave Earth.</em>
        </h1>
        <div class="intro__aside">
          <p>
            A closer look at the launch vehicles that carry people, cargo, and ambition
            beyond our atmosphere.
          </p>
          <span class="intro__count">
            <template v-if="status === 'success'">{{ rockets.length }} VEHICLES</template>
            <template v-else>SPACE X COLLECTION</template>
          </span>
        </div>
      </div>
      <div class="intro__rule">
        <span>01</span>
        <span>THE FLEET</span>
        <span>PICK A VEHICLE</span>
      </div>
    </section>

    <section
      class="fleet"
      aria-label="SpaceX rocket collection"
    >
      <div
        v-if="status === 'success'"
        class="fleet-toolbar"
      >
        <div class="fleet-toolbar__summary">
          <p>THE COLLECTION</p>
          <span>{{ filteredRockets.length }} OF {{ rockets.length }} VEHICLES</span>
        </div>
        <div class="fleet-toolbar__actions">
          <label class="fleet-search">
            <span>FILTER BY</span>
            <input
              v-model="searchQuery"
              type="search"
              aria-label="Filter rockets by name, description, or country"
              placeholder="Name, description, country"
            >
          </label>
          <button
            type="button"
            class="add-button"
            @click="isAddDialogOpen = true"
          >
            Add a vehicle <span aria-hidden="true">+</span>
          </button>
        </div>
      </div>

      <div
        v-if="status === 'loading' || status === 'idle'"
        class="rocket-grid"
        aria-label="Loading rockets"
      >
        <div
          v-for="index in 6"
          :key="index"
          class="loading-card"
          aria-hidden="true"
        >
          <div class="loading-card__image" />
          <div class="loading-card__line loading-card__line--title" />
          <div class="loading-card__line" />
          <div class="loading-card__line loading-card__line--short" />
        </div>
      </div>

      <div
        v-else-if="status === 'error'"
        class="request-state"
        role="alert"
      >
        <p class="eyebrow">
          CONNECTION INTERRUPTED
        </p>
        <h2>The fleet isn’t available right now.</h2>
        <p>{{ errorMessage }}</p>
        <button
          type="button"
          class="retry-button"
          @click="fetchRockets"
        >
          Try again <span aria-hidden="true">↗</span>
        </button>
      </div>

      <div
        v-else-if="filteredRockets.length"
        class="rocket-grid"
      >
        <RocketCard
          v-for="(rocket, index) in filteredRockets"
          :key="rocket.id"
          :rocket="rocket"
          :index="index"
        />
      </div>

      <div
        v-else-if="rockets.length && searchQuery.trim()"
        class="request-state"
        role="status"
      >
        <p class="eyebrow">
          NO MATCHES
        </p>
        <h2>Nothing in the collection matches “{{ searchQuery.trim() }}”.</h2>
        <p>Try a different name, description, or country code.</p>
      </div>

      <div
        v-else
        class="request-state"
        role="status"
      >
        <p class="eyebrow">
          NO VEHICLES FOUND
        </p>
        <h2>The collection is empty.</h2>
        <p>There are no SpaceX vehicles to show at the moment.</p>
      </div>
    </section>

    <footer class="site-footer">
      <span>LAUNCH INDEX</span>
      <span>DATA: LAUNCH LIBRARY 2</span>
      <span>THE FULL COLLECTION</span>
    </footer>

    <AddRocketDialog
      v-model="isAddDialogOpen"
      @save="addRocket"
    />
  </main>
</template>

<script lang="ts" setup>
  import { computed, onMounted, ref } from 'vue'
  import { useRocketStore } from '@/composables/useRocketStore'

  const { rockets, status, errorMessage, fetchRockets, addRocket } = useRocketStore()
  const searchQuery = ref('')
  const isAddDialogOpen = ref(false)

  const filteredRockets = computed(() => {
    const query = searchQuery.value.trim().toLocaleLowerCase()

    if (!query) return rockets.value

    return rockets.value.filter((rocket) => {
      const searchableFields = [
        rocket.full_name,
        rocket.name,
        rocket.description,
        rocket.manufacturer?.name,
        rocket.manufacturer?.country_code,
      ]

      return searchableFields.some(field => field?.toLocaleLowerCase().includes(query))
    })
  })

  onMounted(() => {
    if (status.value === 'idle') {
      void fetchRockets()
    }
  })
</script>

<style scoped lang="scss">
  .catalogue {
    display: flex;
    height: 100vh;
    height: 100dvh;
    flex-direction: column;
    overflow: hidden;
    padding: 0 clamp(1.25rem, 5.5vw, 6rem);
    background: #f7f6f1;
    color: #252722;
  }

  .site-header,
  .site-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #d8d6cf;
  }

  .site-header {
    min-height: 4rem;
    flex: 0 0 auto;
  }

  .wordmark {
    display: inline-flex;
    align-items: center;
    gap: 0.65rem;
    color: inherit;
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.11em;
    line-height: 1.05;
    text-decoration: none;
  }

  .wordmark__mark {
    display: grid;
    width: 2rem;
    height: 2rem;
    place-items: center;
    border: 1px solid #252722;
    border-radius: 50%;
    font-family: Georgia, serif;
    font-size: 1.1rem;
    font-weight: 400;
    letter-spacing: -0.08em;
  }

  .site-header__note,
  .site-header__edition,
  .eyebrow,
  .intro__rule,
  .site-footer {
    font-size: 0.58rem;
    letter-spacing: 0.12em;
  }

  .site-header__note {
    color: #77766f;
  }

  .intro {
    flex: 0 0 auto;
    padding: clamp(0.75rem, 2.5vh, 1.75rem) 0 0.25rem;
  }

  .eyebrow {
    margin: 0;
    color: #77766f;
    font-weight: 500;
  }

  .eyebrow span {
    padding: 0 0.35rem;
    color: #bb5538;
  }

  .intro__content {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 3rem;
    margin: 0.35rem 0 clamp(0.5rem, 1.5vh, 1rem);

    h1 {
      margin: 0;
      font-size: clamp(2.8rem, 5.5vw, 5rem);
      font-weight: 400;
      letter-spacing: -0.09em;
      line-height: 0.82;
    }

    h1 em {
      color: #bb5538;
      font-family: Georgia, 'Times New Roman', serif;
      font-weight: 400;
      letter-spacing: -0.09em;
    }
  }

  .intro__aside {
    width: min(19rem, 30%);
    padding-bottom: 0.1rem;

    p {
      margin: 0 0 0.5rem;
      color: #676861;
      font-size: 0.82rem;
      line-height: 1.45;
    }
  }

  .intro__count {
    color: #252722;
    font-size: 0.65rem;
    letter-spacing: 0.12em;
  }

  .intro__rule {
    display: flex;
    justify-content: space-between;
    padding: 0.35rem 0;
    border-top: 1px solid #d8d6cf;
    color: #77766f;
  }

  .fleet {
    display: flex;
    min-height: 0;
    flex: 1 1 auto;
    flex-direction: column;
    padding: 0.35rem 0 0;
  }

  .fleet-toolbar {
    display: flex;
    flex: 0 0 auto;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 0.5rem;
    padding-bottom: 0.4rem;
    border-bottom: 1px solid #d8d6cf;
  }

  .fleet-toolbar__summary {
    display: grid;
    gap: 0.25rem;

    p,
    span {
      margin: 0;
      font-size: 0.58rem;
      letter-spacing: 0.12em;
    }

    p {
      color: #252722;
    }

    span {
      color: #77766f;
    }
  }

  .fleet-toolbar__actions {
    display: flex;
    align-items: center;
    gap: 0.85rem;
  }

  .fleet-search {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    border-bottom: 1px solid #a9a79f;

    span {
      color: #bb5538;
      font-size: 0.6rem;
      letter-spacing: 0.1em;
      white-space: nowrap;
    }

    input {
      width: clamp(9rem, 16vw, 14rem);
      padding: 0.4rem 0;
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 0.75rem;
      outline: none;

      &::placeholder {
        color: #77766f;
      }

      &:focus-visible {
        box-shadow: 0 1px #252722;
      }
    }
  }

  .add-button {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.1rem;
    min-height: 2.25rem;
    padding: 0.5rem 0.7rem;
    border: 1px solid #252722;
    background: #252722;
    color: #f7f6f1;
    cursor: pointer;
    font: inherit;
    font-size: 0.72rem;
    transition: background-color 160ms ease, border-color 160ms ease;

    span {
      font-size: 1.1rem;
      line-height: 1;
    }

    &:hover {
      border-color: #bb5538;
      background: #bb5538;
    }

    &:focus-visible {
      outline: 2px solid #bb5538;
      outline-offset: 3px;
    }
  }

  .rocket-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-auto-rows: 5rem;
    flex: 1 1 auto;
    align-content: start;
    gap: 0.35rem 1rem;
    min-height: 0;
    overflow: hidden;
  }

  .loading-card {
    display: grid;
    grid-template-columns: minmax(4.5rem, 0.8fr) minmax(0, 1.5fr);
    grid-template-rows: repeat(3, 0.75rem);
    gap: 0.45rem 0.7rem;
    min-height: 5rem;
    padding: 0.35rem 0;
    border-bottom: 1px solid #d8d6cf;
  }

  .loading-card__image,
  .loading-card__line {
    background: linear-gradient(100deg, #e9e7e0 30%, #f0eee8 45%, #e9e7e0 60%);
    background-size: 200% 100%;
    animation: shimmer 1.5s ease-in-out infinite;
  }

  .loading-card__image {
    grid-row: 1 / span 3;
    height: 100%;
  }

  .loading-card__line {
    width: 80%;
    height: 0.75rem;
    align-self: center;
  }

  .loading-card__line--title {
    width: 42%;
    height: 0.95rem;
  }

  .loading-card__line--short {
    width: 60%;
  }

  .request-state {
    max-width: 39rem;
    padding: 1rem 0;
    overflow: hidden;

    h2 {
      margin: 0.6rem 0 0.4rem;
      font-size: clamp(1.8rem, 3vw, 2.8rem);
      font-weight: 400;
      letter-spacing: -0.065em;
      line-height: 1;
    }

    > p:not(.eyebrow) {
      color: #676861;
      line-height: 1.65;
    }
  }

  .retry-button {
    display: inline-flex;
    align-items: center;
    gap: 1.5rem;
    margin-top: 0.5rem;
    padding: 0.8rem 1rem;
    border: 1px solid #252722;
    background: transparent;
    color: inherit;
    cursor: pointer;
    font: inherit;
    transition: background-color 180ms ease, color 180ms ease;

    &:hover {
      background: #252722;
      color: #f7f6f1;
    }

    &:focus-visible {
      outline: 2px solid #bb5538;
      outline-offset: 3px;
    }
  }

  .site-footer {
    min-height: 2.5rem;
    flex: 0 0 auto;
    border-top: 1px solid #d8d6cf;
    border-bottom: 0;
    color: #77766f;
  }

  @keyframes shimmer {
    to {
      background-position-x: -200%;
    }
  }

  @media (max-width: 700px) {
    .catalogue {
      height: auto;
      min-height: 100vh;
      overflow: visible;
    }

    .site-header {
      min-height: 3.5rem;
    }

    .site-header__note {
      display: none;
    }

    .intro {
      padding-top: 0.55rem;
    }

    .intro__content {
      display: block;
      margin: 0.25rem 0 0.55rem;

      h1 {
        font-size: clamp(2.4rem, 10vw, 3.8rem);
      }
    }

    .intro__aside {
      display: flex;
      width: 100%;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      margin-top: 0.55rem;

      p {
        max-width: 28rem;
        margin: 0;
        font-size: 0.72rem;
        line-height: 1.35;
      }
    }

    .intro__count {
      flex: 0 0 auto;
      font-size: 0.53rem;
      white-space: nowrap;
    }

    .intro__rule {
      padding: 0.25rem 0;

      span:last-child {
        display: none;
      }
    }

    .rocket-grid {
      grid-template-columns: 1fr;
      grid-auto-rows: 5rem;
      flex: 0 0 auto;
      gap: 0.25rem;
      overflow: visible;
    }

    .fleet {
      flex: 0 0 auto;
      overflow: visible;
    }

    .fleet-toolbar {
      align-items: center;
      gap: 0.45rem;
      margin-bottom: 0.35rem;
      padding-bottom: 0.3rem;
    }

    .fleet-toolbar__summary {
      p {
        display: none;
      }

      span {
        font-size: 0.52rem;
        white-space: nowrap;
      }
    }

    .fleet-toolbar__actions {
      min-width: 0;
      gap: 0.45rem;
    }

    .fleet-search {
      flex: 1;
      min-width: 0;
      gap: 0.35rem;

      span {
        font-size: 0.5rem;
      }

      input {
        width: 0;
        flex: 1;
        min-width: 0;
        font-size: 0.67rem;
      }
    }

    .add-button {
      min-height: 2rem;
      gap: 0.35rem;
      padding: 0.4rem 0.5rem;
      font-size: 0.64rem;

      span {
        font-size: 0.9rem;
      }
    }

    .site-footer {
      min-height: 2rem;
      font-size: 0.48rem;

      span:last-child {
        display: none;
      }
    }
  }

  @media (min-width: 701px) and (max-width: 1050px) {
    .rocket-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media (max-width: 1050px), (max-height: 650px) {
    .catalogue {
      height: auto;
      min-height: 100vh;
      overflow: visible;
    }

    .fleet {
      flex: 0 0 auto;
      overflow: visible;
    }

    .rocket-grid {
      flex: 0 0 auto;
      overflow: visible;
    }
  }

  @media (max-height: 650px) {
    .intro {
      padding-top: 0.5rem;
    }

    .intro__content {
      margin-bottom: 0.5rem;

      h1 {
        font-size: clamp(2.6rem, 5vw, 4rem);
      }
    }

    .intro__aside p {
      font-size: 0.72rem;
    }

    .rocket-grid {
      grid-auto-rows: 5rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .loading-card__image,
    .loading-card__line {
      animation: none;
    }
  }
</style>
