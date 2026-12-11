<script setup lang="ts">
import { ref } from "vue"
import { type RocketForm } from "../types/RocketForm"
import BaseModal from "../modal/BaseModal.vue"

defineProps<{
  isSubmitting: boolean
  errorMessage?: string
}>()
const form = defineModel<RocketForm>("form", { required: true })

const emit = defineEmits<{
  (e: "submit", payload: RocketForm): void
}>()

const showModal = defineModel<boolean | undefined>("showModal", { required: true})
const isSubmitting = ref(false)
const errorMessage = ref("")

function handleClick() {
    showModal.value = false;
}

</script>

<template>
  <div class="add-modal">
    <div class="add-rocket-container">
        <button class="add-rocket" type="button" @click="showModal = true">
            <b>Add Rocket</b>
        </button>
    </div>

    <BaseModal v-model="showModal" title="Add Rocket">
        <form @submit.prevent="emit('submit')" class="form-container">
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
                        type="number"
                        min="0"
                        step="any"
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
                        type="date"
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

            <button class="submit-style" type="submit" :disabled="isSubmitting">
            {{ isSubmitting ? 'Submitting...' : 'Submit' }}
            </button>
            </div>

        </form>
    </BaseModal>
</div>
</template>

<style scoped>
.add-modal {
    margin-bottom: 20px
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

.submit-style {
    border: black;
    background-color: black;
    color: white;
    border-radius: 4px;
    padding: 4px 8px 4px 8px;
    margin-top: 16px;
    width: fit-content;
}

.add-rocket {
    border: white;
    background-color: white;
    color: black;
    padding: 4px 8px 4px 8px;
    border-radius: 4px
}

.add-rocket-container {
    display: flex;
    justify-content: end;
    align-items: center;
}
</style>