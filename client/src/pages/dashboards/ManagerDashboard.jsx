import { useEffect, useState } from 'react'
import { dashboardApi } from '../../api/dashboard'
import { shipmentsApi } from '../../api/shipments'
import { purchaseOrdersApi } from '../../api/purchaseOrders'
import { suppliersApi } from '../../api/suppliers'
import { productsApi } from '../../api/products'
import { groupByMonth, topByField } from '../../lib/aggregate'
import { useMonthlyDelta } from '../../hooks/useMonthlyDelta'
import StatCard from '../../components/ui/StatCard'
import Panel from '../../components/dashboard/Panel'
import TrendChart from '../../components/charts/TrendChart'
import BarChartHorizontal from '../../components/charts/BarChartHorizontal'
import { DashboardSkeleton } from '../../components/ui/Skeleton'

export default function ManagerDashboard() {
  const [overview, setOverview] = useState(null)
  const [procurement, setProcurement] = useState(null)
  const [shipmentTrend, setShipmentTrend] = useState(null)
  const [topSuppliers, setTopSuppliers] = useState(null)

  const supplierDelta = useMonthlyDelta(() => suppliersApi.list({ limit: 500 }).then((r) => r.suppliers))
  const productDelta = useMonthlyDelta(() => productsApi.list({ limit: 500 }).then((r) => r.products))
  const shipmentDelta = useMonthlyDelta(() => shipmentsApi.list({ limit: 500 }).then((r) => r.shipments))

  useEffect(() => {
    dashboardApi.overview().then(setOverview).catch(() => {})
    dashboardApi.procurement().then(setProcurement).catch(() => {})

    shipmentsApi
      .list({ limit: 200 })
      .then((res) => setShipmentTrend(groupByMonth(res.shipments, 'shipmentDate')))
      .catch(() => setShipmentTrend([]))

    purchaseOrdersApi
      .list({ limit: 200 })
      .then((res) =>
        setTopSuppliers(topByField(res.purchaseOrders, (po) => po.supplier?.supplierName, 5))
      )
      .catch(() => setTopSuppliers([]))
  }, [])

  if (!overview || !procurement || !shipmentTrend || !topSuppliers) {
    return <DashboardSkeleton />
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Total Suppliers" value={overview.suppliers} delta={supplierDelta} icon="truck" tone="signal" />
        <StatCard label="Total Products" value={overview.products} delta={productDelta} icon="box" tone="teal" />
        <StatCard label="Total Shipments" value={overview.shipments} delta={shipmentDelta} icon="ship" tone="ink" />
        <StatCard label="Delivered Shipments" value={procurement.deliveredShipments} tone="teal" icon="ship" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Shipment Trends (last 6 months)">
          {shipmentTrend.every((d) => d.value === 0) ? (
            <p className="py-8 text-center text-sm text-ink-soft">
              No shipment dates recorded yet in this window.
            </p>
          ) : (
            <TrendChart data={shipmentTrend} color="#E8871E" />
          )}
        </Panel>

        <Panel title="Top Suppliers by Orders">
          {topSuppliers.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-soft">No purchase orders yet.</p>
          ) : (
            <BarChartHorizontal data={topSuppliers} color="#0F6B66" />
          )}
        </Panel>
      </div>
    </div>
  )
}
