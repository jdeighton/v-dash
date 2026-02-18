<template>
  <div class="chart-view">
    <div class="chart-header">
      <h2 class="chart-title">{{ title }}</h2>
      <div class="chart-actions">
        <button
          v-if="!loading && !error && chartData.length > 0"
          @click="handleCopyToClipboard"
          class="copy-button"
          :disabled="copying"
        >
          {{ copying ? '📋 Copying...' : '📋 Copy Chart' }}
        </button>
        <button
          v-if="!loading && !error && chartData.length > 0"
          @click="handleDownload"
          class="download-button"
        >
          💾 Download
        </button>
      </div>
    </div>

    <div v-if="showToast" class="toast" :class="toastType">
      {{ toastMessage }}
    </div>

    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Loading chart data...</p>
    </div>

    <div v-else-if="error" class="error-container">
      <p class="error-message">{{ error }}</p>
    </div>

    <div v-else-if="chartData.length === 0" class="empty-container">
      <p>No data available for chart</p>
    </div>

    <div v-else class="chart-container">
      <AgCharts
        ref="chartRef"
        :options="chartOptions"
        style="width: 100%; height: 100%;"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { AgCharts } from 'ag-charts-vue3'
import { ModuleRegistry, AllCommunityModule } from 'ag-charts-community'
import { useDuckDB } from '../composables/useDuckDB'
import { copyChartToClipboard, downloadChart, isClipboardSupported } from '../utils/chartExport'

// Register AG Charts Community modules
ModuleRegistry.registerModules([AllCommunityModule])

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  query: {
    type: String,
    required: true
  },
  chartOptions: {
    type: Object,
    required: true
  }
})

const { queryToArray } = useDuckDB()

const chartRef = ref(null)
const chartData = ref([])
const loading = ref(false)
const error = ref(null)
const copying = ref(false)
const showToast = ref(false)
const toastMessage = ref('')
const toastType = ref('success')

const chartOptions = computed(() => {
  return {
    ...props.chartOptions,
    data: chartData.value
  }
})

async function loadData() {
  try {
    loading.value = true
    error.value = null

    const data = await queryToArray(props.query)

    // Convert DuckDB Arrow proxies to plain JavaScript objects
    const plainData = data.map(row => {
      const plainRow = {}
      for (const key in row) {
        let value = row[key]

        // Clean up string values that might have escape characters or JSON encoding
        if (typeof value === 'string') {
          // Remove escaped quotes and surrounding quotes
          value = value.replace(/^"|"$/g, '').replace(/\\"/g, '"')
        }

        plainRow[key] = value
      }
      return plainRow
    })

    chartData.value = plainData

    loading.value = false
  } catch (err) {
    error.value = err.message
    loading.value = false
    console.error('Failed to load chart data:', err)
  }
}

async function handleCopyToClipboard() {
  if (!chartRef.value) {
    showToastMessage('Chart not ready', 'error')
    return
  }

  try {
    copying.value = true

    // Check if clipboard is supported
    if (!isClipboardSupported()) {
      showToastMessage('Clipboard API not supported. Try downloading instead.', 'warning')
      copying.value = false
      return
    }

    // Get the chart instance
    const chartInstance = chartRef.value.chart

    await copyChartToClipboard(chartInstance)

    showToastMessage('Chart copied to clipboard!', 'success')
  } catch (err) {
    console.error('Failed to copy chart:', err)
    showToastMessage(`Failed to copy chart: ${err.message}`, 'error')
  } finally {
    copying.value = false
  }
}

async function handleDownload() {
  if (!chartRef.value) {
    showToastMessage('Chart not ready', 'error')
    return
  }

  try {
    const chartInstance = chartRef.value.chart
    const filename = `${props.title.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}.png`

    await downloadChart(chartInstance, filename)

    showToastMessage('Chart downloaded!', 'success')
  } catch (err) {
    console.error('Failed to download chart:', err)
    showToastMessage('Failed to download chart', 'error')
  }
}

function showToastMessage(message, type = 'success') {
  toastMessage.value = message
  toastType.value = type
  showToast.value = true

  setTimeout(() => {
    showToast.value = false
  }, 3000)
}

// Load data on mount
onMounted(() => {
  loadData()
})

// Watch for query changes
watch(() => props.query, () => {
  loadData()
})
</script>

<style scoped>
.chart-view {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 1.5rem;
  background: #f8fafc;
  position: relative;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.chart-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.chart-actions {
  display: flex;
  gap: 0.75rem;
}

.copy-button,
.download-button {
  padding: 0.625rem 1.25rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.9rem;
}

.copy-button {
  background: #3b82f6;
  color: white;
}

.copy-button:hover:not(:disabled) {
  background: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.copy-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.download-button {
  background: #10b981;
  color: white;
}

.download-button:hover {
  background: #059669;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.chart-container {
  flex: 1;
  min-height: 0;
  background: white;
  border-radius: 0.5rem;
  padding: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.loading-container,
.error-container,
.empty-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #e2e8f0;
  border-top-color: #3b82f6;
  border-radius: 50%;
  margin-bottom: 1rem;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.error-message {
  color: #dc2626;
  font-size: 1rem;
}

.empty-container p {
  color: #64748b;
  font-size: 1rem;
}

.toast {
  position: absolute;
  top: 5rem;
  right: 1.5rem;
  padding: 1rem 1.5rem;
  border-radius: 0.5rem;
  color: white;
  font-weight: 500;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  animation: slideIn 0.3s ease;
  z-index: 1000;
}

.toast.success {
  background: #10b981;
}

.toast.error {
  background: #ef4444;
}

.toast.warning {
  background: #f59e0b;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
</style>
