import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('../views/Dashboard.vue'),
    meta: { title: 'Dashboard' }
  },
  {
    path: '/tables/sales',
    name: 'SalesTable',
    component: () => import('../views/SalesTable.vue'),
    meta: { title: 'Sales Transactions', category: 'Tables' }
  },
  {
    path: '/tables/products',
    name: 'ProductsTable',
    component: () => import('../views/ProductsTable.vue'),
    meta: { title: 'Products', category: 'Tables' }
  },
  {
    path: '/tables/customers',
    name: 'CustomersTable',
    component: () => import('../views/CustomersTable.vue'),
    meta: { title: 'Customers', category: 'Tables' }
  },
  {
    path: '/charts/revenue',
    name: 'RevenueChart',
    component: () => import('../views/RevenueChart.vue'),
    meta: { title: 'Revenue Trend', category: 'Charts' }
  },
  {
    path: '/charts/sales-category',
    name: 'SalesByCategoryChart',
    component: () => import('../views/SalesByCategoryChart.vue'),
    meta: { title: 'Sales by Category', category: 'Charts' }
  },
  {
    path: '/charts/top-products',
    name: 'TopProductsChart',
    component: () => import('../views/TopProductsChart.vue'),
    meta: { title: 'Top Products', category: 'Charts' }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
