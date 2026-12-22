import { useAuth } from '../context/AuthContext'
import { ROLES } from '../lib/roles'
import PageHeader from '../components/ui/PageHeader'
import AdminDashboard from './dashboards/AdminDashboard'
import ManagerDashboard from './dashboards/ManagerDashboard'
import ProcurementDashboard from './dashboards/ProcurementDashboard'
import WarehouseDashboard from './dashboards/WarehouseDashboard'
import EmployeeDashboard from './dashboards/EmployeeDashboard'

const DASHBOARD_BY_ROLE = {
  [ROLES.ADMIN]: AdminDashboard,
  [ROLES.SUPPLY_CHAIN_MANAGER]: ManagerDashboard,
  [ROLES.PROCUREMENT_OFFICER]: ProcurementDashboard,
  [ROLES.WAREHOUSE_MANAGER]: WarehouseDashboard,
  [ROLES.EMPLOYEE]: EmployeeDashboard
}

const DESCRIPTION_BY_ROLE = {
  [ROLES.ADMIN]: 'Overview of your supply chain operations.',
  [ROLES.SUPPLY_CHAIN_MANAGER]: 'Supply chain overview and key insights.',
  [ROLES.PROCUREMENT_OFFICER]: 'Procurement overview.',
  [ROLES.WAREHOUSE_MANAGER]: 'Warehouse and inventory overview.',
  [ROLES.EMPLOYEE]: "Here's what's happening today."
}

export default function Dashboard() {
  const { user } = useAuth()
  const RoleDashboard = DASHBOARD_BY_ROLE[user?.role] || EmployeeDashboard

  return (
    <div>
      <PageHeader title="Dashboard" description={DESCRIPTION_BY_ROLE[user?.role]} />
      <RoleDashboard />
    </div>
  )
}
