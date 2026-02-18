<template>
  <div
    v-if="!isLoaded || isDragOver"
    class="drag-drop-overlay"
    :class="{ 'drag-over': isDragOver }"
    @dragenter.prevent="handleDragEnter"
    @dragover.prevent="handleDragOver"
    @dragleave.prevent="handleDragLeave"
    @drop.prevent="handleDrop"
  >
    <div class="drop-zone">
      <div v-if="isLoading" class="loading-state">
        <div class="spinner"></div>
        <p class="loading-text">{{ loadingMessage }}</p>
      </div>

      <div v-else-if="error" class="error-state">
        <div class="error-icon">⚠️</div>
        <p class="error-message">{{ error }}</p>
        <button @click="clearError" class="retry-button">Try Again</button>
      </div>

      <div v-else class="drop-prompt">
        <div class="drop-icon">📁</div>
        <h2>Drop Database File Here</h2>
        <p class="drop-description">
          Drag and drop a DuckDB database file to get started
        </p>
        <p class="supported-formats">
          Supported formats: .db, .duckdb, .parquet
        </p>
        <div class="or-divider">or</div>
        <label class="file-input-label">
          <input
            type="file"
            accept=".db,.duckdb,.parquet"
            @change="handleFileInput"
            class="file-input"
          />
          <span class="file-button">Browse Files</span>
        </label>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useDuckDB } from '../composables/useDuckDB'
import { databaseStore } from '../stores/database'

const { loadDatabase, loading, error: dbError } = useDuckDB()

const isDragOver = ref(false)
const dragCounter = ref(0)
const loadingMessage = ref('Loading database...')
const error = ref(null)

const isLoaded = computed(() => databaseStore.isLoaded)
const isLoading = computed(() => databaseStore.isLoading || loading.value)

function handleDragEnter(e) {
  dragCounter.value++
  isDragOver.value = true
}

function handleDragOver(e) {
  isDragOver.value = true
}

function handleDragLeave(e) {
  dragCounter.value--
  if (dragCounter.value === 0) {
    isDragOver.value = false
  }
}

async function handleDrop(e) {
  isDragOver.value = false
  dragCounter.value = 0

  const files = e.dataTransfer.files
  if (files.length === 0) return

  const file = files[0]
  await processFile(file)
}

async function handleFileInput(e) {
  const files = e.target.files
  if (files.length === 0) return

  const file = files[0]
  await processFile(file)
}

async function processFile(file) {
  error.value = null

  // Validate file extension
  const validExtensions = ['.db', '.duckdb', '.parquet']
  const fileName = file.name.toLowerCase()
  const isValid = validExtensions.some(ext => fileName.endsWith(ext))

  if (!isValid) {
    error.value = `Invalid file type. Please select a file with one of these extensions: ${validExtensions.join(', ')}`
    return
  }

  try {
    loadingMessage.value = `Loading ${file.name}...`
    await loadDatabase(file)
    loadingMessage.value = 'Database loaded successfully!'
  } catch (err) {
    error.value = err.message || 'Failed to load database file'
  }
}

function clearError() {
  error.value = null
}
</script>

<style scoped>
.drag-drop-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(5px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s ease;
}

.drag-drop-overlay.drag-over {
  background: rgba(59, 130, 246, 0.1);
}

.drop-zone {
  max-width: 500px;
  width: 90%;
  padding: 3rem 2rem;
  border: 3px dashed #cbd5e1;
  border-radius: 1rem;
  text-align: center;
  transition: all 0.2s ease;
}

.drag-over .drop-zone {
  border-color: #3b82f6;
  background: rgba(59, 130, 246, 0.05);
  transform: scale(1.02);
}

.drop-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
}

.drop-prompt h2 {
  font-size: 1.75rem;
  color: #1e293b;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.drop-description {
  font-size: 1rem;
  color: #64748b;
  margin-bottom: 0.5rem;
}

.supported-formats {
  font-size: 0.875rem;
  color: #94a3b8;
  margin-bottom: 1.5rem;
  font-family: monospace;
}

.or-divider {
  margin: 1.5rem 0;
  color: #94a3b8;
  font-size: 0.875rem;
  position: relative;
}

.or-divider::before,
.or-divider::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 40%;
  height: 1px;
  background: #e2e8f0;
}

.or-divider::before {
  left: 0;
}

.or-divider::after {
  right: 0;
}

.file-input-label {
  display: inline-block;
  cursor: pointer;
}

.file-input {
  display: none;
}

.file-button {
  display: inline-block;
  padding: 0.75rem 2rem;
  background: #3b82f6;
  color: white;
  border-radius: 0.5rem;
  font-weight: 500;
  transition: all 0.2s ease;
}

.file-button:hover {
  background: #2563eb;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.loading-state {
  padding: 2rem 0;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #e2e8f0;
  border-top-color: #3b82f6;
  border-radius: 50%;
  margin: 0 auto 1.5rem;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-text {
  font-size: 1rem;
  color: #64748b;
}

.error-state {
  padding: 2rem 0;
}

.error-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.error-message {
  color: #dc2626;
  font-size: 1rem;
  margin-bottom: 1.5rem;
  line-height: 1.5;
}

.retry-button {
  padding: 0.75rem 2rem;
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.retry-button:hover {
  background: #dc2626;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
}
</style>
