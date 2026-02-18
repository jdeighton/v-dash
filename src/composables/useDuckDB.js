import { ref, computed } from 'vue'
import * as duckdb from '@duckdb/duckdb-wasm'
import { databaseStore } from '../stores/database'

// DuckDB instance (singleton)
let dbInstance = null

export function useDuckDB() {
  const loading = ref(false)
  const error = ref(null)

  // Computed properties from store
  const isLoaded = computed(() => databaseStore.isLoaded)
  const isInitializing = computed(() => databaseStore.isInitializing)
  const dbMetadata = computed(() => ({
    filename: databaseStore.filename,
    tables: databaseStore.tables
  }))

  /**
   * Initialize DuckDB WASM
   */
  async function initializeDuckDB() {
    if (dbInstance) {
      return dbInstance
    }

    try {
      databaseStore.setInitializing(true)

      // Use jsdelivr CDN for DuckDB files
      const bundle = await duckdb.selectBundle(duckdb.getJsDelivrBundles())

      // Fetch worker code from CDN and create blob URL (required for file:// protocol)
      const workerResponse = await fetch(bundle.mainWorker)
      const workerBlob = await workerResponse.blob()
      const workerUrl = URL.createObjectURL(workerBlob)

      // Instantiate worker from blob URL (same-origin)
      const worker = new Worker(workerUrl)
      const logger = new duckdb.ConsoleLogger()

      // Initialize DuckDB
      const db = new duckdb.AsyncDuckDB(logger, worker)
      await db.instantiate(bundle.mainModule)

      dbInstance = db
      databaseStore.setInitializing(false)

      return db
    } catch (err) {
      const errorMessage = `Failed to initialize DuckDB: ${err.message}`
      error.value = errorMessage
      databaseStore.setError(errorMessage)
      databaseStore.setInitializing(false)
      throw err
    }
  }

  /**
   * Load a database file from a File object
   */
  async function loadDatabase(file) {
    try {
      loading.value = true
      databaseStore.setLoading(true)
      error.value = null

      // Validate file extension
      const validExtensions = ['.db', '.duckdb', '.parquet']
      const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()

      if (!validExtensions.includes(fileExtension)) {
        throw new Error(`Invalid file type. Expected ${validExtensions.join(', ')}`)
      }

      // Initialize DuckDB if not already done
      const db = await initializeDuckDB()

      // Read file as ArrayBuffer
      const arrayBuffer = await file.arrayBuffer()
      const uint8Array = new Uint8Array(arrayBuffer)

      // Register file in DuckDB's virtual file system
      await db.registerFileBuffer(file.name, uint8Array)

      // Create connection
      const connection = await db.connect()

      // Attach the database file
      if (fileExtension === '.parquet') {
        // For parquet files, create a view
        await connection.query(`
          CREATE TABLE data AS
          SELECT * FROM parquet_scan('${file.name}')
        `)
      } else {
        // For .db or .duckdb files, attach the database
        await connection.query(`ATTACH '${file.name}' AS db`)
        // Use the attached database
        await connection.query(`USE db`)
      }

      // Store connection and metadata
      databaseStore.setDatabase(db, connection)
      databaseStore.setMetadata(file.name, [])

      // Fetch table list
      await databaseStore.getTables()

      loading.value = false

      return { db, connection }
    } catch (err) {
      const errorMessage = `Failed to load database: ${err.message}`
      error.value = errorMessage
      databaseStore.setError(errorMessage)
      loading.value = false
      throw err
    }
  }

  /**
   * Execute a SQL query
   */
  async function query(sql, params = []) {
    if (!databaseStore.connection) {
      const errorMessage = 'No database connection. Please load a database first.'
      error.value = errorMessage
      throw new Error(errorMessage)
    }

    try {
      loading.value = true
      error.value = null

      // Execute query
      const result = await databaseStore.connection.query(sql)

      loading.value = false
      return result
    } catch (err) {
      const errorMessage = `Query failed: ${err.message}`
      error.value = errorMessage
      loading.value = false
      throw err
    }
  }

  /**
   * Execute a query and return results as array of objects
   */
  async function queryToArray(sql) {
    const result = await query(sql)
    return result.toArray()
  }

  /**
   * Execute a query and return results as columns
   */
  async function queryToColumns(sql) {
    const result = await query(sql)
    return result.toColumns()
  }

  /**
   * Get table schema
   */
  async function getTableSchema(tableName) {
    try {
      const result = await query(`DESCRIBE ${tableName}`)
      return result.toArray()
    } catch (err) {
      console.error(`Failed to get schema for table ${tableName}:`, err)
      throw err
    }
  }

  /**
   * Reset database connection
   */
  function reset() {
    databaseStore.reset()
    error.value = null
    loading.value = false
    // Note: We keep dbInstance alive for reuse
  }

  return {
    // State
    loading,
    error,
    isLoaded,
    isInitializing,
    dbMetadata,

    // Methods
    initializeDuckDB,
    loadDatabase,
    query,
    queryToArray,
    queryToColumns,
    getTableSchema,
    reset
  }
}
