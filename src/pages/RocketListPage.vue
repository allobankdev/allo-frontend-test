<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import NeoButton from '../components/base/NeoButton.vue';
import AddRocketForm from '../components/features/AddRocketForm.vue';
import RocketCard from '../components/features/RocketCard.vue';
import RocketCardSkeleton from '../components/features/RocketCardSkeleton.vue';
import { useRocketStore } from '../stores/useRocketStore';
import { useThemeStore } from '../stores/useThemeStore';

const rocketStore = useRocketStore();
const themeStore = useThemeStore();
const showAddForm = ref(false);

onMounted(() => {
  rocketStore.fetchRockets();
});
</script>

<template>
  <main class="rocket-list-page">
    <header class="rocket-list-page__header">
      <h1 class="rocket-list-page__title">SpaceX Rockets</h1>
      <div class="rocket-list-page__actions">
        <NeoButton @click="themeStore.toggleTheme()">
          {{ themeStore.theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode' }}
        </NeoButton>
        <NeoButton @click="showAddForm = !showAddForm">
          {{ showAddForm ? 'Tutup Form' : '+ Tambah Roket' }}
        </NeoButton>
      </div>
    </header>

    <AddRocketForm v-if="showAddForm" @close="showAddForm = false" />

    <section v-if="rocketStore.isLoading" class="rocket-list-page__grid">
      <RocketCardSkeleton v-for="n in 6" :key="n" />
    </section>

    <section v-else-if="rocketStore.error" class="rocket-list-page__state">
      <p class="rocket-list-page__error">{{ rocketStore.error }}</p>
      <NeoButton @click="rocketStore.fetchRockets()">Retry</NeoButton>
    </section>

    <section v-else class="rocket-list-page__content">
      <div class="rocket-list-page__filter">
        <input
          v-model="rocketStore.searchQuery"
          type="text"
          placeholder="Cari nama roket..."
          class="rocket-list-page__input"
        />
      </div>

      <div v-if="rocketStore.filteredRockets.length === 0" class="rocket-list-page__empty">
        <p>Tidak ada roket yang sesuai dengan pencarian.</p>
      </div>

      <div v-else class="rocket-list-page__grid">
        <RouterLink
          v-for="rocket in rocketStore.filteredRockets"
          :key="rocket.id"
          :to="`/rockets/${rocket.id}`"
          class="rocket-list-page__link"
        >
          <RocketCard :rocket="rocket" />
        </RouterLink>
      </div>
    </section>
  </main>
</template>

<style scoped>
.rocket-list-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}

.rocket-list-page__header {
  margin-bottom: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.rocket-list-page__actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.rocket-list-page__title {
  margin: 0;
  font-size: 2.25rem;
  font-weight: 900;
  text-transform: uppercase;
}

.rocket-list-page__state {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;
  padding: 2rem;
  background-color: var(--neo-surface);
  border: var(--neo-border);
  box-shadow: var(--neo-shadow);
}

.rocket-list-page__loading,
.rocket-list-page__error {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 700;
}

.rocket-list-page__filter {
  margin-bottom: 1.5rem;
}

.rocket-list-page__input {
  width: 100%;
  max-width: 420px;
  padding: 0.75rem 1rem;
  font-family: var(--neo-font-sans);
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-color);
  background-color: var(--card-bg);
  border: var(--neo-border);
  box-shadow: var(--neo-shadow-sm);
  outline: none;
}

.rocket-list-page__input::placeholder {
  color: var(--placeholder-color);
  opacity: 1;
}

.rocket-list-page__input:focus {
  background-color: var(--card-bg);
}

.rocket-list-page__input:focus-visible {
  outline: 3px solid var(--border-color);
  outline-offset: 2px;
}

.rocket-list-page__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.rocket-list-page__link {
  text-decoration: none;
  color: inherit;
  display: block;
}

.rocket-list-page__empty {
  padding: 2rem;
  background-color: var(--neo-surface);
  border: var(--neo-border);
  box-shadow: var(--neo-shadow-sm);
  font-weight: 700;
}
</style>
