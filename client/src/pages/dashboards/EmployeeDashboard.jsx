import { useEffect, useState } from 'react'
import { dashboardApi } from '../../api/dashboard'
import { useAuth } from '../../context/AuthContext'
import StatCard from '../../components/ui/StatCard'
import Panel from '../../components/dashboard/Panel'
import ActivityFeed from '../../components/dashboard/ActivityFeed'
import { DashboardSkeleton } from '../../components/ui/Skeleton'

export default function EmployeeDashboard() {
  const { user } = useAuth()
  const [overview, setOverview] = useState(null)
  const [inventory, setInventory] = useState(null)

  useEffect(() => {
    dashboardApi.overview().then(setOverview).catch(() => {})
    dashboardApi.inventory().then(setInventory).catch(() => {})
  }, [])

  if (!overview || !inventory) {
    return <DashboardSkeleton />
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="font-display text-lg font-semibold text-ink">Welcome, {user?.fullName}</p>
        <p className="text-sm text-ink-soft">Here's what's happening today.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Products" value={overview.products} icon="box" tone="teal" />
        <StatCard label="Inventory Records" value={inventory.totalInventoryItems} icon="stack" tone="ink" />
        <StatCard label="Low Stock Items" value={inventory.lowStockItems} tone="brick" icon="stack" />
        <StatCard label="Shipments" value={overview.shipments} icon="ship" tone="signal" />
      </div>

      <Panel title="Recent Updates">
        <ActivityFeed limit={6} />
      </Panel>
    </div>
  )
}
