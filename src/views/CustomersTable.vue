<template>
  <TableView
    title="Customers"
    :query="customersQuery"
    table-name="customers"
  />
</template>

<script setup>
import { computed } from 'vue'
import TableView from './TableView.vue'

const customersQuery = computed(() => {
  return `
    SELECT
      id,
      name,
      email,
      city,
      total_orders
    FROM customers
    ORDER BY total_orders DESC
  `
})
</script>
