<script setup lang="ts">
import { ref } from "vue"

const searchQuery = defineModel<string | undefined>("searchQuery", { required: false })
const maxCost = defineModel<number | null | undefined>("maxCost", {required: false})
const minCost = defineModel<number | null | undefined>("minCost", {required: false})
const isAnd = defineModel<boolean | undefined>("isAnd", {required: false})

function resetFilters() {
  searchQuery.value = ""
  minCost.value = null
  maxCost.value = null
}
</script>

<template>
    <div class="filters">
        <div class="title-container">
            <b class="title">Filters</b>
        </div>
        <hr class="divider">
        <div class="filter-flex">
            <div class="full-input">
                <SearchCard
                    v-model="searchQuery"
                    placeholder="Search rocket name or description..."
                />
            </div>

            <div class="full-input">
                <MinMaxRange
                    v-model:max="maxCost"
                    v-model:min="minCost"
                />
            </div>
        </div>

        <div class="and-or-checker">
            <AndOr
                v-model="isAnd"
            />
        </div>

        <div class="reset-filter">
            <button @click="resetFilters">
                Reset
            </button>
        </div>
    </div>
</template>

<style scoped>
.reset-filter {
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    background-color: black;
    border-radius: 4px;
    border: solid black;
    width: fit-content;
    margin-inline: auto;
    padding: 4px 10px 4px 10px;
}

.filter-flex {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px
}

.filters {
    background-color: white;
    color: black;
    margin-bottom: 30px;
    padding: 10px 20px 10px 20px;
    border-radius: 5px
}

.title-container {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 3px;
    font-size: 25px
}

.divider {
  border: none;
  border-top: 1px solid #d1d5db;
  margin: 0px 0;
  margin-bottom: 16px;
  margin-left: -18px;
  margin-right: -18px
}

.and-or-checker {
    margin-top: 12px;
    margin-bottom: 12px
}

@media (max-width: 600px) {
  .filter-flex {
        grid-template-columns: repeat(1, 1fr);
    }
}

@media (max-width: 512px) {
  .title {
    font-size: 75%
  }

  .and-or-checker {
    font-size: 75%
  }

  .reset-filter {
    font-size: 75%;
    padding: 1px 5px 1px 5px;
  }
}
</style>