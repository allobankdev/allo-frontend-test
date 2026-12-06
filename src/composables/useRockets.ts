import { computed, ref } from 'vue';

import { rocketService } from '@/services/rocketService';

import type {
  Rocket,
  RocketFormData,
} from '@/types/rocket';

const rockets = ref<Rocket[]>([]);

const loading = ref(false);

const error = ref<string | null>(null);

const searchQuery = ref('');

let hasFetched = false;

let fetchPromise: Promise<void> | null = null;

const filteredRockets = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();

  if (!query) {
    return rockets.value;
  }

  return rockets.value.filter((rocket) => {
    return (
      rocket.name.toLowerCase().includes(query) ||
      rocket.full_name.toLowerCase().includes(query)
    );
  });
});

async function fetchRockets(): Promise<void> {
  if (hasFetched) {
    return;
  }

  if (fetchPromise) {
    return fetchPromise;
  }

  loading.value = true;
  error.value = null;

  fetchPromise = (async () => {
    try {
      const apiRockets = await rocketService.getRockets();

      const localRockets = rockets.value.filter(
        (rocket) => rocket.isLocal === true,
      );

      rockets.value = [...apiRockets, ...localRockets];

      hasFetched = true;
    } catch (err) {
      console.error('Failed to fetch rockets:', err);

      error.value =
        'Unable to load rockets. Please check your connection and try again.';
    } finally {
      loading.value = false;
      fetchPromise = null;
    }
  })();

  return fetchPromise;
}

async function retryFetch(): Promise<void> {
  if (hasFetched || loading.value) {
    return;
  }

  await fetchRockets();
}

function addRocket(formData: RocketFormData): Rocket {
  const rocket: Rocket = {
    id: `local-${crypto.randomUUID()}`,

    name: formData.name.trim(),

    full_name: formData.name.trim(),

    description: formData.description.trim() || null,

    image_url: formData.image_url.trim() || null,

    launch_cost: formData.launch_cost,

    maiden_flight: formData.maiden_flight || null,

    manufacturer: {
      name: 'SpaceX',
      country_code: formData.country_code.trim() || null,
    },

    isLocal: true,
  };

  rockets.value.unshift(rocket);

  return rocket;
}

async function getRocketById(
  id: string,
): Promise<Rocket | undefined> {
  const existingRocket = rockets.value.find(
    (rocket) => String(rocket.id) === id,
  );

  if (existingRocket) {
    return existingRocket;
  }

  if (!/^\d+$/.test(id)) {
    return undefined;
  }

  await fetchRockets();

  return rockets.value.find(
    (rocket) => String(rocket.id) === id,
  );
}

export function useRockets() {
  return {
    rockets,
    loading,
    error,
    searchQuery,
    filteredRockets,

    fetchRockets,
    retryFetch,
    addRocket,
    getRocketById,
  };
}