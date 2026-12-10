import type { Rocket, RocketDetail } from "@/types/rocket";
import { computed, ref } from "vue";

const API_URL = "https://lldev.thespacedevs.com/2.2.0/config/launcher"

const apiRockets = ref<Rocket[]>([]);
const localRockets = ref<Rocket[]>([]);
export const rocketDetail = ref<RocketDetail | null>(null);

export const rockets = computed(() => [
    ...apiRockets.value,
    ...localRockets.value
]);

export const loading = ref(false);
export const error = ref<string | null>(null);
export const initialized = ref(false);

export function addRocket(rocket: Rocket) {
    localRockets.value.push(rocket)
}

export async function fetchRockets() {
    if (loading.value) return;
    loading.value = true;
    error.value = null;

    try {
        const response = await fetch(API_URL + "/?manufacturer__name=SpaceX&mode=detailed&limit=20");

        if (!response.ok) {
            throw new Error(`Request Failed: ${response.status}`);
        };

        const data = await response.json();
        apiRockets.value = data.results;
        initialized.value = true;
    } catch (err) {
        error.value = err instanceof Error ? err.message : "Something's Wrong"
    } finally {
        loading.value = false;
    }
};

export async function fetchRocketDetail(id: number) {
    if (loading.value) return;
    loading.value = true;
    error.value = null;
    try {
        const response = await fetch(API_URL + `/${id}`);

        if (!response.ok) {
            throw new Error(`Request Failed: ${response.status}`);
        };

        const data = await response.json();
        rocketDetail.value = data;
        initialized.value = true;
    } catch (err) {
        error.value = err instanceof Error ? err.message : "Something's Wrong"
    } finally {
        loading.value = false;
    }
};