import { useEffect, useState } from 'react'
import { dashboardApi } from '../../api/dashboard'
import { purchaseOrdersApi } from '../../api/purchaseOrders'
import StatCard from '../../components/ui/StatCard'
import Panel from '../../components/dashboard/Panel'
import DonutChart from '../../components/charts/DonutChart'
import DonutLegend from '../../components/charts/DonutLegend'
import Badge from '../../components/ui/Badge'
import { DashboardSkeleton } from '../../components/ui/Skeleton'

const STATUS_VARIANT = { Approved: 'teal', Completed: 'teal', Ordered: 'teal', Cancelled: 'brick', 'Pending Approval': 'signal' }

export default function ProcurementDashboard() {
  const [suppliers, setSuppliers] = useState(null)
  const [procurement, setProcurement] = useState(null)
  const [finance, setFinance] = useState(null)
  const [recentPOs, setRecentPOs] = useState(null)

  useEffect(() => {
    dashboardApi.suppliers().then(setSuppliers).catch(() => {})
    dashboardApi.procurement().then(setProcurement).catch(() => {})
    dashboardApi.finance().then(setFinance).catch(() => {})
    purchaseOrdersApi.list({ limit: 5 }).then((res) => setRecentPOs(res.purchaseOrders)).catch(() => setRecentPOs([]))
  }, [])

  if (!suppliers || !procurement || !finance || !recentPOs) {
    return <DashboardSkeleton />
  }

  const supplierStatusData = [
    { name: 'Active', value: suppliers.activeSuppliers },
    { name: 'Inactive', value: suppliers.inactiveSuppliers }
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Suppliers" value={suppliers.totalSuppliers} icon="truck" tone="signal" />
        <StatCard label="Active POs" value={procurement.approvedPurchaseOrders} tone="teal" icon="file" />
        <StatCard label="Pending Approvals" value={procurement.pendingPurchaseOrders} tone="signal" icon="file" />
        <StatCard
          label="Total Invoice Value"
          icon="receipt"
          value={new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(finance.totalInvoiceAmount || 0)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Recent Purchase Orders">
          {recentPOs.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-soft">No purchase orders yet.</p>
          ) : (
            <div className="flex flex-col divide-y divide-line">
              {recentPOs.map((po) => (
                <div key={po._id} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
                  <div>
                    <p className="font-mono text-xs font-medium text-ink">{po.poNumber}</p>
                    <p className="text-xs text-ink-soft">{po.supplier?.supplierName || '—'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-ink">${(po.totalAmount ?? 0).toLocaleString()}</p>
                    <Badge variant={STATUS_VARIANT[po.status] || 'neutral'} className="mt-1">
                      {po.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Supplier Status">
          <DonutChart data={supplierStatusData} colors={['#0F6B66', '#98A2B3']} />
          <DonutLegend data={supplierStatusData} colors={['#0F6B66', '#98A2B3']} />
        </Panel>
      </div>
    </div>
  )
}
