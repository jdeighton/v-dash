<template>
  <div class="table-view">
    <div class="table-header">
      <h2 class="table-title">{{ title }}</h2>
      <div class="table-actions">
        <button
          v-if="rowData.length > 0"
          @click="exportToCsv"
          class="export-button"
        >
          📥 Export CSV
        </button>
      </div>
    </div>

    <SearchBar
      v-model="searchText"
      :placeholder="`Search ${title.toLowerCase()}...`"
      @search="handleSearch"
    />

    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Loading data...</p>
    </div>

    <div v-else-if="error" class="error-container">
      <p class="error-message">{{ error }}</p>
    </div>

    <div v-else-if="rowData.length === 0" class="empty-container">
      <p>No data available</p>
    </div>

    <div v-else class="grid-container ag-theme-alpine">
      <AgGridVue
        :rowData="rowData"
        :columnDefs="columnDefs"
        :gridOptions="gridOptions"
        style="width: 100%; height: 100%;"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { AgGridVue } from 'ag-grid-vue3'
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-alpine.css'
import SearchBar from '../components/SearchBar.vue'
import { useAgGrid } from '../composables/useAgGrid'
import { useDuckDB } from '../composables/useDuckDB'

// Register AG Grid modules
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
  tableName: {
    type: String,
    default: ''
  }
})

const { queryToArray } = useDuckDB()
const { gridOptions, updateQuickFilter, exportToCsv: gridExportToCsv, generateColumnDefs } = useAgGrid()

const rowData = ref([])
const columnDefs = ref([])
const loading = ref(false)
const error = ref(null)
const searchText = ref('')

async function loadData() {
  try {
    loading.value = true
    error.value = null

    const data = await queryToArray(props.query)

    // Convert DuckDB Arrow proxies to plain JavaScript objects
    // This prevents Vue reactivity errors with DuckDB's proxy objects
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

    rowData.value = plainData

    // Generate column definitions from data
    if (plainData.length > 0) {
      columnDefs.value = generateColumnDefs(plainData)
    }

    loading.value = false
  } catch (err) {
    error.value = err.message
    loading.value = false
    console.error('Failed to load table data:', err)
  }
}

function handleSearch(searchValue) {
  updateQuickFilter(searchValue)
}

function exportToCsv() {
  const filename = `${props.title.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}.csv`
  gridExportToCsv(filename)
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
.table-view {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 1.5rem;
  background: #f8fafc;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.table-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.table-actions {
  display: flex;
  gap: 0.75rem;
}

.export-button {
  padding: 0.625rem 1.25rem;
  background: #10b981;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.9rem;
}

.export-button:hover {
  background: #059669;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.grid-container {
  flex: 1;
  min-height: 0;
  border-radius: 0.5rem;
  overflow: hidden;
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

/* Override ag-Grid styles */
:deep(.ag-theme-alpine) {
  --ag-font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
  --ag-font-size: 14px;
  --ag-header-background-color: #f1f5f9;
  --ag-odd-row-background-color: #ffffff;
  --ag-row-hover-color: #f1f5f9;
}
</style>
