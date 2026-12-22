import { AI_ACCESS_ROLES, ROLES } from '../../lib/roles'

// icon values are simple inline SVG path data rendered by NavIcon, kept
// here so the nav list itself stays readable.
export const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      { to: '/', label: 'Dashboard', icon: 'grid' },
      { to: '/notifications', label: 'Notifications', icon: 'bell' }
    ]
  },
  {
    label: 'Supply Chain',
    items: [
      { to: '/suppliers', label: 'Suppliers', icon: 'truck' },
      { to: '/products', label: 'Products', icon: 'box' },
      { to: '/warehouses', label: 'Warehouses', icon: 'warehouse' },
      { to: '/inventory', label: 'Inventory', icon: 'stack' },
      { to: '/purchase-orders', label: 'Purchase Orders', icon: 'file' },
      { to: '/shipments', label: 'Shipments', icon: 'ship' },
      { to: '/invoices', label: 'Invoices', icon: 'receipt' }
    ]
  },
  {
    label: 'Intelligence',
    items: [
      { to: '/documents', label: 'Documents', icon: 'upload' },
      { to: '/copilot', label: 'AI Copilot', icon: 'spark' },
      { to: '/graph', label: 'Knowledge Graph', icon: 'network' },
      { to: '/search', label: 'Semantic Search', icon: 'search' },
      { to: '/reports', label: 'Reports', icon: 'report', roles: AI_ACCESS_ROLES }
    ]
  },
  {
    label: 'Administration',
    items: [{ to: '/users', label: 'Users', icon: 'users', roles: [ROLES.ADMIN] }]
  }
]
