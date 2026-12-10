<template>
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
      SPACEX <span aria-hidden="true">/</span> {{ edition }}
    </span>
  </header>
</template>

<script setup lang="ts">
  import { RouterLink } from 'vue-router'

  defineProps<{
    edition: string
  }>()
</script>

<style scoped lang="scss">
  .site-header {
    display: flex;
    min-height: 3.75rem;
    flex: 0 0 auto;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    border-bottom: 1px solid var(--allo-border);
  }

  .wordmark {
    display: inline-flex;
    min-width: 0;
    align-items: center;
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
    flex: 0 0 auto;
    align-items: center;
    font-size: clamp(0.75rem, 1vw, 0.85rem);
    line-height: 1;
    white-space: nowrap;
  }

  .site-header__edition {
    display: inline-flex;
    flex: 0 0 auto;
    align-items: center;
    gap: 0.5rem;
    padding: 0.42rem 0.75rem;
    border: 1px solid var(--allo-border);
    border-radius: 999px;
    color: var(--allo-muted);
    font-size: 0.6rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    white-space: nowrap;

    span {
      color: var(--allo-yellow);
    }
  }

  @media (max-width: 700px) {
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
  }
</style>
