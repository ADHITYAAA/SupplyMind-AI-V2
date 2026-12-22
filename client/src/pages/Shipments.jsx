import { useEffect, useState } from 'react'
import { shipmentsApi } from '../api/shipments'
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

const EDIT_ROLES = [ROLES.ADMIN, ROLES.SUPPLY_CHAIN_MANAGER]
const STATUSES = ['Pending', 'In Transit', 'Delivered', 'Cancelled']
const STATUS_VARIANT = { Delivered: 'teal', 'In Transit': 'signal', Pending: 'neutral', Cancelled: 'brick' }

const EMPTY_FORM = {
  shipmentNumber: '',
  supplier: '',
  warehouse: '',
  carrier: '',
  trackingNumber: '',
  vehicleNumber: '',
  driverName: '',
  driverPhone: '',
  shipmentDate: '',
  estimatedDeliveryDate: '',
  status: 'Pending',
  remarks: '',
  items: [{ product: '', quantity: 1 }]
}

export default function Shipments() {
  const { hasRole } = useAuth()
  const canEdit = hasRole(...EDIT_ROLES)
  const canDelete = hasRole(ROLES.ADMIN)

  const { items, pagination, loading, error, setPage, refresh } = useResourceList(shipmentsApi, 'shipments')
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

  function openEdit(shipment) {
    if (!canEdit) return
    setEditing(shipment)
    setForm({
      shipmentNumber: shipment.shipmentNumber || '',
      supplier: shipment.supplier?._id || shipment.supplier || '',
      warehouse: shipment.warehouse?._id || shipment.warehouse || '',
      carrier: shipment.carrier || '',
      trackingNumber: shipment.trackingNumber || '',
      vehicleNumber: shipment.vehicleNumber || '',
      driverName: shipment.driverName || '',
      driverPhone: shipment.driverPhone || '',
      shipmentDate: shipment.shipmentDate ? shipment.shipmentDate.slice(0, 10) : '',
      estimatedDeliveryDate: shipment.estimatedDeliveryDate ? shipment.estimatedDeliveryDate.slice(0, 10) : '',
      status: shipment.status || 'Pending',
      remarks: shipment.remarks || '',
      items: (shipment.items || [{ product: '', quantity: 1 }]).map((it) => ({
        product: it.product?._id || it.product || '',
        quantity: it.quantity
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
    setForm((f) => ({ ...f, items: [...f.items, { product: '', quantity: 1 }] }))
  }

  function removeItem(index) {
    setForm((f) => ({ ...f, items: f.items.filter((_, i) => i !== index) }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      const payload = {
        ...form,
        shipmentDate: form.shipmentDate || undefined,
        estimatedDeliveryDate: form.estimatedDeliveryDate || undefined,
        items: form.items.map((it) => ({ product: it.product, quantity: Number(it.quantity) }))
      }
      if (editing) {
        await shipmentsApi.update(editing._id, payload)
      } else {
        await shipmentsApi.create(payload)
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
      await shipmentsApi.remove(deleteTarget._id)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'shipmentNumber', header: 'Shipment', render: (r) => <span className="font-mono text-xs font-medium text-ink">{r.shipmentNumber}</span> },
    { key: 'supplier', header: 'Supplier', render: (r) => r.supplier?.supplierName || '—' },
    { key: 'warehouse', header: 'Destination', render: (r) => r.warehouse?.warehouseName || '—' },
    { key: 'carrier', header: 'Carrier', render: (r) => r.carrier || '—' },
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
        title="Shipments"
        description="Inbound deliveries from suppliers to your warehouses."
        actions={canEdit && <Button onClick={openCreate}>New Shipment</Button>}
      />

      <DataTable
        columns={columns}
        rows={items}
        loading={loading}
        error={error}
        onRowClick={canEdit ? openEdit : undefined}
        emptyTitle="No shipments yet"
        emptyDescription={canEdit ? 'Create your first shipment.' : 'None have been created yet.'}
      />
      <Pagination pagination={pagination} onPageChange={setPage} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Shipment' : 'New Shipment'} width="max-w-2xl">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <TextField label="Shipment number" required value={form.shipmentNumber} onChange={(e) => setForm((f) => ({ ...f, shipmentNumber: e.target.value }))} />
            <SelectField label="Status" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} options={STATUSES} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <SelectField
              label="Supplier (source)"
              required
              value={form.supplier}
              onChange={(e) => setForm((f) => ({ ...f, supplier: e.target.value }))}
              options={[{ value: '', label: 'Select a supplier' }, ...suppliers.map((s) => ({ value: s._id, label: s.supplierName }))]}
            />
            <SelectField
              label="Warehouse (destination)"
              required
              value={form.warehouse}
              onChange={(e) => setForm((f) => ({ ...f, warehouse: e.target.value }))}
              options={[{ value: '', label: 'Select a warehouse' }, ...warehouses.map((w) => ({ value: w._id, label: w.warehouseName }))]}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <TextField label="Carrier" value={form.carrier} onChange={(e) => setForm((f) => ({ ...f, carrier: e.target.value }))} />
            <TextField label="Tracking number" value={form.trackingNumber} onChange={(e) => setForm((f) => ({ ...f, trackingNumber: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <TextField label="Driver name" value={form.driverName} onChange={(e) => setForm((f) => ({ ...f, driverName: e.target.value }))} />
            <TextField label="Driver phone" value={form.driverPhone} onChange={(e) => setForm((f) => ({ ...f, driverPhone: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <TextField label="Shipment date" type="date" value={form.shipmentDate} onChange={(e) => setForm((f) => ({ ...f, shipmentDate: e.target.value }))} />
            <TextField
              label="Estimated delivery"
              type="date"
              value={form.estimatedDeliveryDate}
              onChange={(e) => setForm((f) => ({ ...f, estimatedDeliveryDate: e.target.value }))}
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-ink">Items</span>
              <button type="button" onClick={addItem} className="text-xs font-medium text-signal hover:underline">
                + Add line
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {form.items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 items-center gap-2">
                  <select
                    className="col-span-9 rounded-md border border-line bg-white px-2.5 py-1.5 text-sm outline-none focus:border-signal"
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

          <TextAreaField label="Remarks" value={form.remarks} onChange={(e) => setForm((f) => ({ ...f, remarks: e.target.value }))} />

          {formError && <p className="rounded-md bg-brick-soft px-3 py-2 text-sm text-brick">{formError}</p>}

          <div className="mt-1 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="signal" disabled={saving}>
              {editing ? 'Save changes' : 'Create shipment'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title={`Delete ${deleteTarget?.shipmentNumber}?`}
        description="This can't be undone."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
