import { reactive } from 'vue'

// Global database store using Vue reactive
export const databaseStore = reactive({
  // DuckDB instance
  db: null,
  connection: null,

  // Database state
  isLoaded: false,
  isLoading: false,
  isInitializing: false,

  // Database metadata
  filename: '',
  tables: [],

  // Error state
  error: null,

  // Methods
  setDatabase(db, connection) {
    this.db = db
    this.connection = connection
    this.isLoaded = true
    this.isLoading = false
    this.error = null
  },

  setLoading(loading) {
    this.isLoading = loading
    if (loading) {
      this.error = null
    }
  },

  setInitializing(initializing) {
    this.isInitializing = initializing
  },

  setMetadata(filename, tables) {
    this.filename = filename
    this.tables = tables
  },

  setError(error) {
    this.error = error
    this.isLoading = false
    this.isLoaded = false
  },

  reset() {
    this.db = null
    this.connection = null
    this.isLoaded = false
    this.isLoading = false
    this.filename = ''
    this.tables = []
    this.error = null
  },

  async getTables() {
    if (!this.connection) {
      return []
    }

    try {
      const result = await this.connection.query(`
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = 'main'
        ORDER BY table_name
      `)
      const tables = result.toArray().map(row => row.table_name)
      this.tables = tables
      return tables
    } catch (error) {
      console.error('Error fetching tables:', error)
      return []
    }
  }
})
