import { useEffect, useState } from 'react'
import { usersApi } from '../api/users'
import { useAuth } from '../context/AuthContext'
import { ROLES } from '../lib/roles'
import PageHeader from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { TextField, SelectField } from '../components/ui/Field'

const EMPTY_FORM = {
  fullName: '',
  employeeId: '',
  email: '',
  password: '',
  role: ROLES.EMPLOYEE,
  department: '',
  phone: '',
  isActive: true
}

export default function Users() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function refresh() {
    setLoading(true)
    usersApi
      .list()
      .then(setUsers)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(refresh, [])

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

  function openEdit(u) {
    setEditing(u)
    setForm({
      fullName: u.fullName || '',
      employeeId: u.employeeId || '',
      email: u.email || '',
      password: '',
      role: u.role,
      department: u.department || '',
      phone: u.phone || '',
      isActive: u.isActive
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
        const payload = { ...form }
        if (!payload.password) delete payload.password
        await usersApi.update(editing._id, payload)
      } else {
        await usersApi.register(form)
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
      await usersApi.remove(deleteTarget._id)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'fullName', header: 'Name', render: (r) => <span className="font-medium text-ink">{r.fullName}</span> },
    { key: 'email', header: 'Email' },
    { key: 'role', header: 'Role', render: (r) => <Badge>{r.role}</Badge> },
    { key: 'department', header: 'Department' },
    {
      key: 'isActive',
      header: 'Status',
      render: (r) => <Badge variant={r.isActive ? 'teal' : 'brick'}>{r.isActive ? 'Active' : 'Deactivated'}</Badge>
    },
    {
      key: 'actions',
      header: '',
      render: (r) =>
        r._id !== currentUser._id && (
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

  return (
    <div>
      <PageHeader title="Users" description="Everyone with access to SupplyMind AI." actions={<Button onClick={openCreate}>Add User</Button>} />

      <DataTable columns={columns} rows={users} loading={loading} error={error} onRowClick={openEdit} emptyTitle="No users yet" />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit User' : 'Add User'}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <TextField label="Full name" required value={form.fullName} onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))} />
            <TextField label="Employee ID" required value={form.employeeId} onChange={(e) => setForm((f) => ({ ...f, employeeId: e.target.value }))} />
          </div>
          <TextField label="Email" type="email" required value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
          <TextField
            label={editing ? 'New password (leave blank to keep current)' : 'Password'}
            type="password"
            required={!editing}
            minLength={6}
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          />
          <div className="grid grid-cols-2 gap-4">
            <SelectField label="Role" value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} options={Object.values(ROLES)} />
            <TextField label="Department" value={form.department} onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <TextField label="Phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
            {editing && (
              <SelectField
                label="Status"
                value={form.isActive ? 'active' : 'inactive'}
                onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.value === 'active' }))}
                options={[{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Deactivated' }]}
              />
            )}
          </div>

          {formError && <p className="rounded-md bg-brick-soft px-3 py-2 text-sm text-brick">{formError}</p>}

          <div className="mt-1 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="signal" disabled={saving}>
              {editing ? 'Save changes' : 'Add user'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title={`Delete ${deleteTarget?.fullName}?`}
        description="This can't be undone."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
