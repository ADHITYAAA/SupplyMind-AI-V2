import { useEffect, useState } from 'react'
import { productsApi } from '../api/products'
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
const UNITS = ['Piece', 'Kg', 'Litre', 'Box', 'Packet']

const EMPTY_FORM = {
  productName: '',
  productCode: '',
  category: '',
  brand: '',
  supplier: '',
  costPrice: '',
  sellingPrice: '',
  unit: 'Piece',
  minimumStock: '',
  maximumStock: '',
  status: 'Active'
}

export default function Products() {
  const { hasRole } = useAuth()
  const canEdit = hasRole(...EDIT_ROLES)
  const canDelete = hasRole(ROLES.ADMIN)

  const { items, pagination, loading, error, setPage, refresh } = useResourceList(productsApi, 'products')
  const [suppliers, setSuppliers] = useState([])

  useEffect(() => {
    suppliersApi.list({ limit: 100 }).then((res) => setSuppliers(res.suppliers)).catch(() => {})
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

  function openEdit(product) {
    if (!canEdit) return
    setEditing(product)
    setForm({
      productName: product.productName || '',
      productCode: product.productCode || '',
      category: product.category || '',
      brand: product.brand || '',
      supplier: product.supplier?._id || product.supplier || '',
      costPrice: product.costPrice ?? '',
      sellingPrice: product.sellingPrice ?? '',
      unit: product.unit || 'Piece',
      minimumStock: product.minimumStock ?? '',
      maximumStock: product.maximumStock ?? '',
      status: product.status || 'Active'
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
        ...form,
        costPrice: Number(form.costPrice) || 0,
        sellingPrice: Number(form.sellingPrice) || 0,
        minimumStock: Number(form.minimumStock) || 0,
        maximumStock: Number(form.maximumStock) || 0
      }
      if (editing) {
        await productsApi.update(editing._id, payload)
      } else {
        await productsApi.create(payload)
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
      await productsApi.remove(deleteTarget._id)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'productName', header: 'Product', render: (r) => <span className="font-medium text-ink">{r.productName}</span> },
    { key: 'productCode', header: 'Code', render: (r) => <span className="font-mono text-xs text-ink-soft">{r.productCode}</span> },
    { key: 'category', header: 'Category' },
    { key: 'sellingPrice', header: 'Price', render: (r) => (r.sellingPrice != null ? `$${r.sellingPrice}` : '—') },
    { key: 'unit', header: 'Unit' },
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
        title="Products"
        description="The catalogue of items you stock and sell."
        actions={canEdit && <Button onClick={openCreate}>Add Product</Button>}
      />

      <DataTable
        columns={columns}
        rows={items}
        loading={loading}
        error={error}
        onRowClick={canEdit ? openEdit : undefined}
        emptyTitle="No products yet"
        emptyDescription={canEdit ? 'Add your first product to get started.' : 'None have been added yet.'}
      />
      <Pagination pagination={pagination} onPageChange={setPage} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Product' : 'Add Product'}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <TextField
              label="Product name"
              required
              value={form.productName}
              onChange={(e) => setForm((f) => ({ ...f, productName: e.target.value }))}
            />
            <TextField
              label="Product code"
              required
              value={form.productCode}
              onChange={(e) => setForm((f) => ({ ...f, productCode: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <TextField
              label="Category"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            />
            <TextField
              label="Brand"
              value={form.brand}
              onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
            />
          </div>
          <SelectField
            label="Supplier"
            value={form.supplier}
            onChange={(e) => setForm((f) => ({ ...f, supplier: e.target.value }))}
            options={[{ value: '', label: 'Select a supplier' }, ...suppliers.map((s) => ({ value: s._id, label: s.supplierName }))]}
          />
          <div className="grid grid-cols-3 gap-4">
            <TextField
              label="Cost price"
              type="number"
              step="0.01"
              value={form.costPrice}
              onChange={(e) => setForm((f) => ({ ...f, costPrice: e.target.value }))}
            />
            <TextField
              label="Selling price"
              type="number"
              step="0.01"
              value={form.sellingPrice}
              onChange={(e) => setForm((f) => ({ ...f, sellingPrice: e.target.value }))}
            />
            <SelectField
              label="Unit"
              value={form.unit}
              onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
              options={UNITS}
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <TextField
              label="Minimum stock"
              type="number"
              value={form.minimumStock}
              onChange={(e) => setForm((f) => ({ ...f, minimumStock: e.target.value }))}
            />
            <TextField
              label="Maximum stock"
              type="number"
              value={form.maximumStock}
              onChange={(e) => setForm((f) => ({ ...f, maximumStock: e.target.value }))}
            />
            <SelectField
              label="Status"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
              options={['Active', 'Inactive']}
            />
          </div>

          {formError && <p className="rounded-md bg-brick-soft px-3 py-2 text-sm text-brick">{formError}</p>}

          <div className="mt-1 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="signal" disabled={saving}>
              {editing ? 'Save changes' : 'Add product'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title={`Delete ${deleteTarget?.productName}?`}
        description="This can't be undone."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
