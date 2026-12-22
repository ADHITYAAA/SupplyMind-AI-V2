import { useState } from 'react'
import { suppliersApi } from '../api/suppliers'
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
import { TextField, SelectField } from '../components/ui/Field'

const EDIT_ROLES = [ROLES.ADMIN, ROLES.SUPPLY_CHAIN_MANAGER, ROLES.PROCUREMENT_OFFICER]

const EMPTY_FORM = {
  supplierName: '',
  supplierCode: '',
  companyName: '',
  email: '',
  phone: '',
  category: 'General',
  status: 'Active'
}

export default function Suppliers() {
  const { hasRole } = useAuth()
  const canEdit = hasRole(...EDIT_ROLES)
  const canDelete = hasRole(ROLES.ADMIN)

  const { items, pagination, loading, error, setPage, refresh } = useResourceList(
    suppliersApi,
    'suppliers'
  )

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  function openCreate() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setModalOpen(true)
  }

  function openEdit(supplier) {
    if (!canEdit) return
    setEditing(supplier)
    setForm({
      supplierName: supplier.supplierName || '',
      supplierCode: supplier.supplierCode || '',
      companyName: supplier.companyName || '',
      email: supplier.email || '',
      phone: supplier.phone || '',
      category: supplier.category || 'General',
      status: supplier.status || 'Active'
    })
    setFormError('')
    setModalOpen(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      if (editing) {
        await suppliersApi.update(editing._id, form)
      } else {
        await suppliersApi.create(form)
      }
      setModalOpen(false)
      refresh()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await suppliersApi.remove(deleteTarget._id)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'supplierName', header: 'Supplier', render: (r) => <span className="font-medium text-ink">{r.supplierName}</span> },
    { key: 'supplierCode', header: 'Code', render: (r) => <span className="font-mono text-xs text-ink-soft">{r.supplierCode}</span> },
    { key: 'category', header: 'Category' },
    { key: 'email', header: 'Email', render: (r) => <span className="text-ink-soft">{r.email || '—'}</span> },
    {
      key: 'contract',
      header: 'Contract',
      render: (r) =>
        r.contractTerms?.paymentTerms ? (
          <Badge variant="teal">On File</Badge>
        ) : (
          <span className="text-xs text-ink-faint">—</span>
        )
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <Badge variant={r.status === 'Active' ? 'teal' : r.status === 'Blocked' ? 'brick' : 'neutral'}>
          {r.status}
        </Badge>
      )
    },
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
        title="Suppliers"
        description="Companies you purchase materials and goods from."
        actions={canEdit && <Button onClick={openCreate}>Add Supplier</Button>}
      />

      <DataTable
        columns={columns}
        rows={items}
        loading={loading}
        error={error}
        onRowClick={canEdit ? openEdit : undefined}
        emptyTitle="No suppliers yet"
        emptyDescription={canEdit ? 'Add your first supplier to get started.' : 'None have been added yet.'}
      />
      <Pagination pagination={pagination} onPageChange={setPage} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Supplier' : 'Add Supplier'}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <TextField
            label="Supplier name"
            required
            value={form.supplierName}
            onChange={(e) => setForm((f) => ({ ...f, supplierName: e.target.value }))}
          />
          <div className="grid grid-cols-2 gap-4">
            <TextField
              label="Supplier code"
              required
              value={form.supplierCode}
              onChange={(e) => setForm((f) => ({ ...f, supplierCode: e.target.value }))}
            />
            <TextField
              label="Company name"
              value={form.companyName}
              onChange={(e) => setForm((f) => ({ ...f, companyName: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <TextField
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
            <TextField
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <TextField
              label="Category"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            />
            <SelectField
              label="Status"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
              options={['Active', 'Inactive', 'Blocked']}
            />
          </div>

          {editing?.contractTerms?.paymentTerms && (
            <div className="rounded-md border border-line bg-paper p-3.5">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">
                Contract Terms <span className="font-normal normal-case text-ink-faint">(from an uploaded document — read only)</span>
              </p>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
                {editing.contractTerms.product && (
                  <>
                    <dt className="text-ink-soft">Product</dt>
                    <dd className="text-ink">{editing.contractTerms.product}</dd>
                  </>
                )}
                <dt className="text-ink-soft">Payment terms</dt>
                <dd className="text-ink">{editing.contractTerms.paymentTerms}</dd>
                {editing.contractTerms.deliveryPeriod && (
                  <>
                    <dt className="text-ink-soft">Delivery period</dt>
                    <dd className="text-ink">{editing.contractTerms.deliveryPeriod}</dd>
                  </>
                )}
                {editing.contractTerms.penaltyClause && (
                  <>
                    <dt className="text-ink-soft">Penalty clause</dt>
                    <dd className="text-ink">{editing.contractTerms.penaltyClause}</dd>
                  </>
                )}
                {editing.contractTerms.startDate && (
                  <>
                    <dt className="text-ink-soft">Contract period</dt>
                    <dd className="text-ink">
                      {new Date(editing.contractTerms.startDate).toLocaleDateString()}
                      {editing.contractTerms.endDate && ` – ${new Date(editing.contractTerms.endDate).toLocaleDateString()}`}
                    </dd>
                  </>
                )}
              </dl>
            </div>
          )}

          {formError && <p className="rounded-md bg-brick-soft px-3 py-2 text-sm text-brick">{formError}</p>}

          <div className="mt-1 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="signal" disabled={saving}>
              {editing ? 'Save changes' : 'Add supplier'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title={`Delete ${deleteTarget?.supplierName}?`}
        description="This can't be undone."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
