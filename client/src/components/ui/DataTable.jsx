import Spinner from './Spinner'
import EmptyState from './EmptyState'

export default function DataTable({ columns, rows, loading, error, rowKey = '_id', emptyTitle = 'Nothing here yet', emptyDescription, onRowClick }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-line bg-white py-16">
        <Spinner className="h-6 w-6" />
      </div>
    )
  }

  if (error) {
    return <p className="rounded-md bg-brick-soft px-4 py-3 text-sm text-brick">{error}</p>
  }

  if (!rows || rows.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />
  }

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-line bg-paper text-left text-xs uppercase tracking-wide text-ink-faint">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className="whitespace-nowrap px-4 py-2.5 font-medium">
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row[rowKey]}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`border-b border-line last:border-0 transition-colors ${onRowClick ? 'cursor-pointer hover:bg-paper' : ''}`}
              >
                {columns.map((col) => (
                  <td key={col.key} className="whitespace-nowrap px-4 py-2.5">
                    {col.render ? col.render(row) : (row[col.key] ?? '—')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
