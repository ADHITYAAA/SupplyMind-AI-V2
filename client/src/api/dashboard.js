import client from './client'

export const dashboardApi = {
  overview: () => client.get('/dashboard/overview').then((res) => res.data),
  inventory: () => client.get('/dashboard/inventory').then((res) => res.data),
  procurement: () => client.get('/dashboard/procurement').then((res) => res.data),
  warehouse: () => client.get('/dashboard/warehouse').then((res) => res.data),
  suppliers: () => client.get('/dashboard/suppliers').then((res) => res.data),
  finance: () => client.get('/dashboard/finance').then((res) => res.data)
}
