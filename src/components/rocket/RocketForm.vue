<template>
  <v-form
    ref="formRef"
    @submit.prevent="submitForm"
  >
    <v-text-field
      v-model="form.name"
      label="Rocket name"
      placeholder="Enter rocket name"
      :rules="[requiredRule]"
      variant="outlined"
      required
    />

    <v-textarea
      v-model="form.description"
      label="Description"
      placeholder="Enter rocket description"
      rows="3"
      variant="outlined"
    />

    <v-text-field
      v-model="form.image_url"
      label="Image URL"
      placeholder="https://example.com/rocket.jpg"
      :rules="[urlRule]"
      variant="outlined"
    />

    <v-text-field
      v-model.number="form.launch_cost"
      label="Launch cost (USD)"
      type="number"
      min="0"
      variant="outlined"
    />

    <v-text-field
      v-model="form.country_code"
      label="Country code"
      placeholder="US"
      maxlength="2"
      variant="outlined"
    />

    <v-text-field
      v-model="form.maiden_flight"
      label="First flight"
      type="date"
      variant="outlined"
    />

    <div class="d-flex justify-end ga-2 mt-4">
      <v-btn
        variant="text"
        @click="$emit('cancel')"
      >
        Cancel
      </v-btn>

      <v-btn
        type="submit"
        color="primary"
      >
        Add rocket
      </v-btn>
    </div>
  </v-form>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';

import { useRockets } from '@/composables/useRockets';

import type { RocketFormData } from '@/types/rocket';

const emit = defineEmits<{
  cancel: [];
  added: [];
}>();

const { addRocket } = useRockets();

const formRef = ref();

const form = reactive<RocketFormData>({
  name: '',
  description: '',
  image_url: '',
  launch_cost: null,
  country_code: '',
  maiden_flight: '',
});

const requiredRule = (value: string) =>
  !!value?.trim() || 'Rocket name is required.';

const urlRule = (value: string) => {
  if (!value) return true;

  try {
    const url = new URL(value);

    return (
      ['http:', 'https:'].includes(url.protocol) ||
      'Please enter a valid HTTP or HTTPS URL.'
    );
  } catch {
    return 'Please enter a valid image URL.';
  }
};

async function submitForm() {
  const result = await formRef.value?.validate();

  if (!result?.valid) {
    return;
  }

  const launchCost =
    form.launch_cost === null || form.launch_cost === undefined
      ? null
      : Number(form.launch_cost);

  if (
    launchCost !== null &&
    (!Number.isFinite(launchCost) || launchCost < 0)
  ) {
    return;
  }

  addRocket({
    ...form,
    launch_cost: launchCost,
  });

  emit('added');
}
</script>
