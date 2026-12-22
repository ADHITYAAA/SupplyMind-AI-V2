import { useEffect, useState } from 'react'
import { dashboardApi } from '../../api/dashboard'
import { suppliersApi } from '../../api/suppliers'
import { productsApi } from '../../api/products'
import { purchaseOrdersApi } from '../../api/purchaseOrders'
import { useMonthlyDelta } from '../../hooks/useMonthlyDelta'
import StatCard from '../../components/ui/StatCard'
import Panel from '../../components/dashboard/Panel'
import ActivityFeed from '../../components/dashboard/ActivityFeed'
import DonutChart from '../../components/charts/DonutChart'
import DonutLegend from '../../components/charts/DonutLegend'
import { DashboardSkeleton } from '../../components/ui/Skeleton'

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null)
  const [inventory, setInventory] = useState(null)
  const [procurement, setProcurement] = useState(null)

  const supplierDelta = useMonthlyDelta(() => suppliersApi.list({ limit: 500 }).then((r) => r.suppliers))
  const productDelta = useMonthlyDelta(() => productsApi.list({ limit: 500 }).then((r) => r.products))
  const poDelta = useMonthlyDelta(() => purchaseOrdersApi.list({ limit: 500 }).then((r) => r.purchaseOrders))

  useEffect(() => {
    dashboardApi.overview().then(setOverview).catch(() => {})
    dashboardApi.inventory().then(setInventory).catch(() => {})
    dashboardApi.procurement().then(setProcurement).catch(() => {})
  }, [])

  if (!overview || !inventory || !procurement) {
    return <DashboardSkeleton />
  }

  const inventoryDonutData = [
    { name: 'In Stock', value: inventory.inStockItems },
    { name: 'Low Stock', value: inventory.lowStockItems },
    { name: 'Out Of Stock', value: inventory.outOfStockItems }
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Suppliers" value={overview.suppliers} delta={supplierDelta} icon="truck" tone="signal" />
        <StatCard label="Products" value={overview.products} delta={productDelta} icon="box" tone="teal" />
        <StatCard label="Warehouses" value={overview.warehouses} icon="warehouse" tone="ink" />
        <StatCard label="Active POs" value={procurement.approvedPurchaseOrders} tone="teal" delta={poDelta} icon="file" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Inventory Status">
          <DonutChart data={inventoryDonutData} colors={['#0F6B66', '#E8871E', '#C0392B']} />
          <DonutLegend data={inventoryDonutData} colors={['#0F6B66', '#E8871E', '#C0392B']} />
        </Panel>

        <Panel title="Recent Activity">
          <ActivityFeed limit={6} />
        </Panel>
      </div>
    </div>
  )
}
