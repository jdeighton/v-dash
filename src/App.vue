<template>
  <div class="app">
    <!-- Drag and Drop Loader Overlay -->
    <DragDropLoader />

    <!-- Main Layout -->
    <div class="app-layout">
      <!-- Sidebar Navigation -->
      <Sidebar />

      <!-- Main Content Area -->
      <main class="main-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import Sidebar from './components/Sidebar.vue'
import DragDropLoader from './components/DragDropLoader.vue'
import { useDuckDB } from './composables/useDuckDB'

const { initializeDuckDB } = useDuckDB()

// Initialize DuckDB WASM on app mount
onMounted(async () => {
  try {
    await initializeDuckDB()
  } catch (error) {
    console.error('Failed to initialize DuckDB:', error)
  }
})
</script>

<style scoped>
.app {
  width: 100%;
  height: 100vh;
  overflow: hidden;
}

.app-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.main-content {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  background: #f8fafc;
}

/* Page transition animations */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
