import { ref } from "vue";
import type { NewRocket, Rocket, RocketListResponse } from "@/types/rocket";

type LoadStatus = "idle" | "loading" | "success" | "error";

const endpoint =
  "https://lldev.thespacedevs.com/2.2.0/config/launcher/?manufacturer__name=SpaceX&mode=detailed&limit=20";
const resourceUrl = "https://lldev.thespacedevs.com/2.2.0/config/launcher";

const rockets = ref<Rocket[]>([]);
const localRockets = ref<Rocket[]>([]);
const status = ref<LoadStatus>("idle");
const errorMessage = ref("");
let nextLocalId = -1;

function isRocket(value: unknown): value is Rocket {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "number"
  );
}

function isRocketListResponse(value: unknown): value is RocketListResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "results" in value &&
    Array.isArray(value.results) &&
    value.results.every(isRocket)
  );
}

export function useRocketStore() {
  async function fetchRocketById(id: number): Promise<Rocket> {
    const existingRocket = rockets.value.find((rocket) => rocket.id === id);
    if (existingRocket) return existingRocket;

    if (id < 0) {
      throw new Error(
        "This session-only rocket is no longer available. Add it again from the collection.",
      );
    }

    const response = await fetch(`${resourceUrl}/${id}/`);

    if (response.status === 404) {
      throw new Error("No rocket was found for this address.");
    }

    if (!response.ok) {
      throw new Error(
        `The rocket service responded with status ${response.status}.`,
      );
    }

    const payload: unknown = await response.json();

    if (!isRocket(payload) || payload.id !== id) {
      throw new Error(
        "The rocket service returned data in an unexpected format.",
      );
    }

    return payload;
  }

  async function fetchRockets() {
    status.value = "loading";
    errorMessage.value = "";

    try {
      const response = await fetch(endpoint);

      if (!response.ok) {
        throw new Error(
          `The rocket service responded with status ${response.status}.`,
        );
      }

      const payload: unknown = await response.json();

      if (!isRocketListResponse(payload)) {
        throw new Error(
          "The rocket service returned data in an unexpected format.",
        );
      }

      rockets.value = [...localRockets.value, ...payload.results];
      status.value = "success";
    } catch (error) {
      status.value = "error";
      errorMessage.value =
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while loading rockets.";
    }
  }

  function addRocket(rocket: NewRocket) {
    const newRocket: Rocket = {
      ...rocket,
      id: nextLocalId,
    };

    nextLocalId -= 1;
    localRockets.value.unshift(newRocket);
    rockets.value.unshift(newRocket);
  }

  return {
    rockets,
    status,
    errorMessage,
    fetchRockets,
    fetchRocketById,
    addRocket,
  };
}
