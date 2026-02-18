<template>
  <TableView
    title="Products"
    :query="productsQuery"
    table-name="products"
  />
</template>

<script setup>
import { computed } from 'vue'
import TableView from './TableView.vue'

const productsQuery = computed(() => {
  return `
    SELECT
      id,
      name,
      category,
      CAST(price AS DOUBLE) as price,
      stock
    FROM products
    ORDER BY name ASC
  `
})
</script>
