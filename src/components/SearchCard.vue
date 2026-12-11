<script setup lang="ts">
const search = defineModel<string>({ default: "" })

defineProps<{
  placeholder?: string
}>()
</script>

<template>
  <div class="tag">
    <p>Name Search: </p>
    <input
      v-model="search"
      type="text"
      :placeholder="placeholder ?? 'Search your rockets here'"
    />
  </div>
</template>

<style scoped>
.tag {
    display: flex;
    gap: 12px
}
</style>