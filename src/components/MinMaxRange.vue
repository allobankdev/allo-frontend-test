<script setup lang="ts">
const min = defineModel<number | null>("min", { default: null })
const max = defineModel<number | null>("max", { default: null })
</script>

<template>
  <div class="tag">
    <p>Cost Range: </p>
    <input
      :value="min ?? ''"
      @input="min = ($event.target as HTMLInputElement).value === '' ? null : Number(($event.target as HTMLInputElement).value)"
      type="number"
      placeholder="Minimal launch cost"
    />
    <input
      :value="max ?? ''"
      @input="max = ($event.target as HTMLInputElement).value === '' ? null : Number(($event.target as HTMLInputElement).value)"
      type="number"
      placeholder="Maximal launch cost"
    />
  </div>
</template>

<style scoped>
.tag {
    display: flex;
    gap: 12px
}
</style>