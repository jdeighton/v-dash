<template>
  <ChartView
    title="Revenue Trend"
    :query="revenueQuery"
    :chart-options="chartOptions"
  />
</template>

<script setup>
import { computed } from 'vue'
import ChartView from './ChartView.vue'

const revenueQuery = computed(() => {
  return `
    SELECT
      date,
      CAST(SUM(amount) AS DOUBLE) as revenue
    FROM sales
    GROUP BY date
    ORDER BY date ASC
  `
})

const chartOptions = computed(() => ({
  title: {
    text: 'Daily Revenue Trend',
  },
  data: [], // Will be populated by ChartView
  series: [
    {
      type: 'line',
      xKey: 'date',
      yKey: 'revenue',
      yName: 'Revenue',
      stroke: '#3b82f6',
      strokeWidth: 3,
      marker: {
        enabled: true,
        fill: '#3b82f6',
        stroke: '#ffffff',
        strokeWidth: 2,
        size: 6,
      },
    },
  ],
}))
</script>
