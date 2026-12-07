<template>
  <div class="filter-container">
    <input
      v-model="rocketStore.searchQuery"
      type="text"
      placeholder="Search rocket name..."
    />

    <button
      v-if="rocketStore.searchQuery"
      @click="rocketStore.searchQuery = ''"
    >
      Clear
    </button>
  </div>
</template>

<script setup>
import { useRocketStore } from '../stores/rocketStore'

const rocketStore = useRocketStore()
</script>

<style scoped>
.filter-container {
  display: flex;
  gap: 10px;
  margin-bottom: 24px;
}

input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #555;
  border-radius: 8px;
  background: #222;
  color: white;
}

button {
  padding: 10px 16px;
  cursor: pointer;
}

.filter-container {
  display: flex;
  gap: 10px;
  width: 100%;
  margin-bottom: 24px;
}

.filter-container input {
  flex: 1;
  min-width: 0;
}

@media (max-width: 600px) {
  .filter-container {
    gap: 8px;
  }

  .filter-container input {
    width: 100%;
    font-size: 14px;
  }
}
</style>
