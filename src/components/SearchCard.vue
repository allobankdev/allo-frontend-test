<script setup lang="ts">
const search = defineModel<string>({ default: "" })

defineProps<{
  placeholder?: string
}>()
</script>

<template>
  <div class="tag">
    <p class="smol">Name Search</p>
    <input
      class="black-input"
      v-model="search"
      type="text"
      :placeholder="placeholder ?? 'Search your rockets here'"
    />
  </div>
</template>

<style scoped>
.smol {
  font-size: small
}

.black-input {
  color: black;
  border: solid thin gray;
  border-radius: 4px;
  padding: 4px 8px 4px 8px;
  width: 100%
}

.tag {
    gap: 12px;
    flex: 1
}

@media (max-width: 512px) {
  .smol {
    font-size: x-small;
  }

  .black-input {
    padding: 2px 4px 2px 4px;
    font-size: small
  }
}
</style>