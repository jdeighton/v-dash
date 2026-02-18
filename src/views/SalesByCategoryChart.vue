<template>
  <ChartView
    title="Sales by Category"
    :query="salesByCategoryQuery"
    :chart-options="chartOptions"
  />
</template>

<script setup>
import { computed } from 'vue'
import ChartView from './ChartView.vue'

const salesByCategoryQuery = computed(() => {
  return `
    SELECT
      p.category,
      CAST(SUM(s.amount) AS DOUBLE) as total_sales,
      COUNT(s.id) as num_transactions
    FROM sales s
    JOIN products p ON s.product_id = p.id
    GROUP BY p.category
    ORDER BY total_sales DESC
  `
})

const chartOptions = computed(() => ({
  title: {
    text: 'Total Sales by Product Category',
  },
  data: [], // Will be populated by ChartView
  series: [
    {
      type: 'bar',
      xKey: 'category',
      yKey: 'total_sales',
      yName: 'Total Sales',
      fill: '#3b82f6',
      strokeWidth: 0,
      label: {
        enabled: true,
        color: 'white',
        fontWeight: 'bold',
        formatter: (params) => {
          return '$' + params.value.toLocaleString(undefined, {
            maximumFractionDigits: 0
          })
        },
      },
    },
  ],
}))
</script>
