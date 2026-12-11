<script setup lang="ts">
import { ref, onMounted, computed, reactive } from "vue"
import { type Rocket } from "../types/Rocket"
import { type RocketForm } from "../types/RocketForm"
import RocketListCard from "@/components/RocketListCard.vue"
import SearchCard from "@/components/SearchCard.vue"
import MinMaxRange from "@/components/MinMaxRange.vue"
import AndOr from "@/components/AndOr.vue"
import { useRockets } from '@/composables/useRockets'
import AddRocketForm from "@/components/AddRocketForm.vue"
import FilterCard from "@/components/FilterCard.vue"

const newUserId = ref(9001)

const isSubmitting = ref(false);
const errorMessage = ref('');

const { rockets: rocketResponse, loadRockets, addRocket } = useRockets()
const isLoading = ref(true)
const error = ref<string | null>(null)

const searchQuery = ref("")
const minCost = ref<number | null>(null)
const maxCost = ref<number | null>(null)
const isAnd = ref(true)

const showModal = ref(false)

const form = reactive<RocketForm>({
    id: '',
    full_name: '',
    description: '',
    country_code: '',
    maiden_flight: '',
    launch_cost: '',
    image_url: ''
});

const filteredResults = computed(() => {
    const query = searchQuery.value.toLowerCase().trim()

    return rocketResponse.value.filter((rocket) => {
        const searchTrue =
        !query ||
        rocket.full_name.toLowerCase().includes(query) ||
        rocket.description.toLowerCase().includes(query)

        const cost = Number(rocket.launch_cost)
        const isValidCost = rocket.launch_cost != undefined && rocket.launch_cost != null

        const minRange = minCost.value === null || (isValidCost && cost >= minCost.value)
        const maxRange = maxCost.value === null || (isValidCost && cost <= maxCost.value)

        // console.log(isAnd.value)
        
        if (isAnd.value) {
            return searchTrue && minRange && maxRange
        }

        return searchTrue || (minRange && maxRange)
    })
})

const handleSubmit = () => {
    errorMessage.value = '';

    if (!form.full_name.trim() || !form.description.trim()) {
        errorMessage.value = 'Name and description are required.';
        return;
    }

    isSubmitting.value = true;
    try {
        const newRocket: Rocket = {
            "id": newUserId.value,
            "full_name": form.full_name,
            "description": form.description,
            "launch_cost": form.launch_cost && form.launch_cost != '' ? form.launch_cost : '',
            "name": form.full_name,
            "image_url": form.image_url && form.image_url != '' ?  getDriveImageUrl(form.image_url) : '',
            "manufacturer": {
                "country_code": form.country_code && form.country_code != '' ? form.country_code : ''
            },
            "maiden_flight": form.maiden_flight && form.maiden_flight != '' ? form.maiden_flight : ''
        }

        newUserId.value++

        addRocket(newRocket)
    } catch (error) {
        errorMessage.value = 'Failed to submit the form.';
    } finally {
        isSubmitting.value = false;
        showModal.value = false;
        clearForm();
    }
}

function clearForm() {
    form.country_code = '';
    form.description = '';
    form.full_name = '';
    form.id = '';
    form.image_url = '';
    form.launch_cost = '';
    form.maiden_flight = ''
}

function getDriveImageUrl(url: string): string {
  const match = url.match(/\/d\/([a-zA-Z0-9_-]+)|[?&]id=([a-zA-Z0-9_-]+)/)
  const fileId = match?.[1] || match?.[2]

  if (!fileId) return url

  return `https://lh3.googleusercontent.com/d/${fileId}=w1000`
}

onMounted(async () => {
  await loadRockets()
  isLoading.value = false
})

</script>

<template>
    <div>
        <AddRocketForm
            v-model:form="form"
            v-model:show-modal="showModal"
            :is-submitting="isSubmitting"
            :error-message="errorMessage"
            @submit="handleSubmit"
        />

        <FilterCard
            v-model:search-query="searchQuery"
            v-model:max-cost="maxCost"
            v-model:min-cost="minCost"
            v-model:is-and="isAnd"
        />
        
        <div>
            <p v-if="isLoading">Loading rockets...</p>
            <p v-else-if="error">{{ error }}</p>
            <div v-else>
                <div v-for="rocket in filteredResults" :key="rocket.id">
                    <RocketListCard :rocket="rocket"/>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.full-input {
    display: flex;
}

li {
  margin-bottom: 24px;
}

.error {
  color: #dc2626;
  font-size: 0.875rem;
}
</style>