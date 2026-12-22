import { useEffect, useMemo, useRef, useState } from 'react'
import { documentsApi } from '../api/documents'
import { useResourceList } from '../hooks/useResourceList'
import { useAuth } from '../context/AuthContext'
import { ROLES } from '../lib/roles'
import PageHeader from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import Pagination from '../components/ui/Pagination'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Spinner from '../components/ui/Spinner'
import { SelectField } from '../components/ui/Field'

const DOCUMENT_TYPES = ['Invoice', 'Purchase Order', 'Shipment', 'Supplier Contract', 'Inventory Report', 'Forecast', 'Other']
const UPLOAD_STATUSES = ['Uploaded', 'Processing', 'Processed', 'Failed']

const STATUS_VARIANT = { Processed: 'teal', Processing: 'signal', Failed: 'brick', Uploaded: 'neutral' }

const CATEGORY_TABS = [
  { key: 'all', label: 'All' },
  { key: 'pdf', label: 'PDFs', fileExtension: ['.pdf'] },
  { key: 'excel', label: 'Excel', fileExtension: ['.xlsx', '.xls'] },
  { key: 'csv', label: 'CSV', fileExtension: ['.csv'] },
  { key: 'other', label: 'Others', excludeFileExtensions: ['.pdf', '.xlsx', '.xls', '.csv'] }
]

