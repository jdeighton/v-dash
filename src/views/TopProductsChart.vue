<template>
  <ChartView
    title="Top Products"
    :query="topProductsQuery"
    :chart-options="chartOptions"
  />
</template>

<script setup>
import { computed } from 'vue'
import ChartView from './ChartView.vue'

const topProductsQuery = computed(() => {
  return `
    SELECT
      p.name as product,
      CAST(SUM(s.amount) AS DOUBLE) as revenue
    FROM sales s
    JOIN products p ON s.product_id = p.id
    GROUP BY p.name
    ORDER BY revenue DESC
    LIMIT 10
  `
})

const chartOptions = computed(() => ({
  title: {
    text: 'Top 10 Products by Revenue',
  },
  data: [], // Will be populated by ChartView
  series: [
    {
      type: 'donut',
      angleKey: 'revenue',
      calloutLabelKey: 'product',
      innerRadiusRatio: 0.6,
      strokeWidth: 2,
      stroke: '#ffffff',
      calloutLabel: {
        enabled: true,
      },
      sectorLabel: {
        enabled: true,
        color: 'white',
        fontWeight: 'bold',
        formatter: ({ value }) => {
          return '$' + value.toLocaleString(undefined, {
            maximumFractionDigits: 0
          })
        },
      },
    },
  ],
}))
</script>
