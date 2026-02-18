import { ref, reactive } from 'vue'

export function useAgGrid(options = {}) {
  const gridApi = ref(null)
  const columnApi = ref(null)

  // Default grid options
  const defaultOptions = {
    // Use legacy CSS-based themes (compatible with ag-grid.css and ag-theme-alpine.css)
    theme: 'legacy',

    // Pagination
    pagination: true,
    paginationPageSize: 50,
    paginationPageSizeSelector: [20, 50, 100, 200],

    // Row selection (v35+ object format)
    rowSelection: {
      mode: 'multiRow',
    },

    // Auto-size columns
    autoSizeStrategy: {
      type: 'fitCellContents'
    },

    // Default column definition (v35+ controls sorting, filtering, resizing here)
    defaultColDef: {
      sortable: true,
      filter: true,
      resizable: true,
      minWidth: 100,
    },

    // Loading overlay
    loadingOverlayComponent: null,
    noRowsOverlayComponent: null,

    // Animation
    animateRows: true,
  }

  // Merge default options with user options
  // NOTE: Don't use reactive() - ag-Grid doesn't support Vue proxies
  const gridOptions = {
    ...defaultOptions,
    ...options,

    // Grid ready callback
    onGridReady: (params) => {
      gridApi.value = params.api
      columnApi.value = params.columnApi

      // Auto-size all columns
      params.api.autoSizeAllColumns()

      // Call user's onGridReady if provided
      if (options.onGridReady) {
        options.onGridReady(params)
      }
    }
  }

  /**
   * Update grid data
   */
  function setRowData(data) {
    if (gridApi.value) {
      gridApi.value.setGridOption('rowData', data)
    }
  }

  /**
   * Update column definitions
   */
  function setColumnDefs(columnDefs) {
    if (gridApi.value) {
      gridApi.value.setGridOption('columnDefs', columnDefs)
    }
  }

  /**
   * Apply quick filter (search)
   */
  function updateQuickFilter(searchText) {
    if (gridApi.value) {
      gridApi.value.setGridOption('quickFilterText', searchText)
    }
  }

  /**
   * Export to CSV
   */
  function exportToCsv(filename = 'export.csv') {
    if (gridApi.value) {
      gridApi.value.exportDataAsCsv({
        fileName: filename
      })
    }
  }

  /**
   * Auto-size all columns
   */
  function autoSizeAllColumns() {
    if (gridApi.value) {
      gridApi.value.autoSizeAllColumns()
    }
  }

  /**
   * Get selected rows
   */
  function getSelectedRows() {
    if (gridApi.value) {
      return gridApi.value.getSelectedRows()
    }
    return []
  }

  /**
   * Clear selection
   */
  function deselectAll() {
    if (gridApi.value) {
      gridApi.value.deselectAll()
    }
  }

  /**
   * Refresh cells
   */
  function refreshCells() {
    if (gridApi.value) {
      gridApi.value.refreshCells()
    }
  }

  /**
   * Generate column definitions from data
   */
  function generateColumnDefs(data) {
    if (!data || data.length === 0) {
      return []
    }

    const firstRow = data[0]
    const columns = Object.keys(firstRow).map(key => {
      const value = firstRow[key]
      const colDef = {
        field: key,
        headerName: key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, ' '),
        filter: true,
        sortable: true,
        resizable: true,
      }

      // Check if this looks like a currency column
      const isCurrencyColumn = /amount|total|price|revenue|cost|sales/i.test(key)

      // Check if this looks like a numeric column
      const isNumeric = typeof value === 'number' ||
                       (typeof value === 'string' && !isNaN(parseFloat(value)) && isFinite(value))

      // Add value formatter based on data type
      if (value !== null && value !== undefined) {
        if (isNumeric) {
          // Format numbers (including numeric strings)
          colDef.valueFormatter = (params) => {
            if (params.value == null || params.value === '') return ''

            let cleanValue = params.value

            // Clean up string values - remove quotes, escape characters, etc.
            if (typeof cleanValue === 'string') {
              // Remove escaped quotes and other escape characters
              cleanValue = cleanValue.replace(/\\"/g, '').replace(/^"|"$/g, '').trim()
              cleanValue = parseFloat(cleanValue)
            }

            if (isNaN(cleanValue)) return params.value

            // Format as currency if it's a currency column
            if (isCurrencyColumn) {
              return '$' + cleanValue.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })
            }

            // Otherwise format based on decimal places
            if (cleanValue % 1 !== 0) {
              return cleanValue.toFixed(2)
            }
            return cleanValue.toLocaleString()
          }
        } else if (value instanceof Date || /date|time/i.test(key)) {
          // Format dates
          colDef.valueFormatter = (params) => {
            if (params.value == null) return ''
            const dateValue = params.value instanceof Date ? params.value : new Date(params.value)
            return dateValue.toLocaleDateString()
          }
        } else if (typeof value === 'object') {
          // Handle objects by converting to JSON string
          colDef.valueFormatter = (params) => {
            if (params.value == null) return ''
            return JSON.stringify(params.value)
          }
        }
      }

      return colDef
    })

    return columns
  }

  /**
   * Format value based on type
   */
  function autoFormatValue(params) {
    const value = params.value

    if (value == null) {
      return ''
    }

    // Check if it's a date
    if (value instanceof Date) {
      return value.toLocaleDateString()
    }

    // Check if it's a number
    if (typeof value === 'number') {
      // If it looks like currency (has decimal places)
      if (value % 1 !== 0) {
        return value.toFixed(2)
      }
      return value.toLocaleString()
    }

    return value
  }

  return {
    gridOptions,
    gridApi,
    columnApi,
    setRowData,
    setColumnDefs,
    updateQuickFilter,
    exportToCsv,
    autoSizeAllColumns,
    getSelectedRows,
    deselectAll,
    refreshCells,
    generateColumnDefs,
    autoFormatValue
  }
}
