<template>
  <section class="form-section">
    <button
      type="button"
      class="toggle-button"
      :aria-expanded="showForm"
      @click="showForm = !showForm"
    >
      <span class="button-icon">{{ showForm ? '×' : '+' }}</span>
      {{ showForm ? 'Cancel' : 'Add Rocket' }}
    </button>

    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="showForm"
          class="modal-backdrop"
          role="presentation"
          @mousedown.self="closeForm"
        >
          <form
            class="rocket-form"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rocket-form-title"
            @submit.prevent="submitRocket"
          >
            <div class="form-heading">
              <div>
                <span class="eyebrow">New entry</span>
                <h2 id="rocket-form-title">Add a rocket</h2>
              </div>

              <button
                type="button"
                class="close-button"
                aria-label="Close form"
                @click="closeForm"
              >
                ×
              </button>
            </div>

            <div class="form-grid">
              <label class="field field-full">
                <span>Rocket name</span>
                <input
                  v-model="form.full_name"
                  placeholder="e.g. Falcon 9"
                  required
                  autofocus
                />
              </label>

              <label class="field field-full">
                <span>Description</span>
                <textarea
                  v-model="form.description"
                  placeholder="Describe this launch vehicle..."
                />
              </label>

              <label class="field field-full">
                <span>Image URL <small>Optional</small></span>
                <input
                  v-model="form.image_url"
                  type="url"
                  placeholder="https://example.com/rocket.jpg"
                />
              </label>
            </div>

            <div class="form-actions">
              <button
                type="button"
                class="secondary-button"
                @click="closeForm"
              >
                Cancel
              </button>
              <button type="submit" class="submit-button">
                Save Rocket
              </button>
            </div>
          </form>
        </div>
      </Transition>
    </Teleport>
  </section>
</template>

<script setup>
import { reactive, ref } from 'vue'

const emit = defineEmits(['submit'])

const form = reactive({
  full_name: '',
  description: '',
  image_url: '',
})

const showForm = ref(false)

const submitRocket = () => {
  if (!form.full_name.trim()) {
    return
  }

  emit('submit', { ...form })

  form.full_name = ''
  form.description = ''
  form.image_url = ''

  showForm.value = false
}

const closeForm = () => {
  showForm.value = false
}
</script>

<style scoped>
.form-section {
  margin-bottom: 24px;
}

.toggle-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 42px;
  padding: 10px 16px;
  border: 1px solid #3b82f6;
  border-radius: 9px;
  background: #2563eb;
  color: #fff;
  font-weight: 700;
  cursor: pointer;
  transition:
    background-color 0.2s,
    border-color 0.2s,
    transform 0.2s;
}

.toggle-button:hover {
  background: #1d4ed8;
  border-color: #60a5fa;
  transform: translateY(-1px);
}

.button-icon {
  display: grid;
  width: 20px;
  height: 20px;
  place-items: center;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
  font-size: 18px;
  line-height: 1;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(0, 0, 0, 0.72);
  backdrop-filter: blur(5px);
}

.rocket-form {
  width: min(620px, 100%);
  max-height: calc(100vh - 48px);
  overflow-y: auto;
  padding: 24px;
  border: 1px solid #3a3a3a;
  border-radius: 14px;
  background: #1d1d1d;
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.5);
}

.form-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 20px;
}

.eyebrow {
  display: block;
  margin-bottom: 2px;
  color: #60a5fa;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.form-heading h2 {
  margin: 0;
  color: #fff;
  font-size: 22px;
}

.close-button {
  display: grid;
  width: 36px;
  height: 36px;
  flex: 0 0 36px;
  place-items: center;
  border: 1px solid #4b5563;
  border-radius: 50%;
  background: #242424;
  color: #d1d5db;
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
}

.close-button:hover {
  border-color: #6b7280;
  background: #303030;
  color: #fff;
}

.form-grid {
  display: grid;
  gap: 16px;
}

.field {
  display: grid;
  gap: 7px;
  color: #e5e7eb;
  font-size: 14px;
  font-weight: 700;
}

.field small {
  margin-left: 6px;
  color: #9ca3af;
  font-size: 12px;
  font-weight: 400;
}

input,
textarea {
  width: 100%;
  border: 1px solid #4b5563;
  border-radius: 8px;
  outline: none;
  background: #111827;
  color: #fff;
  transition:
    border-color 0.2s,
    box-shadow 0.2s,
    background-color 0.2s;
}

input {
  height: 46px;
  padding: 0 14px;
}

textarea {
  min-height: 110px;
  padding: 12px 14px;
  resize: vertical;
}

input::placeholder,
textarea::placeholder {
  color: #6b7280;
}

input:focus,
textarea:focus {
  border-color: #60a5fa;
  background: #172033;
  box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.14);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
  padding-top: 18px;
  border-top: 1px solid #333;
}

.secondary-button,
.submit-button {
  min-height: 42px;
  padding: 10px 16px;
  border-radius: 8px;
  font-weight: 700;
  cursor: pointer;
}

.secondary-button {
  border: 1px solid #4b5563;
  background: transparent;
  color: #d1d5db;
}

.secondary-button:hover {
  border-color: #6b7280;
  background: #262626;
}

.submit-button {
  border: 1px solid #2563eb;
  background: #2563eb;
  color: #fff;
}

.submit-button:hover {
  background: #1d4ed8;
}

.modal-enter-active,
.modal-leave-active {
  transition:
    opacity 0.18s,
    transform 0.18s;
}

.modal-enter-active .rocket-form,
.modal-leave-active .rocket-form {
  transition: transform 0.18s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .rocket-form,
.modal-leave-to .rocket-form {
  transform: translateY(-8px);
}

@media (max-width: 600px) {
  .modal-backdrop {
    align-items: end;
    padding: 12px;
  }

  .rocket-form {
    max-height: calc(100vh - 24px);
    padding: 18px;
    border-radius: 14px 14px 10px 10px;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .secondary-button,
  .submit-button,
  .toggle-button {
    width: 100%;
    justify-content: center;
  }
}
</style>
