<template>
  <aside class="sidebar" :class="{ collapsed: isCollapsed }">
    <div class="sidebar-header">
      <h1 class="app-title">vDash</h1>
      <button
        @click="toggleCollapse"
        class="collapse-button"
        aria-label="Toggle sidebar"
      >
        {{ isCollapsed ? '☰' : '✕' }}
      </button>
    </div>

    <div class="database-status">
      <div class="status-indicator" :class="statusClass">
        <span class="status-dot"></span>
        <span class="status-text">{{ statusText }}</span>
      </div>
      <p v-if="dbFilename" class="db-filename">{{ dbFilename }}</p>
    </div>

    <nav class="nav-menu">
      <div class="nav-section">
        <router-link
          to="/"
          class="nav-link"
          :class="{ active: isActiveRoute('/') }"
        >
          <span class="nav-icon">🏠</span>
          <span class="nav-text">Dashboard</span>
        </router-link>
      </div>

      <div class="nav-section">
        <h3 class="section-title">Tables</h3>
        <router-link
          v-for="route in tableRoutes"
          :key="route.path"
          :to="route.path"
          class="nav-link"
          :class="{ active: isActiveRoute(route.path) }"
        >
          <span class="nav-icon">📊</span>
          <span class="nav-text">{{ route.meta.title }}</span>
        </router-link>
      </div>

      <div class="nav-section">
        <h3 class="section-title">Charts</h3>
        <router-link
          v-for="route in chartRoutes"
          :key="route.path"
          :to="route.path"
          class="nav-link"
          :class="{ active: isActiveRoute(route.path) }"
        >
          <span class="nav-icon">📈</span>
          <span class="nav-text">{{ route.meta.title }}</span>
        </router-link>
      </div>
    </nav>

    <div class="sidebar-footer">
      <p class="footer-text">Powered by DuckDB WASM</p>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { databaseStore } from '../stores/database'

const route = useRoute()
const router = useRouter()

const isCollapsed = ref(false)

const dbFilename = computed(() => databaseStore.filename)
const isLoaded = computed(() => databaseStore.isLoaded)
const isLoading = computed(() => databaseStore.isLoading)

const statusClass = computed(() => {
  if (isLoading.value) return 'loading'
  if (isLoaded.value) return 'connected'
  return 'disconnected'
})

const statusText = computed(() => {
  if (isLoading.value) return 'Loading...'
  if (isLoaded.value) return 'Connected'
  return 'No Database'
})

const tableRoutes = computed(() => {
  return router.getRoutes().filter(r => r.meta.category === 'Tables')
})

const chartRoutes = computed(() => {
  return router.getRoutes().filter(r => r.meta.category === 'Charts')
})

function isActiveRoute(path) {
  return route.path === path
}

function toggleCollapse() {
  isCollapsed.value = !isCollapsed.value
}
</script>

<style scoped>
.sidebar {
  width: 260px;
  height: 100vh;
  background: #1e293b;
  color: #e2e8f0;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  overflow-y: auto;
  overflow-x: hidden;
}

.sidebar.collapsed {
  width: 70px;
}

.sidebar-header {
  padding: 1.5rem 1rem;
  border-bottom: 1px solid #334155;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.app-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #60a5fa;
  margin: 0;
  white-space: nowrap;
}

.sidebar.collapsed .app-title {
  display: none;
}

.collapse-button {
  background: none;
  border: none;
  color: #94a3b8;
  font-size: 1.25rem;
  cursor: pointer;
  padding: 0.5rem;
  display: none;
  transition: color 0.2s;
}

.collapse-button:hover {
  color: #e2e8f0;
}

.database-status {
  padding: 1rem;
  border-bottom: 1px solid #334155;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #64748b;
}

.status-indicator.connected .status-dot {
  background: #22c55e;
  box-shadow: 0 0 8px rgba(34, 197, 94, 0.5);
  animation: pulse 2s ease-in-out infinite;
}

.status-indicator.loading .status-dot {
  background: #f59e0b;
  animation: pulse 1s ease-in-out infinite;
}

.status-indicator.disconnected .status-dot {
  background: #64748b;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.status-text {
  font-size: 0.875rem;
  font-weight: 500;
  white-space: nowrap;
}

.sidebar.collapsed .status-text {
  display: none;
}

.db-filename {
  font-size: 0.75rem;
  color: #94a3b8;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar.collapsed .db-filename {
  display: none;
}

.nav-menu {
  flex: 1;
  padding: 1rem 0;
  overflow-y: auto;
}

.nav-section {
  margin-bottom: 1.5rem;
}

.section-title {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  color: #64748b;
  padding: 0.5rem 1rem;
  margin: 0 0 0.25rem 0;
  letter-spacing: 0.05em;
}

.sidebar.collapsed .section-title {
  display: none;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  color: #cbd5e1;
  text-decoration: none;
  transition: all 0.2s ease;
  position: relative;
}

.nav-link:hover {
  background: #334155;
  color: #e2e8f0;
}

.nav-link.active {
  background: #3b82f6;
  color: white;
}

.nav-link.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: #60a5fa;
}

.nav-icon {
  font-size: 1.25rem;
  flex-shrink: 0;
}

.nav-text {
  font-size: 0.9rem;
  white-space: nowrap;
}

.sidebar.collapsed .nav-text {
  display: none;
}

.sidebar.collapsed .nav-link {
  justify-content: center;
  padding: 0.75rem;
}

.sidebar-footer {
  padding: 1rem;
  border-top: 1px solid #334155;
  text-align: center;
}

.footer-text {
  font-size: 0.75rem;
  color: #64748b;
  margin: 0;
}

.sidebar.collapsed .footer-text {
  display: none;
}

/* Mobile responsiveness */
@media (max-width: 768px) {
  .collapse-button {
    display: block;
  }

  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    z-index: 100;
    box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  }

  .sidebar.collapsed {
    width: 0;
    overflow: hidden;
  }
}

/* Scrollbar styling */
.sidebar::-webkit-scrollbar {
  width: 6px;
}

.sidebar::-webkit-scrollbar-track {
  background: #1e293b;
}

.sidebar::-webkit-scrollbar-thumb {
  background: #475569;
  border-radius: 3px;
}

.sidebar::-webkit-scrollbar-thumb:hover {
  background: #64748b;
}
</style>
