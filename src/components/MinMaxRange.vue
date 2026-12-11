<script setup lang="ts">
const min = defineModel<number | null>("min", { default: null })
const max = defineModel<number | null>("max", { default: null })
</script>

<template>
  <div class="tag">
    <p class="smol">Cost Range</p>
    <div class="gap-input">
      <input
        :value="min ?? ''"
        class="black-input"
        @input="min = ($event.target as HTMLInputElement).value === '' ? null : Number(($event.target as HTMLInputElement).value)"
        type="number"
        placeholder="Minimal launch cost"
      />
      <input
        :value="max ?? ''"
        class="black-input"
        @input="max = ($event.target as HTMLInputElement).value === '' ? null : Number(($event.target as HTMLInputElement).value)"
        type="number"
        placeholder="Maximal launch cost"
      />
    </div>
  </div>
</template>

<style scoped>
.smol {
  font-size: small
}

.gap-input {
  display: flex;
  gap: 10px;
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