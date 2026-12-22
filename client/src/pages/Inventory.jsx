import { useEffect, useState } from 'react'
import { inventoriesApi } from '../api/inventories'
import { productsApi } from '../api/products'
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

const EMPTY_FORM = {
  product: '',
  warehouse: '',
  currentStock: '',
  reservedStock: '0',
  reorderLevel: '20',
  safetyStock: '10',
  maximumStock: '1000'
}

const STOCK_VARIANT = {
  'In Stock': 'teal',
  'Low Stock': 'signal',
  'Out Of Stock': 'brick'
}

export default function Inventory() {
  const { hasRole } = useAuth()
  const canEdit = hasRole(...EDIT_ROLES)
  const canDelete = hasRole(ROLES.ADMIN)

  const { items, pagination, loading, error, setPage, refresh } = useResourceList(inventoriesApi, 'inventories')
  const [products, setProducts] = useState([])
  const [warehouses, setWarehouses] = useState([])

  useEffect(() => {
    productsApi.list({ limit: 200 }).then((res) => setProducts(res.products)).catch(() => {})
    warehousesApi.list({ limit: 100 }).then((res) => setWarehouses(res.warehouses)).catch(() => {})
  }, [])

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

  function openEdit(record) {
    if (!canEdit) return
    setEditing(record)
    setForm({
      product: record.product?._id || record.product || '',
      warehouse: record.warehouse?._id || record.warehouse || '',
      currentStock: record.currentStock ?? '',
      reservedStock: record.reservedStock ?? '0',
      reorderLevel: record.reorderLevel ?? '20',
      safetyStock: record.safetyStock ?? '10',
      maximumStock: record.maximumStock ?? '1000'
    })
    setFormError('')
    setModalOpen(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      const payload = {
        product: form.product,
        warehouse: form.warehouse,
        currentStock: Number(form.currentStock) || 0,
        reservedStock: Number(form.reservedStock) || 0,
        reorderLevel: Number(form.reorderLevel) || 0,
        safetyStock: Number(form.safetyStock) || 0,
        maximumStock: Number(form.maximumStock) || 0
      }
      if (editing) {
        await inventoriesApi.update(editing._id, payload)
      } else {
        await inventoriesApi.create(payload)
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
      await inventoriesApi.remove(deleteTarget._id)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'product', header: 'Product', render: (r) => <span className="font-medium text-ink">{r.product?.productName || '—'}</span> },
    { key: 'warehouse', header: 'Warehouse', render: (r) => r.warehouse?.warehouseName || '—' },
    { key: 'currentStock', header: 'Current' },
    { key: 'reservedStock', header: 'Reserved' },
    { key: 'availableStock', header: 'Available' },
    { key: 'reorderLevel', header: 'Reorder At' },
    {
      key: 'stockStatus',
      header: 'Status',
      render: (r) => <Badge variant={STOCK_VARIANT[r.stockStatus] || 'neutral'}>{r.stockStatus}</Badge>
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
        title="Inventory"
        description="Stock levels per product, per warehouse."
        actions={canEdit && <Button onClick={openCreate}>Add Record</Button>}
      />

      <DataTable
        columns={columns}
        rows={items}
        loading={loading}
        error={error}
        onRowClick={canEdit ? openEdit : undefined}
        emptyTitle="No inventory records yet"
        emptyDescription={canEdit ? 'Add a record to start tracking stock.' : 'None have been added yet.'}
      />
      <Pagination pagination={pagination} onPageChange={setPage} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Inventory Record' : 'Add Inventory Record'}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <SelectField
            label="Product"
            required
            value={form.product}
            onChange={(e) => setForm((f) => ({ ...f, product: e.target.value }))}
            options={[{ value: '', label: 'Select a product' }, ...products.map((p) => ({ value: p._id, label: p.productName }))]}
          />
          <SelectField
            label="Warehouse"
            required
            value={form.warehouse}
            onChange={(e) => setForm((f) => ({ ...f, warehouse: e.target.value }))}
            options={[{ value: '', label: 'Select a warehouse' }, ...warehouses.map((w) => ({ value: w._id, label: w.warehouseName }))]}
          />
          <div className="grid grid-cols-2 gap-4">
            <TextField
              label="Current stock"
              type="number"
              required
              value={form.currentStock}
              onChange={(e) => setForm((f) => ({ ...f, currentStock: e.target.value }))}
            />
            <TextField
              label="Reserved stock"
              type="number"
              value={form.reservedStock}
              onChange={(e) => setForm((f) => ({ ...f, reservedStock: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <TextField
              label="Reorder level"
              type="number"
              value={form.reorderLevel}
              onChange={(e) => setForm((f) => ({ ...f, reorderLevel: e.target.value }))}
            />
            <TextField
              label="Safety stock"
              type="number"
              value={form.safetyStock}
              onChange={(e) => setForm((f) => ({ ...f, safetyStock: e.target.value }))}
            />
            <TextField
              label="Maximum stock"
              type="number"
              value={form.maximumStock}
              onChange={(e) => setForm((f) => ({ ...f, maximumStock: e.target.value }))}
            />
          </div>
          <p className="text-xs text-ink-faint">
            Available stock and stock status are calculated automatically from these values.
          </p>

          {formError && <p className="rounded-md bg-brick-soft px-3 py-2 text-sm text-brick">{formError}</p>}

          <div className="mt-1 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="signal" disabled={saving}>
              {editing ? 'Save changes' : 'Add record'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete this inventory record?"
        description="This can't be undone."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
