import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import NavIcon from '../../components/layout/NavIcon'
import Spinner from '../../components/ui/Spinner'

const DEMO_PASSWORD = 'Password@123'

const ROLE_CARDS = [
  { icon: 'crown', title: 'Admin', description: 'Full system access', email: 'admin@novamanufacturing.com' },
  { icon: 'truck', title: 'Supply Chain Manager', description: 'Operations & insights', email: 'manager@novamanufacturing.com' },
  { icon: 'cart', title: 'Procurement Officer', description: 'Suppliers & purchasing', email: 'procurement@novamanufacturing.com' },
  { icon: 'warehouse', title: 'Warehouse Manager', description: 'Warehouses & inventory', email: 'warehouse@novamanufacturing.com' },
  { icon: 'user', title: 'Employee', description: 'General access', email: 'employee@novamanufacturing.com' }
]

export default function RoleSelect() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [loadingEmail, setLoadingEmail] = useState(null)
  const [error, setError] = useState('')

  async function handleSelect(email) {
    setError('')
    setLoadingEmail(email)
    try {
      await login(email, DEMO_PASSWORD)
      navigate('/', { replace: true })
    } catch (err) {
      setError(`Couldn't sign in as this role: ${err.message}`)
    } finally {
      setLoadingEmail(null)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 py-12">
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-signal font-display text-sm font-bold text-white">
          SM
        </div>
        <span className="font-display text-lg font-semibold text-ink">SupplyMind AI</span>
      </div>

      <h1 className="mt-6 text-center font-display text-2xl font-semibold text-ink">Welcome to SupplyMind AI</h1>
      <p className="mt-1 text-center text-sm text-ink-soft">Nova Manufacturing Pvt. Ltd.</p>
      <p className="mt-1 text-center text-sm text-ink-faint">Select a demo account to explore different roles</p>

      {error && <p className="mt-4 rounded-md bg-brick-soft px-3 py-2 text-sm text-brick">{error}</p>}

      <div className="mt-8 grid w-full max-w-4xl grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
        {ROLE_CARDS.map((role) => (
          <button
            key={role.email}
            onClick={() => handleSelect(role.email)}
            disabled={!!loadingEmail}
            className="flex flex-col items-center gap-3 rounded-lg border border-line bg-white px-4 py-6 text-center transition-colors hover:border-signal hover:shadow-sm disabled:opacity-60"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-signal-soft text-signal">
              {loadingEmail === role.email ? <Spinner /> : <NavIcon name={role.icon} className="h-5 w-5" />}
            </span>
            <span className="font-display text-sm font-semibold text-ink">{role.title}</span>
            <span className="text-xs text-ink-soft">{role.description}</span>
          </button>
        ))}
      </div>

      <p className="mt-8 text-sm text-ink-soft">
        Not using a demo account?{' '}
        <Link to="/login/manual" className="font-medium text-signal hover:underline">
          Sign in with your own credentials
        </Link>
      </p>

      <p className="mt-10 text-xs text-ink-faint">Built for a smarter, more connected supply chain.</p>
    </div>
  )
}
