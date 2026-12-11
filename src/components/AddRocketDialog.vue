<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRocketStore } from '@/stores/rocketStore'

const rocketStore = useRocketStore()

const dialog = ref(false)
const snackbar = ref(false)
const formError = ref('')

const form = reactive({
  name: '',
  description: '',
  imageUrl: '',
  manufacturer: 'SpaceX',
  launchCost: '',
  country: '',
  firstFlight: '',
})

function resetForm() {
  Object.assign(form, {
    name: '',
    description: '',
    imageUrl: '',
    manufacturer: 'SpaceX',
    launchCost: '',
    country: '',
    firstFlight: '',
  })

  formError.value = ''
}

function openDialog() {
  resetForm()
  dialog.value = true
}

function closeDialog() {
  dialog.value = false
}

function submitRocket() {
  formError.value = ''

  const name = form.name.trim()
  const cost = form.launchCost.trim()
  const imageUrl = form.imageUrl.trim()

  // Validate rocket name
  if (!name) {
    formError.value = 'Rocket name is required.'
    return
  }

  // Validate launch cost
  if (
    cost &&
    (!Number.isFinite(Number(cost)) || Number(cost) < 0)
  ) {
    formError.value =
      'Launch cost must be a valid non-negative number.'
    return
  }

  // Validate image URL
  if (imageUrl) {
    try {
      const url = new URL(imageUrl)

      if (!['http:', 'https:'].includes(url.protocol)) {
        throw new Error('Invalid protocol')
      }

    } catch {
      formError.value = 'Please enter a valid image URL.'
      return
    }
  }

  // Save new rocket to Pinia
  rocketStore.addRocket({
    name,
    full_name: name,
    description: form.description.trim() || null,
    image_url: imageUrl || null,
    launch_cost: cost || null,
    maiden_flight: form.firstFlight || null,

    manufacturer: {
      name: form.manufacturer.trim() || null,
      country_code:
        form.country.trim().toUpperCase() || null,
    },
  })

  // Clear search so the new rocket is visible
  rocketStore.setSearchQuery('')

  dialog.value = false
  snackbar.value = true

  resetForm()
}
</script>

<template>
  <!-- Add Rocket Button -->
  <v-btn
    color="primary"
    size="large"
    rounded="lg"
    prepend-icon="mdi-plus"
    @click="openDialog"
  >
    Add Rocket
  </v-btn>

  <!-- Dialog -->
  <v-dialog
    v-model="dialog"
    max-width="650"
    scrollable
  >
    <v-card rounded="xl">
      <v-card-title
        class="d-flex align-center pa-6"
      >
        <v-icon
          color="primary"
          class="mr-3"
        >
          mdi-rocket-launch-outline
        </v-icon>

        Add New Rocket

        <v-spacer />

        <v-btn
          icon="mdi-close"
          variant="text"
          aria-label="Close dialog"
          @click="closeDialog"
        />
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-6">
        <p class="text-medium-emphasis mb-6">
          Add a new launch vehicle to your
          rocket catalog.
        </p>

        <v-alert
          v-if="formError"
          type="error"
          variant="tonal"
          class="mb-4"
        >
          {{ formError }}
        </v-alert>

        <v-form @submit.prevent="submitRocket">
          <!-- Rocket Name -->
          <v-text-field
            v-model="form.name"
            label="Rocket name *"
            variant="outlined"
            prepend-inner-icon="mdi-rocket"
            maxlength="100"
          />

          <!-- Description -->
          <v-textarea
            v-model="form.description"
            label="Description"
            variant="outlined"
            rows="3"
            maxlength="1000"
          />

          <!-- Image URL -->
          <v-text-field
            v-model="form.imageUrl"
            label="Image URL"
            variant="outlined"
            placeholder="https://example.com/rocket.jpg"
            prepend-inner-icon="mdi-image-outline"
          />

          <!-- Manufacturer -->
          <v-text-field
            v-model="form.manufacturer"
            label="Manufacturer"
            variant="outlined"
            prepend-inner-icon="mdi-domain"
          />

          <v-row>
            <!-- Launch Cost -->
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.launchCost"
                label="Cost per launch"
                variant="outlined"
                type="number"
                min="0"
                step="any"
              />
            </v-col>

            <!-- Country -->
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.country"
                label="Country"
                variant="outlined"
                placeholder="USA"
              />
            </v-col>
          </v-row>

          <!-- First Flight -->
          <v-text-field
            v-model="form.firstFlight"
            label="First flight"
            variant="outlined"
            type="date"
          />

          <v-alert
            type="info"
            variant="tonal"
            class="mb-6"
          >
            New rockets are stored locally
            for the current session.
          </v-alert>

          <!-- Form Actions -->
          <div
            class="d-flex justify-end ga-3"
          >
            <v-btn
              variant="text"
              @click="closeDialog"
            >
              Cancel
            </v-btn>

            <v-btn
              type="submit"
              color="primary"
              prepend-icon="mdi-plus"
            >
              Add Rocket
            </v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>
  </v-dialog>

  <!-- Success Notification -->
  <v-snackbar
    v-model="snackbar"
    color="success"
    timeout="3000"
    location="bottom right"
  >
    Rocket added successfully.

    <template #actions>
      <v-btn
        variant="text"
        @click="snackbar = false"
      >
        Close
      </v-btn>
    </template>
  </v-snackbar>
</template>