import { useEffect, useState } from 'react'
import { purchaseOrdersApi } from '../api/purchaseOrders'
import { suppliersApi } from '../api/suppliers'
import { warehousesApi } from '../api/warehouses'
import { productsApi } from '../api/products'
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
import { TextField, SelectField, TextAreaField } from '../components/ui/Field'

const EDIT_ROLES = [ROLES.ADMIN, ROLES.PROCUREMENT_OFFICER, ROLES.SUPPLY_CHAIN_MANAGER]
const STATUSES = ['Draft', 'Pending Approval', 'Approved', 'Ordered', 'Partially Received', 'Completed', 'Cancelled']

const STATUS_VARIANT = {
  Approved: 'teal',
  Completed: 'teal',
  Ordered: 'teal',
  Cancelled: 'brick',
  'Pending Approval': 'signal',
  Draft: 'neutral',
  'Partially Received': 'signal'
}

const EMPTY_ITEM = { product: '', quantity: 1, unitPrice: 0 }
const EMPTY_FORM = {
  poNumber: '',
  supplier: '',
  warehouse: '',
  orderDate: '',
  expectedDeliveryDate: '',
  tax: '0',
  discount: '0',
  notes: '',
  status: 'Draft',
  items: [{ ...EMPTY_ITEM }]
}

