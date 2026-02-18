<template>
  <TableView
    title="Sales Transactions"
    :query="salesQuery"
    table-name="sales"
  />
</template>

<script setup>
import { computed } from 'vue'
import TableView from './TableView.vue'

const salesQuery = computed(() => {
  return `
    SELECT
      id,
      date,
      product_id,
      customer_id,
      quantity,
      CAST(amount AS DOUBLE) as amount,
      CAST(amount AS DOUBLE) as total
    FROM sales
    ORDER BY date DESC
  `
})
</script>
