import { useEffect, useState } from 'react'
import { invoicesApi } from '../api/invoices'
import { suppliersApi } from '../api/suppliers'
import { purchaseOrdersApi } from '../api/purchaseOrders'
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

const EDIT_ROLES = [ROLES.ADMIN, ROLES.PROCUREMENT_OFFICER]
const STATUSES = ['Pending', 'Partially Paid', 'Paid', 'Overdue']
const STATUS_VARIANT = { Paid: 'teal', Pending: 'signal', Overdue: 'brick', 'Partially Paid': 'signal' }

const EMPTY_FORM = {
  invoiceNumber: '',
  purchaseOrder: '',
  supplier: '',
  subtotal: '',
  taxAmount: '0',
  discountAmount: '0',
  invoiceDate: '',
  dueDate: '',
  paymentStatus: 'Pending',
  remarks: ''
}

export default function Invoices() {
  const { hasRole } = useAuth()
  const canEdit = hasRole(...EDIT_ROLES)
  const canDelete = hasRole(ROLES.ADMIN)

  const { items, pagination, loading, error, setPage, refresh } = useResourceList(invoicesApi, 'invoices')
  const [suppliers, setSuppliers] = useState([])
  const [purchaseOrders, setPurchaseOrders] = useState([])

  useEffect(() => {
    suppliersApi.list({ limit: 100 }).then((res) => setSuppliers(res.suppliers)).catch(() => {})
    purchaseOrdersApi.list({ limit: 100 }).then((res) => setPurchaseOrders(res.purchaseOrders)).catch(() => {})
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

  function openEdit(invoice) {
    if (!canEdit) return
    setEditing(invoice)
    setForm({
      invoiceNumber: invoice.invoiceNumber || '',
      purchaseOrder: invoice.purchaseOrder?._id || invoice.purchaseOrder || '',
      supplier: invoice.supplier?._id || invoice.supplier || '',
      subtotal: invoice.subtotal ?? '',
      taxAmount: invoice.taxAmount ?? '0',
      discountAmount: invoice.discountAmount ?? '0',
      invoiceDate: invoice.invoiceDate ? invoice.invoiceDate.slice(0, 10) : '',
      dueDate: invoice.dueDate ? invoice.dueDate.slice(0, 10) : '',
      paymentStatus: invoice.paymentStatus || 'Pending',
      remarks: invoice.remarks || ''
    })
    setFormError('')
    setModalOpen(true)
  }

  const total = (Number(form.subtotal) || 0) + (Number(form.taxAmount) || 0) - (Number(form.discountAmount) || 0)

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      const payload = {
        ...form,
        subtotal: Number(form.subtotal) || 0,
        taxAmount: Number(form.taxAmount) || 0,
        discountAmount: Number(form.discountAmount) || 0,
        invoiceDate: form.invoiceDate || undefined,
        dueDate: form.dueDate || undefined
      }
      if (editing) {
        await invoicesApi.update(editing._id, payload)
      } else {
        await invoicesApi.create(payload)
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
      await invoicesApi.remove(deleteTarget._id)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'invoiceNumber', header: 'Invoice', render: (r) => <span className="font-mono text-xs font-medium text-ink">{r.invoiceNumber}</span> },
    { key: 'supplier', header: 'Supplier', render: (r) => r.supplier?.supplierName || '—' },
    { key: 'totalAmount', header: 'Total', render: (r) => `$${(r.totalAmount ?? 0).toLocaleString()}` },
    {
      key: 'paymentStatus',
      header: 'Payment',
      render: (r) => <Badge variant={STATUS_VARIANT[r.paymentStatus] || 'neutral'}>{r.paymentStatus}</Badge>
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
        title="Invoices"
        description="Bills received from suppliers against purchase orders."
        actions={canEdit && <Button onClick={openCreate}>New Invoice</Button>}
      />

      <DataTable
        columns={columns}
        rows={items}
        loading={loading}
        error={error}
        onRowClick={canEdit ? openEdit : undefined}
        emptyTitle="No invoices yet"
        emptyDescription={canEdit ? 'Create your first invoice.' : 'None have been created yet.'}
      />
      <Pagination pagination={pagination} onPageChange={setPage} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Invoice' : 'New Invoice'}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <TextField label="Invoice number" required value={form.invoiceNumber} onChange={(e) => setForm((f) => ({ ...f, invoiceNumber: e.target.value }))} />
            <SelectField
              label="Payment status"
              value={form.paymentStatus}
              onChange={(e) => setForm((f) => ({ ...f, paymentStatus: e.target.value }))}
              options={STATUSES}
            />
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
              label="Purchase order"
              required
              value={form.purchaseOrder}
              onChange={(e) => setForm((f) => ({ ...f, purchaseOrder: e.target.value }))}
              options={[{ value: '', label: 'Select a PO' }, ...purchaseOrders.map((po) => ({ value: po._id, label: po.poNumber }))]}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <TextField label="Invoice date" type="date" value={form.invoiceDate} onChange={(e) => setForm((f) => ({ ...f, invoiceDate: e.target.value }))} />
            <TextField label="Due date" type="date" value={form.dueDate} onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <TextField label="Subtotal" type="number" step="0.01" required value={form.subtotal} onChange={(e) => setForm((f) => ({ ...f, subtotal: e.target.value }))} />
            <TextField label="Tax" type="number" step="0.01" value={form.taxAmount} onChange={(e) => setForm((f) => ({ ...f, taxAmount: e.target.value }))} />
            <TextField
              label="Discount"
              type="number"
              step="0.01"
              value={form.discountAmount}
              onChange={(e) => setForm((f) => ({ ...f, discountAmount: e.target.value }))}
            />
          </div>

          <TextAreaField label="Remarks" value={form.remarks} onChange={(e) => setForm((f) => ({ ...f, remarks: e.target.value }))} />

          <div className="flex justify-between rounded-md bg-paper px-3.5 py-2.5 text-sm font-medium text-ink">
            <span>Total</span>
            <span>${total.toLocaleString()}</span>
          </div>

          {formError && <p className="rounded-md bg-brick-soft px-3 py-2 text-sm text-brick">{formError}</p>}

          <div className="mt-1 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="signal" disabled={saving}>
              {editing ? 'Save changes' : 'Create invoice'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title={`Delete ${deleteTarget?.invoiceNumber}?`}
        description="This can't be undone."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
