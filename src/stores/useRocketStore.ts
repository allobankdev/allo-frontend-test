import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { fetchRockets as fetchRocketsApi } from '../api/rockets';
import type { Rocket } from '../types/rocket';

export const useRocketStore = defineStore('rocket', () => {
  const rockets = ref<Rocket[]>([]);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const searchQuery = ref('');

  const filteredRockets = computed(() => {
    const query = searchQuery.value.trim().toLowerCase();
    if (!query) {
      return rockets.value;
    }

    return rockets.value.filter((rocket) =>
      rocket.full_name.toLowerCase().includes(query)
    );
  });

  async function fetchRockets(): Promise<void> {
    isLoading.value = true;
    error.value = null;

    try {
      rockets.value = await fetchRocketsApi();
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : 'Failed to fetch rockets';
    } finally {
      isLoading.value = false;
    }
  }

  function addRocket(newRocket: Rocket): void {
    rockets.value.unshift(newRocket);
  }

  return {
    rockets,
    isLoading,
    error,
    searchQuery,
    filteredRockets,
    fetchRockets,
    addRocket,
  };
});
