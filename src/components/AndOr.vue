<script setup lang="ts">
const andOr = defineModel<boolean>({ default: false })

defineProps<{
  placeholder?: string
}>()
</script>

<template>
  <div class="tag">
    <p>And or Or condition:</p>
    <button
        type="button"
        class="and-or-button"
        :class="{ active: andOr, 'non-active': !andOr }"
        :aria-pressed="andOr"
        @click="andOr = !andOr"
    >
        {{ andOr ? "AND" : "OR" }}
    </button>
  </div>
</template>

<style scoped>
.and-or-button {
  padding: 1px 4px 1px 4px;
  border-radius: 4px;
}

.non-active {
  background: white;
  color: black
}

.active {
  background: black;
  color: white
}

.tag {
    display: flex;
    gap: 6px
}
</style>