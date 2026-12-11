<script setup lang="ts">
const andOr = defineModel<boolean>({ default: false })

defineProps<{
  placeholder?: string
}>()
</script>

<template>
  <div class="tag">
    <button
        type="button"
        :class="{ active: andOr }"
        :aria-pressed="andOr"
        @click="andOr = !andOr"
    >
        {{ andOr ? "And or Or condition: AND" : "And or Or condition: OR" }}
    </button>
  </div>
</template>

<style scoped>
.tag {
    display: flex;
    gap: 12px
}
</style>