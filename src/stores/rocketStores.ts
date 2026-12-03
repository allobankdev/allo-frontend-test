import { computed, reactive } from "vue";
import { fetchRocketById, fetchSpaceXRockets } from "@/api/rocketApi";
import type { CreateRocketPayload, Rocket } from "@/types/rocket";

export type StatusFilter = "ALL" | "ACTIVE" | "RETIRED";

interface RocketState {
  rockets: Rocket[];
  isLoading: boolean;
  error: string | null;
  hasFetched: boolean;
  searchQuery: string;
  statusFilter: StatusFilter;
}

const state = reactive<RocketState>({
  rockets: [],
  isLoading: false,
  error: null,
  hasFetched: false,
  searchQuery: "",
  statusFilter: "ALL",
});

export function useRocketStore() {
  const filteredRockets = computed(() => {
    const query = state.searchQuery.toLowerCase().trim();

    return state.rockets.filter((rocket) => {
      const matchesQuery =
        !query ||
        rocket.full_name?.toLowerCase().includes(query) ||
        rocket.description?.toLowerCase().includes(query) ||
        rocket.manufacturer?.country_code?.toLowerCase().includes(query);

      const matchesStatus =
        state.statusFilter === "ALL" ||
        (state.statusFilter === "ACTIVE" && rocket.active) ||
        (state.statusFilter === "RETIRED" && !rocket.active);

      return matchesQuery && matchesStatus;
    });
  });

  async function loadRockets(force = false): Promise<void> {
    if (state.hasFetched && !force) return;

    state.isLoading = true;
    state.error = null;

    try {
      const apiRockets = await fetchSpaceXRockets();
      const localRockets = state.rockets.filter((r) => r.isLocal);
      state.rockets = [...localRockets, ...apiRockets];
      state.hasFetched = true;
    } catch (err) {
      state.error =
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while loading rockets.";
    } finally {
      state.isLoading = false;
    }
  }

  function addRocket(payload: CreateRocketPayload): void {
    const newRocket: Rocket = {
      id: Date.now(),
      name: payload.full_name,
      full_name: payload.full_name,
      description: payload.description || null,
      image_url: payload.image_url || null,
      launch_cost: payload.launch_cost,
      maiden_flight: payload.maiden_flight || null,
      active: payload.active,
      manufacturer: {
        name: "SpaceX",
        country_code: payload.country_code || "USA",
      },
      isLocal: true,
    };

    state.rockets.unshift(newRocket);
  }

  async function getRocketDetail(id: number): Promise<Rocket> {
    const existing = state.rockets.find((r) => r.id === id);
    if (existing) {
      return existing;
    }
    return fetchRocketById(id);
  }

  return {
    state,
    filteredRockets,
    loadRockets,
    addRocket,
    getRocketDetail,
  };
}
