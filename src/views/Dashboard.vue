<template>
  <div class="dashboard">
    <div class="dashboard-header">
      <h1 class="dashboard-title">Welcome to vDash</h1>
      <p class="dashboard-subtitle">
        Business Intelligence Dashboard powered by DuckDB
      </p>
    </div>

    <div v-if="!isLoaded" class="welcome-section">
      <div class="welcome-card">
        <div class="welcome-icon">📊</div>
        <h2>Get Started</h2>
        <p>
          To begin exploring your data, drag and drop a DuckDB database file
          onto this page.
        </p>
        <div class="supported-formats">
          <h3>Supported Formats:</h3>
          <ul>
            <li><code>.db</code> - SQLite/DuckDB database</li>
            <li><code>.duckdb</code> - DuckDB database</li>
            <li><code>.parquet</code> - Apache Parquet files</li>
          </ul>
        </div>
      </div>
    </div>

    <div v-else class="dashboard-content">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">📁</div>
          <div class="stat-info">
            <h3>Database</h3>
            <p class="stat-value">{{ dbFilename }}</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">📊</div>
          <div class="stat-info">
            <h3>Tables</h3>
            <p class="stat-value">{{ tableCount }}</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">✅</div>
          <div class="stat-info">
            <h3>Status</h3>
            <p class="stat-value status-connected">Connected</p>
          </div>
        </div>
      </div>

      <div class="quick-links-section">
        <h2>Quick Links</h2>
        <div class="quick-links-grid">
          <div class="quick-links-group">
            <h3>📊 Tables</h3>
            <router-link
              v-for="route in tableRoutes"
              :key="route.path"
              :to="route.path"
              class="quick-link"
            >
              {{ route.meta.title }}
            </router-link>
          </div>

          <div class="quick-links-group">
            <h3>📈 Charts</h3>
            <router-link
              v-for="route in chartRoutes"
              :key="route.path"
              :to="route.path"
              class="quick-link"
            >
              {{ route.meta.title }}
            </router-link>
          </div>
        </div>
      </div>

      <div v-if="tables.length > 0" class="tables-section">
        <h2>Available Tables</h2>
        <div class="tables-grid">
          <div
            v-for="table in tables"
            :key="table"
            class="table-card"
          >
            <div class="table-icon">📋</div>
            <p class="table-name">{{ table }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { databaseStore } from '../stores/database'

const router = useRouter()

const isLoaded = computed(() => databaseStore.isLoaded)
const dbFilename = computed(() => databaseStore.filename)
const tables = computed(() => databaseStore.tables)
const tableCount = computed(() => databaseStore.tables.length)

const tableRoutes = computed(() => {
  return router.getRoutes().filter(r => r.meta.category === 'Tables')
})

const chartRoutes = computed(() => {
  return router.getRoutes().filter(r => r.meta.category === 'Charts')
})
</script>

<style scoped>
.dashboard {
  height: 100%;
  overflow-y: auto;
  background: #f8fafc;
  padding: 2rem;
}

.dashboard-header {
  text-align: center;
  margin-bottom: 3rem;
}

.dashboard-title {
  font-size: 2.5rem;
  font-weight: 800;
  color: #1e293b;
  margin: 0 0 0.5rem 0;
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.dashboard-subtitle {
  font-size: 1.125rem;
  color: #64748b;
  margin: 0;
}

.welcome-section {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.welcome-card {
  max-width: 600px;
  background: white;
  padding: 3rem;
  border-radius: 1rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.welcome-icon {
  font-size: 4rem;
  margin-bottom: 1.5rem;
}

.welcome-card h2 {
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 1rem 0;
}

.welcome-card p {
  font-size: 1.125rem;
  color: #64748b;
  line-height: 1.6;
  margin-bottom: 2rem;
}

.supported-formats {
  text-align: left;
  background: #f8fafc;
  padding: 1.5rem;
  border-radius: 0.5rem;
}

.supported-formats h3 {
  font-size: 1rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 1rem 0;
}

.supported-formats ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.supported-formats li {
  padding: 0.5rem 0;
  color: #64748b;
}

.supported-formats code {
  background: #e2e8f0;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-family: 'Courier New', monospace;
  font-weight: 600;
  color: #3b82f6;
}

.dashboard-content {
  max-width: 1200px;
  margin: 0 auto;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: white;
  padding: 1.5rem;
  border-radius: 0.75rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  font-size: 2.5rem;
}

.stat-info h3 {
  font-size: 0.875rem;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 0 0 0.25rem 0;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
  word-break: break-all;
}

.status-connected {
  color: #10b981;
}

.quick-links-section {
  margin-bottom: 3rem;
}

.quick-links-section h2 {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 1.5rem 0;
}

.quick-links-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
}

.quick-links-group {
  background: white;
  padding: 1.5rem;
  border-radius: 0.75rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.quick-links-group h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 1rem 0;
}

.quick-link {
  display: block;
  padding: 0.75rem 1rem;
  color: #3b82f6;
  text-decoration: none;
  border-radius: 0.5rem;
  transition: all 0.2s ease;
  margin-bottom: 0.5rem;
}

.quick-link:hover {
  background: #eff6ff;
  transform: translateX(4px);
}

.tables-section {
  margin-bottom: 2rem;
}

.tables-section h2 {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 1.5rem 0;
}

.tables-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
}

.table-card {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: white;
  padding: 1rem;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
}

.table-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.table-icon {
  font-size: 1.5rem;
}

.table-name {
  font-weight: 600;
  color: #1e293b;
  margin: 0;
  font-family: 'Courier New', monospace;
}

/* Responsive design */
@media (max-width: 768px) {
  .dashboard {
    padding: 1rem;
  }

  .dashboard-title {
    font-size: 2rem;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .quick-links-grid {
    grid-template-columns: 1fr;
  }
}
</style>
