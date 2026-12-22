import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const from = location.state?.from?.pathname || '/'

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 flex-col justify-between bg-navy p-12 text-white lg:flex">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-signal font-display text-sm font-bold">
            SM
          </div>
          <span className="font-display text-lg font-semibold">SupplyMind AI</span>
        </div>
        <div>
          <p className="font-display text-3xl font-semibold leading-tight">
            One graph. One copilot.
            <br />
            The whole supply chain.
          </p>
          <p className="mt-4 max-w-md text-sm text-white/60">
            Upload an invoice or shipment and SupplyMind AI parses it, builds it into a
            knowledge graph, and makes it instantly queryable — across suppliers, inventory,
            purchase orders, and shipments.
          </p>
        </div>
        <p className="text-xs text-white/40">Nova Manufacturing Pvt. Ltd. — Internal Use Only</p>
      </div>

      <div className="flex w-full flex-col items-center justify-center bg-paper px-6 lg:w-1/2">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-2xl font-semibold text-ink">Welcome back</h1>
          <p className="mt-1 text-sm text-ink-soft">Sign in to access SupplyMind AI.</p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-ink">Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-md border border-line bg-white px-3 py-2 text-sm outline-none focus:border-signal"
                placeholder="you@novamanufacturing.com"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-ink">Password</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-md border border-line bg-white px-3 py-2 text-sm outline-none focus:border-signal"
                placeholder="••••••••"
              />
            </label>

            {error && (
              <p className="rounded-md bg-brick-soft px-3 py-2 text-sm text-brick">{error}</p>
            )}

            <Button type="submit" variant="signal" disabled={loading} className="mt-1 w-full">
              {loading && <Spinner />}
              Sign in
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-soft">
            <Link to="/login" className="font-medium text-signal hover:underline">
              ← Back to role selection
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
