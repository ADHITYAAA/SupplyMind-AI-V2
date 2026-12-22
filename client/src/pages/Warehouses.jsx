import { useState } from 'react'
import { warehousesApi } from '../api/warehouses'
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

const EDIT_ROLES = [ROLES.ADMIN, ROLES.WAREHOUSE_MANAGER]
const UNITS = ['Piece', 'Kg', 'Litre', 'Pallet', 'Ton']

const EMPTY_FORM = {
  warehouseName: '',
  warehouseCode: '',
  description: '',
  street: '',
  city: '',
  state: '',
  country: '',
  capacityMaximum: '',
  capacityUnit: 'Pallet',
  status: 'Active'
}

function toForm(w) {
  return {
    warehouseName: w.warehouseName || '',
    warehouseCode: w.warehouseCode || '',
    description: w.description || '',
    street: w.address?.street || '',
    city: w.address?.city || '',
    state: w.address?.state || '',
    country: w.address?.country || '',
    capacityMaximum: w.capacity?.maximum ?? '',
    capacityUnit: w.capacity?.unit || 'Pallet',
    status: w.status || 'Active'
  }
}

function toPayload(form) {
  return {
    warehouseName: form.warehouseName,
    warehouseCode: form.warehouseCode,
    description: form.description,
    status: form.status,
    address: { street: form.street, city: form.city, state: form.state, country: form.country },
    capacity: { maximum: Number(form.capacityMaximum) || 0, unit: form.capacityUnit }
  }
}

export default function Warehouses() {
  const { hasRole } = useAuth()
  const canEdit = hasRole(...EDIT_ROLES)
  const canDelete = hasRole(ROLES.ADMIN)

  const { items, pagination, loading, error, setPage, refresh } = useResourceList(warehousesApi, 'warehouses')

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

  function openEdit(warehouse) {
    if (!canEdit) return
    setEditing(warehouse)
    setForm(toForm(warehouse))
    setFormError('')
    setModalOpen(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      const payload = toPayload(form)
      if (editing) {
        await warehousesApi.update(editing._id, payload)
      } else {
        await warehousesApi.create(payload)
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
      await warehousesApi.remove(deleteTarget._id)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'warehouseName', header: 'Warehouse', render: (r) => <span className="font-medium text-ink">{r.warehouseName}</span> },
    { key: 'warehouseCode', header: 'Code', render: (r) => <span className="font-mono text-xs text-ink-soft">{r.warehouseCode}</span> },
    { key: 'city', header: 'City', render: (r) => r.address?.city || '—' },
    {
      key: 'capacity',
      header: 'Capacity',
      render: (r) => (r.capacity ? `${r.capacity.current ?? 0} / ${r.capacity.maximum ?? 0} ${r.capacity.unit || ''}` : '—')
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <Badge variant={r.status === 'Active' ? 'teal' : 'neutral'}>{r.status}</Badge>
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
        title="Warehouses"
        description="Physical storage locations across your network."
        actions={canEdit && <Button onClick={openCreate}>Add Warehouse</Button>}
      />

      <DataTable
        columns={columns}
        rows={items}
        loading={loading}
        error={error}
        onRowClick={canEdit ? openEdit : undefined}
        emptyTitle="No warehouses yet"
        emptyDescription={canEdit ? 'Add your first warehouse to get started.' : 'None have been added yet.'}
      />
      <Pagination pagination={pagination} onPageChange={setPage} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Warehouse' : 'Add Warehouse'}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <TextField
              label="Warehouse name"
              required
              value={form.warehouseName}
              onChange={(e) => setForm((f) => ({ ...f, warehouseName: e.target.value }))}
            />
            <TextField
              label="Warehouse code"
              required
              value={form.warehouseCode}
              onChange={(e) => setForm((f) => ({ ...f, warehouseCode: e.target.value }))}
            />
          </div>

          <TextField
            label="Description"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />

          <div className="grid grid-cols-2 gap-4">
            <TextField label="Street" value={form.street} onChange={(e) => setForm((f) => ({ ...f, street: e.target.value }))} />
            <TextField label="City" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <TextField label="State" value={form.state} onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))} />
            <TextField label="Country" value={form.country} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))} />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <TextField
              label="Max capacity"
              type="number"
              className="col-span-2"
              value={form.capacityMaximum}
              onChange={(e) => setForm((f) => ({ ...f, capacityMaximum: e.target.value }))}
            />
            <SelectField
              label="Unit"
              value={form.capacityUnit}
              onChange={(e) => setForm((f) => ({ ...f, capacityUnit: e.target.value }))}
              options={UNITS}
            />
          </div>

          <SelectField
            label="Status"
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            options={['Active', 'Inactive']}
          />

          {formError && <p className="rounded-md bg-brick-soft px-3 py-2 text-sm text-brick">{formError}</p>}

          <div className="mt-1 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="signal" disabled={saving}>
              {editing ? 'Save changes' : 'Add warehouse'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title={`Delete ${deleteTarget?.warehouseName}?`}
        description="This can't be undone."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
