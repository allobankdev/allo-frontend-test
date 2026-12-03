<script setup lang="ts">
import { reactive, ref } from "vue";
import type { CreateRocketPayload } from "@/types/rocket";
import { formatNumber } from "@/utils/formatters";

defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void;
  (e: "submit", payload: CreateRocketPayload): void;
}>();

const formRef = ref();
const isValid = ref(false);

const form = reactive({
  full_name: "",
  description: "",
  image_url: "",
  launch_cost: "" as string | number,
  country_code: "USA",
  maiden_flight: "",
  active: true,
});

const nameRules = [(v: string) => !!v?.trim() || "Rocket name is required"];

function resetForm() {
  form.full_name = "";
  form.description = "";
  form.image_url = "";
  form.launch_cost = "";
  form.country_code = "USA";
  form.maiden_flight = "";
  form.active = true;
}

function closeDialog() {
  emit("update:modelValue", false);
}

function handleCostInput(value: string) {
  // Ambil hanya digit angka, lalu format dengan pemisah koma
  const rawDigits = value.replace(/\D/g, "");
  form.launch_cost = rawDigits ? formatNumber(rawDigits) : "";
}

async function handleSubmit() {
  const { valid } = await formRef.value.validate();
  if (!valid) return;

  // Hapus koma sebelum diubah ke number (misal "1,000" -> 1000)
  const cleanCost = form.launch_cost.replace(/,/g, "");
  const parsedCost = cleanCost === "" ? null : Number(cleanCost);

  emit("submit", {
    full_name: form.full_name.trim(),
    description: form.description.trim(),
    image_url: form.image_url.trim(),
    launch_cost: Number.isNaN(parsedCost) ? null : parsedCost,
    country_code: form.country_code.trim() || "USA",
    maiden_flight: form.maiden_flight,
    active: form.active,
  });

  resetForm();
  closeDialog();
}
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    max-width="560"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between pa-4">
        <span class="text-h6 font-weight-bold">Add New SpaceX Rocket</span>
        <v-btn
          icon="mdi-close"
          variant="text"
          size="small"
          @click="closeDialog"
        />
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-4">
        <v-form ref="formRef" v-model="isValid" @submit.prevent="handleSubmit">
          <v-text-field
            v-model="form.full_name"
            :rules="nameRules"
            label="Rocket Name *"
            placeholder="e.g. Starship Block 3"
            variant="outlined"
            density="comfortable"
            class="mb-2"
          />

          <v-textarea
            v-model="form.description"
            label="Description"
            placeholder="Enter rocket details..."
            variant="outlined"
            rows="3"
            density="comfortable"
            class="mb-2"
          />

          <v-text-field
            v-model="form.image_url"
            label="Image URL (Optional)"
            placeholder="https://example.com/rocket.jpg"
            variant="outlined"
            density="comfortable"
            class="mb-2"
          />

          <v-row>
            <v-col cols="12" sm="6">
              <v-text-field
                :model-value="form.launch_cost"
                label="Cost per Launch (USD)"
                placeholder="e.g. 67,000,000"
                prefix="$"
                inputmode="numeric"
                variant="outlined"
                density="comfortable"
                @update:model-value="handleCostInput"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.country_code"
                label="Country Code"
                placeholder="e.g. USA"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
          </v-row>

          <v-row align="center">
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.maiden_flight"
                label="First Flight Date"
                type="date"
                variant="outlined"
                density="comfortable"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-switch
                v-model="form.active"
                label="Active Rocket"
                color="success"
                inset
                hide-details
              />
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="text" @click="closeDialog">Cancel</v-btn>
        <v-btn color="primary" variant="elevated" @click="handleSubmit">
          Save Rocket
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