export default function PurchaseOrders() {
  const { hasRole } = useAuth()
  const canEdit = hasRole(...EDIT_ROLES)
  const canDelete = hasRole(ROLES.ADMIN)

  const { items, pagination, loading, error, setPage, refresh } = useResourceList(
    purchaseOrdersApi,
    'purchaseOrders'
  )
  const [suppliers, setSuppliers] = useState([])
  const [warehouses, setWarehouses] = useState([])
  const [products, setProducts] = useState([])

  useEffect(() => {
    suppliersApi.list({ limit: 100 }).then((res) => setSuppliers(res.suppliers)).catch(() => {})
    warehousesApi.list({ limit: 100 }).then((res) => setWarehouses(res.warehouses)).catch(() => {})
    productsApi.list({ limit: 200 }).then((res) => setProducts(res.products)).catch(() => {})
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

  function openEdit(po) {
    if (!canEdit) return
    setEditing(po)
    setForm({
      poNumber: po.poNumber || '',
      supplier: po.supplier?._id || po.supplier || '',
      warehouse: po.warehouse?._id || po.warehouse || '',
      orderDate: po.orderDate ? po.orderDate.slice(0, 10) : '',
      expectedDeliveryDate: po.expectedDeliveryDate ? po.expectedDeliveryDate.slice(0, 10) : '',
      tax: po.tax ?? '0',
      discount: po.discount ?? '0',
      notes: po.notes || '',
      status: po.status || 'Draft',
      items: (po.items || [{ ...EMPTY_ITEM }]).map((it) => ({
        product: it.product?._id || it.product || '',
        quantity: it.quantity,
        unitPrice: it.unitPrice
      }))
    })
    setFormError('')
    setModalOpen(true)
  }

  function updateItem(index, field, value) {
    setForm((f) => {
      const items = [...f.items]
      items[index] = { ...items[index], [field]: value }
      return { ...f, items }
    })
  }

  function addItem() {
    setForm((f) => ({ ...f, items: [...f.items, { ...EMPTY_ITEM }] }))
  }

  function removeItem(index) {
    setForm((f) => ({ ...f, items: f.items.filter((_, i) => i !== index) }))
  }

  const subtotal = form.items.reduce((sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.unitPrice) || 0), 0)
  const total = subtotal + (Number(form.tax) || 0) - (Number(form.discount) || 0)

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      const payload = {
        poNumber: form.poNumber,
        supplier: form.supplier,
        warehouse: form.warehouse,
        orderDate: form.orderDate || undefined,
        expectedDeliveryDate: form.expectedDeliveryDate || undefined,
        tax: Number(form.tax) || 0,
        discount: Number(form.discount) || 0,
        notes: form.notes,
        status: form.status,
        items: form.items.map((it) => ({
          product: it.product,
          quantity: Number(it.quantity),
          unitPrice: Number(it.unitPrice)
        }))
      }
      if (editing) {
        await purchaseOrdersApi.update(editing._id, payload)
      } else {
        await purchaseOrdersApi.create(payload)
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
      await purchaseOrdersApi.remove(deleteTarget._id)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'poNumber', header: 'PO Number', render: (r) => <span className="font-mono text-xs font-medium text-ink">{r.poNumber}</span> },
    { key: 'supplier', header: 'Supplier', render: (r) => r.supplier?.supplierName || '—' },
    { key: 'totalAmount', header: 'Total', render: (r) => `$${(r.totalAmount ?? 0).toLocaleString()}` },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <Badge variant={STATUS_VARIANT[r.status] || 'neutral'}>{r.status}</Badge>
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
        title="Purchase Orders"
        description="Orders placed with suppliers for new stock."
        actions={canEdit && <Button onClick={openCreate}>New Purchase Order</Button>}
      />

      <DataTable
        columns={columns}
        rows={items}
        loading={loading}
        error={error}
        onRowClick={canEdit ? openEdit : undefined}
        emptyTitle="No purchase orders yet"
        emptyDescription={canEdit ? 'Create your first purchase order.' : 'None have been created yet.'}
      />
      <Pagination pagination={pagination} onPageChange={setPage} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Purchase Order' : 'New Purchase Order'} width="max-w-2xl">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <TextField label="PO number" required value={form.poNumber} onChange={(e) => setForm((f) => ({ ...f, poNumber: e.target.value }))} />
            {editing && (
              <SelectField label="Status" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} options={STATUSES} />
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <SelectField
              label="Supplier"
              required
              value={form.supplier}
              onChange={(e) => setForm((f) => ({ ...f, supplier: e.target.value }))}
              options={[{ value: '', label: 'Select a supplier' }, ...suppliers.map((s) => ({ value: s._id, label: s.supplierName }))]}
            />
            <SelectField
              label="Warehouse"
              required
              value={form.warehouse}
              onChange={(e) => setForm((f) => ({ ...f, warehouse: e.target.value }))}
              options={[{ value: '', label: 'Select a warehouse' }, ...warehouses.map((w) => ({ value: w._id, label: w.warehouseName }))]}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <TextField
              label="Order date"
              type="date"
              value={form.orderDate}
              onChange={(e) => setForm((f) => ({ ...f, orderDate: e.target.value }))}
            />
            <TextField
              label="Expected delivery"
              type="date"
              value={form.expectedDeliveryDate}
              onChange={(e) => setForm((f) => ({ ...f, expectedDeliveryDate: e.target.value }))}
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-ink">Line items</span>
              <button type="button" onClick={addItem} className="text-xs font-medium text-signal hover:underline">
                + Add line
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {form.items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 items-center gap-2">
                  <select
                    className="col-span-6 rounded-md border border-line bg-white px-2.5 py-1.5 text-sm outline-none focus:border-signal"
                    value={item.product}
                    onChange={(e) => updateItem(index, 'product', e.target.value)}
                    required
                  >
                    <option value="">Product</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.productName}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    placeholder="Qty"
                    className="col-span-2 rounded-md border border-line bg-white px-2.5 py-1.5 text-sm outline-none focus:border-signal"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                    required
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Unit price"
                    className="col-span-3 rounded-md border border-line bg-white px-2.5 py-1.5 text-sm outline-none focus:border-signal"
                    value={item.unitPrice}
                    onChange={(e) => updateItem(index, 'unitPrice', e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    disabled={form.items.length === 1}
                    className="col-span-1 text-ink-faint hover:text-brick disabled:opacity-30"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <TextField label="Tax" type="number" step="0.01" value={form.tax} onChange={(e) => setForm((f) => ({ ...f, tax: e.target.value }))} />
            <TextField
              label="Discount"
              type="number"
              step="0.01"
              value={form.discount}
              onChange={(e) => setForm((f) => ({ ...f, discount: e.target.value }))}
            />
          </div>

          <TextAreaField label="Notes" value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />

          <div className="rounded-md bg-paper px-3.5 py-2.5 text-sm">
            <div className="flex justify-between text-ink-soft">
              <span>Subtotal</span>
              <span>${subtotal.toLocaleString()}</span>
            </div>
            <div className="mt-1 flex justify-between font-medium text-ink">
              <span>Total</span>
              <span>${total.toLocaleString()}</span>
            </div>
          </div>

          {formError && <p className="rounded-md bg-brick-soft px-3 py-2 text-sm text-brick">{formError}</p>}

          <div className="mt-1 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="signal" disabled={saving}>
              {editing ? 'Save changes' : 'Create purchase order'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title={`Delete ${deleteTarget?.poNumber}?`}
        description="This can't be undone."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
