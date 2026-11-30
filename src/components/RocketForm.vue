<template>
  <v-card
    class="form-card"
    rounded="xl"
    variant="flat"
  >
    <v-card-title class="form-title">
      Add a vehicle to the fleet
    </v-card-title>
    <v-card-text>
      <v-alert
        v-if="formError"
        class="form-error"
        type="error"
        variant="tonal"
      >
        {{ formError }}
      </v-alert>
      <form
        class="form-grid"
        @submit.prevent="submit"
      >
        <v-text-field
          v-model.trim="form.name"
          label="Rocket name *"
          required
          variant="outlined"
        />
        <v-text-field
          v-model.trim="form.imageUrl"
          label="Image URL (optional)"
          variant="outlined"
        />
        <v-textarea
          v-model.trim="form.description"
          class="form-description"
          label="Description *"
          required
          rows="3"
          variant="outlined"
        />
        <v-text-field
          v-model.trim="form.launchCost"
          label="Cost per launch (USD)"
          min="0"
          type="number"
          variant="outlined"
        />
        <v-text-field
          v-model.trim="form.country"
          label="Country code"
          variant="outlined"
        />
        <v-text-field
          v-model="form.firstFlight"
          label="First flight"
          type="date"
          variant="outlined"
        />
        <div class="form-actions">
          <v-btn
            rounded="lg"
            variant="text"
            @click="$emit('cancel')"
          >
            Cancel
          </v-btn>
          <v-btn
            color="primary"
            rounded="lg"
            type="submit"
          >
            Add rocket
          </v-btn>
        </div>
      </form>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { NewRocket } from '@/stores/rockets'

const emit = defineEmits<{
  cancel: []
  save: [rocket: NewRocket]
}>()

const form = reactive({
  name: '',
  imageUrl: '',
  description: '',
  launchCost: '',
  country: '',
  firstFlight: '',
})
const formError = ref('')

function submit () {
  formError.value = ''
  if (!form.name || !form.description) {
    formError.value = 'Rocket name and description are required.'
    return
  }

  const launchCost = form.launchCost ? Number(form.launchCost) : null
  if (launchCost !== null && (!Number.isFinite(launchCost) || launchCost < 0)) {
    formError.value = 'Cost per launch must be a valid non-negative number.'
    return
  }

  emit('save', {
    name: form.name,
    imageUrl: form.imageUrl || null,
    description: form.description,
    launchCost,
    country: form.country || null,
    firstFlight: form.firstFlight || null,
  })
}
</script>

<style scoped lang="scss">
.form-card { border: 1px solid #e5e9ef; background: white; }
.form-error { margin-bottom: 16px; }
.form-title { padding: 24px 24px 0; font-size: 18px; }
.form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 18px; }
.form-description, .form-actions { grid-column: 1 / -1; }
.form-actions { display: flex; justify-content: flex-end; gap: 8px; }

@media (max-width: 600px) {
  .form-grid { grid-template-columns: 1fr; }
  .form-description, .form-actions { grid-column: auto; }
}
</style>