function PipelineStep({ label, done }) {
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] ${done ? 'text-teal' : 'text-ink-faint'}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${done ? 'bg-teal' : 'bg-line'}`} />
      {label}
    </span>
  )
}

export default function Documents() {
  const { hasRole } = useAuth()
  const canUpload = hasRole(ROLES.ADMIN, ROLES.SUPPLY_CHAIN_MANAGER, ROLES.PROCUREMENT_OFFICER, ROLES.WAREHOUSE_MANAGER)
  const canDelete = hasRole(ROLES.ADMIN)

  const [category, setCategory] = useState('all')
  const [typeFilter, setTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [uploaderFilter, setUploaderFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const activeCategory = CATEGORY_TABS.find((c) => c.key === category)

  const params = useMemo(() => {
    const p = {}
    if (typeFilter) p.documentType = typeFilter
    if (statusFilter) p.uploadStatus = statusFilter
    if (uploaderFilter) p.uploadedBy = uploaderFilter
    if (dateFrom) p.dateFrom = dateFrom
    if (dateTo) p.dateTo = dateTo
    if (activeCategory?.fileExtension) p.fileExtension = activeCategory.fileExtension.join(',')
    if (activeCategory?.excludeFileExtensions) p.excludeFileExtensions = activeCategory.excludeFileExtensions.join(',')
    return p
  }, [typeFilter, statusFilter, uploaderFilter, dateFrom, dateTo, activeCategory])

  const { items, pagination, loading, error, setPage, refresh } = useResourceList(documentsApi, 'documents', params)

  // Uploader options derived from the currently loaded page (avoids needing the admin-only /users endpoint)
  const uploaderOptions = useMemo(() => {
    const seen = new Map()
    items.forEach((doc) => {
      if (doc.uploadedBy?._id) seen.set(doc.uploadedBy._id, doc.uploadedBy.fullName)
    })
    return [...seen.entries()].map(([id, name]) => ({ value: id, label: name }))
  }, [items])

  const fileInputRef = useRef(null)
  const [documentType, setDocumentType] = useState('Invoice')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [viewing, setViewing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  async function handleFile(file) {
    if (!file) return
    setUploading(true)
    setUploadError('')
    try {
      await documentsApi.upload(file, documentType)
      refresh()
    } catch (err) {
      setUploadError(err.message)
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await documentsApi.remove(deleteTarget._id)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      setUploadError(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'originalFileName', header: 'File', render: (r) => <span className="font-medium text-ink">{r.originalFileName}</span> },
    { key: 'documentType', header: 'Type' },
    { key: 'uploadedBy', header: 'Uploaded By', render: (r) => r.uploadedBy?.fullName || '—' },
    {
      key: 'uploadStatus',
      header: 'Status',
      render: (r) => <Badge variant={STATUS_VARIANT[r.uploadStatus] || 'neutral'}>{r.uploadStatus}</Badge>
    },
    {
      key: 'pipeline',
      header: 'Pipeline',
      render: (r) => (
        <div className="flex flex-wrap gap-2.5">
          <PipelineStep label="Parsed" done={r.isParsed} />
          <PipelineStep label="Graph" done={r.isGraphProcessed} />
          <PipelineStep label="Embedded" done={r.isEmbedded} />
          <PipelineStep label="Indexed" done={r.isVectorIndexed} />
        </div>
      )
    },
    { key: 'createdAt', header: 'Date', render: (r) => new Date(r.createdAt).toLocaleDateString() },
    ...(canDelete
      ? [
          {
            key: 'actions',
            header: '',
            render: (r) => (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setDeleteTarget(r)
                }}
                className="text-xs font-medium text-brick hover:underline"
              >
                Delete
              </button>
            )
          }
        ]
      : [])
  ]

  return (
    <div>
      <PageHeader
        title="Documents"
        description="Company-wide knowledge base — every processed document is shared across authorized roles."
      />

      {canUpload && (
        <div className="mb-6">
          <div className="mb-2 flex items-center gap-3">
            <SelectField
              label=""
              className="w-56"
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              options={DOCUMENT_TYPES}
            />
          </div>
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragOver(false)
              handleFile(e.dataTransfer.files?.[0])
            }}
            onClick={() => !uploading && fileInputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors ${
              dragOver ? 'border-signal bg-signal-soft' : 'border-line bg-white hover:border-ink-faint'
            }`}
          >
            {uploading ? (
              <>
                <Spinner className="h-6 w-6" />
                <p className="text-sm font-medium text-ink">Processing document…</p>
                <p className="text-xs text-ink-soft">
                  Parsing, extracting entities, building the graph, and generating embeddings — this can take a
                  moment.
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-ink">Drop a file here, or click to browse</p>
                <p className="text-xs text-ink-soft">PDF, Word, Excel, CSV, or image — as {documentType}</p>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </div>
          {uploadError && <p className="mt-2 rounded-md bg-brick-soft px-3 py-2 text-sm text-brick">{uploadError}</p>}
        </div>
      )}

      {/* Category tabs */}
      <div className="mb-4 flex gap-1 border-b border-line">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setCategory(tab.key)}
            className={`border-b-2 px-3.5 py-2 text-sm font-medium transition-colors ${
              category === tab.key ? 'border-signal text-ink' : 'border-transparent text-ink-soft hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filter row */}
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SelectField
          label=""
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          options={[{ value: '', label: 'All Document Types' }, ...DOCUMENT_TYPES.map((t) => ({ value: t, label: t }))]}
        />
        <SelectField
          label=""
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[{ value: '', label: 'All Statuses' }, ...UPLOAD_STATUSES.map((s) => ({ value: s, label: s }))]}
        />
        <SelectField
          label=""
          value={uploaderFilter}
          onChange={(e) => setUploaderFilter(e.target.value)}
          options={[{ value: '', label: 'All Uploaders' }, ...uploaderOptions]}
        />
        <div className="flex gap-2">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-1/2 rounded-md border border-line bg-white px-2 py-2 text-xs outline-none focus:border-signal"
            title="From date"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-1/2 rounded-md border border-line bg-white px-2 py-2 text-xs outline-none focus:border-signal"
            title="To date"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={items}
        loading={loading}
        error={error}
        onRowClick={setViewing}
        emptyTitle="No documents found"
        emptyDescription={canUpload ? 'Upload a document above, or adjust your filters.' : 'None match these filters yet.'}
      />
      <Pagination pagination={pagination} onPageChange={setPage} />

      <Modal open={!!viewing} onClose={() => setViewing(null)} title={viewing?.originalFileName} width="max-w-2xl">
        {viewing && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              <Badge variant={STATUS_VARIANT[viewing.uploadStatus] || 'neutral'}>{viewing.uploadStatus}</Badge>
              <Badge>{viewing.documentType}</Badge>
              {viewing.parserUsed && <Badge variant="neutral">Parsed with {viewing.parserUsed}</Badge>}
            </div>

            <p className="text-xs text-ink-soft">
              Uploaded by {viewing.uploadedBy?.fullName || 'Unknown'} on{' '}
              {new Date(viewing.createdAt).toLocaleString()}
            </p>

            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-ink-faint">Pipeline</p>
              <div className="flex gap-4">
                <PipelineStep label="Parsed" done={viewing.isParsed} />
                <PipelineStep label="Graph built" done={viewing.isGraphProcessed} />
                <PipelineStep label="Embedded" done={viewing.isEmbedded} />
                <PipelineStep label="Vector indexed" done={viewing.isVectorIndexed} />
              </div>
            </div>

            {viewing.extractedEntities && Object.keys(viewing.extractedEntities).length > 0 && (
              <div>
                <p className="mb-1 text-xs font-medium uppercase tracking-wide text-ink-faint">Extracted Entities</p>
                <pre className="max-h-60 overflow-auto rounded-md bg-paper p-3 font-mono text-xs text-ink-soft">
                  {JSON.stringify(viewing.extractedEntities, null, 2)}
                </pre>
              </div>
            )}

            {viewing.extractedText && (
              <div>
                <p className="mb-1 text-xs font-medium uppercase tracking-wide text-ink-faint">Extracted Text</p>
                <p className="max-h-48 overflow-auto whitespace-pre-wrap rounded-md bg-paper p-3 text-xs text-ink-soft">
                  {viewing.extractedText.slice(0, 3000)}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title={`Delete ${deleteTarget?.originalFileName}?`}
        description="This removes the document and its indexed vectors. This can't be undone."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
