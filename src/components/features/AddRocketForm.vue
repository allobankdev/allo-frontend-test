<script setup lang="ts">
import { ref } from 'vue';
import NeoButton from '../base/NeoButton.vue';
import NeoCard from '../base/NeoCard.vue';
import { useRocketStore } from '../../stores/useRocketStore';

const emit = defineEmits<{
  close: [];
}>();

const rocketStore = useRocketStore();

const fullName = ref('');
const description = ref('');
const imageUrl = ref('');

function handleSubmit(): void {
  if (!fullName.value.trim() || !description.value.trim()) {
    return;
  }

  rocketStore.addRocket({
    id: `local-${Date.now()}`,
    full_name: fullName.value.trim(),
    description: description.value.trim(),
    image_url: imageUrl.value.trim() || null,
    launch_cost: null,
    maiden_flight: null,
    manufacturer: {
      country_code: 'USA',
    },
  });

  fullName.value = '';
  description.value = '';
  imageUrl.value = '';
  emit('close');
}
</script>

<template>
  <NeoCard class="add-rocket-form">
    <h2 class="add-rocket-form__title">Tambah Roket Baru</h2>

    <form class="add-rocket-form__form" @submit.prevent="handleSubmit">
      <div class="add-rocket-form__field">
        <label for="rocket-name" class="add-rocket-form__label">Nama Roket</label>
        <input
          id="rocket-name"
          v-model="fullName"
          type="text"
          required
          placeholder="Contoh: Starship Block 3"
          class="add-rocket-form__input"
        />
      </div>

      <div class="add-rocket-form__field">
        <label for="rocket-description" class="add-rocket-form__label">Deskripsi</label>
        <textarea
          id="rocket-description"
          v-model="description"
          rows="3"
          required
          placeholder="Deskripsi singkat roket..."
          class="add-rocket-form__input"
        />
      </div>

      <div class="add-rocket-form__field">
        <label for="rocket-image" class="add-rocket-form__label">
          URL Gambar (opsional)
        </label>
        <input
          id="rocket-image"
          v-model="imageUrl"
          type="url"
          placeholder="https://example.com/rocket.jpg"
          class="add-rocket-form__input"
        />
      </div>

      <div class="add-rocket-form__actions">
        <NeoButton type="submit">Simpan Roket</NeoButton>
        <NeoButton type="button" class="add-rocket-form__cancel" @click="emit('close')">
          Batal
        </NeoButton>
      </div>
    </form>
  </NeoCard>
</template>

<style scoped>
.add-rocket-form {
  margin-bottom: 1.5rem;
}

.add-rocket-form__title {
  margin: 0 0 1rem;
  font-size: 1.35rem;
  font-weight: 900;
  text-transform: uppercase;
}

.add-rocket-form__form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.add-rocket-form__field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.add-rocket-form__label {
  font-weight: 700;
  font-size: 0.95rem;
}

.add-rocket-form__input {
  width: 100%;
  box-sizing: border-box;
  padding: 0.75rem 1rem;
  font-family: var(--neo-font-sans);
  font-size: 1rem;
  font-weight: 600;
  color: #000000;
  background-color: #ffffff;
  caret-color: #000000;
  border: var(--neo-border);
  box-shadow: var(--neo-shadow-sm);
  outline: none;
}

.add-rocket-form__input::placeholder {
  color: #525252;
  opacity: 1;
}

.add-rocket-form__input:focus,
.add-rocket-form__input:active {
  color: #000000;
  background-color: #fffbe6;
}

.add-rocket-form__input:focus-visible {
  outline: 3px solid #000000;
  outline-offset: 2px;
}

.add-rocket-form__actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.add-rocket-form__cancel {
  background-color: var(--neo-surface);
}
</style>
