import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/auth/ProtectedRoute'
import AppShell from './components/layout/AppShell'
import { AI_ACCESS_ROLES, ROLES } from './lib/roles'

import Login from './pages/auth/Login'
import RoleSelect from './pages/auth/RoleSelect'
import Dashboard from './pages/Dashboard'
import Suppliers from './pages/Suppliers'
import Products from './pages/Products'
import Warehouses from './pages/Warehouses'
import Inventory from './pages/Inventory'
import PurchaseOrders from './pages/PurchaseOrders'
import Shipments from './pages/Shipments'
import Invoices from './pages/Invoices'
import Documents from './pages/Documents'
import Copilot from './pages/Copilot'
import GraphExplorer from './pages/GraphExplorer'
import SemanticSearch from './pages/SemanticSearch'
import Notifications from './pages/Notifications'
import Reports from './pages/Reports'
import Users from './pages/Users'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<RoleSelect />} />
      <Route path="/login/manual" element={<Login />} />

      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/suppliers" element={<Suppliers />} />
        <Route path="/products" element={<Products />} />
        <Route path="/warehouses" element={<Warehouses />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/purchase-orders" element={<PurchaseOrders />} />
        <Route path="/shipments" element={<Shipments />} />
        <Route path="/invoices" element={<Invoices />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/copilot" element={<Copilot />} />
        <Route path="/graph" element={<GraphExplorer />} />
        <Route path="/search" element={<SemanticSearch />} />
        <Route
          path="/reports"
          element={
            <ProtectedRoute roles={AI_ACCESS_ROLES}>
              <Reports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/users"
          element={
            <ProtectedRoute roles={[ROLES.ADMIN]}>
              <Users />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
