import { useEffect, useState } from 'react'
import { reportsApi } from '../api/reports'
import { invoicesApi } from '../api/invoices'
import { sumByMonth } from '../lib/aggregate'
import PageHeader from '../components/ui/PageHeader'
import Panel from '../components/dashboard/Panel'
import TrendChart from '../components/charts/TrendChart'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'

const REPORTS = [
  { type: 'inventory', title: 'Inventory Report', description: 'Every product, its warehouse, stock levels, and reorder status.' },
  { type: 'procurement', title: 'Procurement Report', description: 'All purchase orders with supplier, status, and totals.' },
  { type: 'supplier', title: 'Supplier Report', description: 'Your full supplier directory with contact details and status.' }
]

export default function Reports() {
  const [downloading, setDownloading] = useState(null)
  const [spendTrend, setSpendTrend] = useState(null)

  useEffect(() => {
    invoicesApi
      .list({ limit: 200 })
      .then((res) => setSpendTrend(sumByMonth(res.invoices, 'invoiceDate', 'totalAmount')))
      .catch(() => setSpendTrend([]))
  }, [])

  async function handleDownload(type, format) {
    setDownloading(`${type}-${format}`)
    try {
      await reportsApi.download(type, format)
    } catch (err) {
      alert(err.message)
    } finally {
      setDownloading(null)
    }
  }

  return (
    <div>
      <PageHeader title="Reports" description="Export operational data as a formatted PDF or Excel workbook." />

      <Panel title="Monthly Spend (last 6 months, from invoice totals)" className="mb-6">
        {spendTrend === null ? (
          <div className="flex justify-center py-10">
            <Spinner />
          </div>
        ) : spendTrend.every((d) => d.value === 0) ? (
          <p className="py-8 text-center text-sm text-ink-soft">No invoice dates recorded yet in this window.</p>
        ) : (
          <TrendChart data={spendTrend} color="#0F6B66" />
        )}
      </Panel>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {REPORTS.map((report) => (
          <div key={report.type} className="rounded-lg border border-line bg-white p-5">
            <p className="font-display text-base font-semibold text-ink">{report.title}</p>
            <p className="mt-1 text-sm text-ink-soft">{report.description}</p>
            <div className="mt-4 flex gap-2">
              <Button
                variant="ghost"
                className="flex-1"
                disabled={!!downloading}
                onClick={() => handleDownload(report.type, 'pdf')}
              >
                {downloading === `${report.type}-pdf` ? <Spinner /> : 'PDF'}
              </Button>
              <Button
                variant="ghost"
                className="flex-1"
                disabled={!!downloading}
                onClick={() => handleDownload(report.type, 'excel')}
              >
                {downloading === `${report.type}-excel` ? <Spinner /> : 'Excel'}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
