import Button from './Button'

export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null
  return (
    <div className="mt-4 flex items-center justify-between text-sm text-ink-soft">
      <p>
        Page {pagination.page} of {pagination.totalPages} · {pagination.total} total
      </p>
      <div className="flex gap-2">
        <Button variant="ghost" disabled={!pagination.hasPreviousPage} onClick={() => onPageChange(pagination.previousPage)}>
          Previous
        </Button>
        <Button variant="ghost" disabled={!pagination.hasNextPage} onClick={() => onPageChange(pagination.nextPage)}>
          Next
        </Button>
      </div>
    </div>
  )
}
