import { useEffect, useState } from 'react'
import { dashboardApi } from '../../api/dashboard'
import { warehousesApi } from '../../api/warehouses'
import { inventoriesApi } from '../../api/inventories'
import { shipmentsApi } from '../../api/shipments'
import StatCard from '../../components/ui/StatCard'
import Panel from '../../components/dashboard/Panel'
import BarChartHorizontal from '../../components/charts/BarChartHorizontal'
import Badge from '../../components/ui/Badge'
import { DashboardSkeleton } from '../../components/ui/Skeleton'

export default function WarehouseDashboard() {
  const [inventory, setInventory] = useState(null)
  const [warehouseSummary, setWarehouseSummary] = useState(null)
  const [utilization, setUtilization] = useState(null)
  const [alerts, setAlerts] = useState(null)
  const [inboundCount, setInboundCount] = useState(null)

  useEffect(() => {
    dashboardApi.inventory().then(setInventory).catch(() => {})
    dashboardApi.warehouse().then(setWarehouseSummary).catch(() => {})

    warehousesApi
      .list({ limit: 100 })
      .then((res) =>
        setUtilization(
          res.warehouses.map((w) => ({
            label: w.warehouseName,
            value: w.capacity?.maximum ? Math.round(((w.capacity.current || 0) / w.capacity.maximum) * 100) : 0
          }))
        )
      )
      .catch(() => setUtilization([]))

    inventoriesApi
      .list({ stockStatus: 'Low Stock', limit: 5 })
      .then((res) => setAlerts(res.inventories))
      .catch(() => setAlerts([]))

    shipmentsApi
      .list({ status: 'In Transit', limit: 1 })
      .then((res) => setInboundCount(res.pagination?.total ?? res.shipments.length))
      .catch(() => setInboundCount(0))
  }, [])

  if (!inventory || !warehouseSummary || !utilization || !alerts || inboundCount === null) {
    return <DashboardSkeleton />
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Warehouses" value={warehouseSummary.warehouses} icon="warehouse" tone="signal" />
        <StatCard label="Total Stock" value={inventory.totalStock} icon="stack" tone="ink" />
        <StatCard label="Low Stock Items" value={inventory.lowStockItems} tone="brick" icon="stack" />
        <StatCard label="Inbound Shipments" value={inboundCount} tone="signal" icon="ship" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Warehouse Utilization">
          {utilization.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-soft">No warehouses yet.</p>
          ) : (
            <BarChartHorizontal data={utilization} dataKey="value" color="#17233F" />
          )}
        </Panel>

        <Panel title="Inventory Alerts">
          {alerts.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-soft">No low-stock items right now.</p>
          ) : (
            <div className="flex flex-col divide-y divide-line">
              {alerts.map((a) => (
                <div key={a._id} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
                  <div>
                    <p className="text-sm text-ink">{a.product?.productName || '—'}</p>
                    <p className="text-xs text-ink-soft">{a.warehouse?.warehouseName || '—'}</p>
                  </div>
                  <Badge variant="brick">{a.currentStock} left</Badge>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  )
}
