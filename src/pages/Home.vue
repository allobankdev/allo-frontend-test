<script setup lang="ts">
import { ref, onMounted, computed, reactive } from "vue"
import { type Rocket } from "../types/Rocket"
import { type RocketForm } from "../types/RocketForm"
import RocketListCard from "@/components/RocketListCard.vue"
import SearchCard from "@/components/SearchCard.vue"
import MinMaxRange from "@/components/MinMaxRange.vue"
import AndOr from "@/components/AndOr.vue"
import BaseModal from "@/modal/BaseModal.vue"
import { useRockets } from '@/composables/useRockets'

const newUserId = ref(9001)

const isSubmitting = ref(false);
const errorMessage = ref('');

const { rockets: rocketResponse, loadRockets, addRocket } = useRockets()
const isLoading = ref(true)
const error = ref<string | null>(null)

const searchQuery = ref("")
const minCost = ref<number | null>(null)
const maxCost = ref<number | null>(null)
const isAnd = ref(false)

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

        console.log(isAnd.value)
        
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

function resetFilters() {
  searchQuery.value = ""
  minCost.value = null
  maxCost.value = null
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
        <div class="filters">
            <div>
                <SearchCard
                    v-model="searchQuery"
                    placeholder="Search rocket name or description..."
                />
            </div>

            <div>
                <MinMaxRange
                    v-model:max="maxCost"
                    v-model:min="minCost"
                />
            </div>

            <div>
                <AndOr
                    v-model="isAnd"
                />
            </div>

            <button @click="resetFilters">
                Reset
            </button>
        </div>
        <div class="add-modal">
            <button type="button" @click="showModal = true">
                Add Rocket
            </button>

            <BaseModal v-model="showModal" title="Add Rocket">
                <form @submit.prevent="handleSubmit" class="form-container">
                    <div class="form-group">
                    <div>
                        <label for="name">Name</label>
                        <div>
                            <input
                                id="name"
                                class="modal-writings"
                                v-model.trim="form.full_name"
                                type="text"
                                placeholder="Enter the rocket's name"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label for="description">Description</label>
                        <div>
                            <textarea
                                id="description"
                                class="modal-writings"
                                v-model.trim="form.description"
                                placeholder="Enter the rocket's description"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label for="launch_cost">Launch Cost</label>
                        <div>
                            <input
                                id="launch_cost"
                                class="modal-writings"
                                v-model.trim="form.launch_cost"
                                type="text"
                                placeholder="Enter the rocket's launch cost"
                            />
                        </div>
                    </div>

                    <div>
                        <label for="country_code">Country</label>
                        <div>
                            <input
                                id="country_code"
                                class="modal-writings"
                                v-model.trim="form.country_code"
                                type="text"
                                placeholder="Enter the rocket's country of origin"
                            />
                        </div>
                    </div>

                    <div>
                        <label for="maiden_flight">Maiden Flight</label>
                        <div>
                            <input
                                id="maiden_flight"
                                class="modal-writings"
                                v-model.trim="form.maiden_flight"
                                type="text"
                                placeholder="Enter the date of the rocket's first flight"
                            />
                        </div>
                    </div>

                    <div>
                        <label for="image_url">Image URL</label>
                        <div>
                            <input
                                id="image_url"
                                class="modal-writings"
                                v-model.trim="form.image_url"
                                type="text"
                                placeholder="Enter the image url"
                            />
                        </div>
                    </div>

                    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>

                    <button type="submit" :disabled="isSubmitting">
                    {{ isSubmitting ? 'Submitting...' : 'Submit' }}
                    </button>
                    </div>

                </form>
            </BaseModal>
        </div>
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
.add-modal {
    margin-bottom: 30px
}

.modal-writings {
    color: black;
    padding: 5px;
    display: flex;
    overflow: hidden;
    width: 100%;
    border: solid rgb(212, 212, 212) 1px;
    border-radius: 5px;
}

.filters {
    margin-bottom: 30px
}

li {
  margin-bottom: 24px;
}

.form-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 400px;
}
.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.form-group.checkbox {
  flex-direction: row;
  align-items: center;
}
.error {
  color: #dc2626;
  font-size: 0.875rem;
}
</style>