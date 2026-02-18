<template>
  <div class="search-bar">
    <div class="search-input-wrapper">
      <span class="search-icon">🔍</span>
      <input
        v-model="searchTerm"
        type="text"
        class="search-input"
        :placeholder="placeholder"
        @input="handleInput"
      />
      <button
        v-if="searchTerm"
        @click="clearSearch"
        class="clear-button"
        aria-label="Clear search"
      >
        ✕
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  placeholder: {
    type: String,
    default: 'Search...'
  },
  debounceMs: {
    type: Number,
    default: 300
  },
  modelValue: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue', 'search'])

const searchTerm = ref(props.modelValue)
let debounceTimer = null

watch(() => props.modelValue, (newValue) => {
  searchTerm.value = newValue
})

function handleInput() {
  // Clear existing timer
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }

  // Set new timer for debounced search
  debounceTimer = setTimeout(() => {
    emit('update:modelValue', searchTerm.value)
    emit('search', searchTerm.value)
  }, props.debounceMs)
}

function clearSearch() {
  searchTerm.value = ''
  emit('update:modelValue', '')
  emit('search', '')
}
</script>

<style scoped>
.search-bar {
  width: 100%;
  margin-bottom: 1rem;
}

.search-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  background: white;
  border: 2px solid #e2e8f0;
  border-radius: 0.5rem;
  transition: all 0.2s ease;
}

.search-input-wrapper:focus-within {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.search-icon {
  position: absolute;
  left: 1rem;
  font-size: 1.125rem;
  color: #94a3b8;
  pointer-events: none;
}

.search-input {
  flex: 1;
  padding: 0.75rem 1rem 0.75rem 3rem;
  border: none;
  background: transparent;
  font-size: 1rem;
  color: #1e293b;
  outline: none;
}

.search-input::placeholder {
  color: #94a3b8;
}

.clear-button {
  position: absolute;
  right: 0.75rem;
  background: none;
  border: none;
  color: #94a3b8;
  font-size: 1.125rem;
  cursor: pointer;
  padding: 0.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  transition: all 0.2s ease;
}

.clear-button:hover {
  background: #f1f5f9;
  color: #64748b;
}

.clear-button:active {
  transform: scale(0.95);
}
</style>
