export const ROLES = {
  ADMIN: 'Admin',
  SUPPLY_CHAIN_MANAGER: 'Supply Chain Manager',
  PROCUREMENT_OFFICER: 'Procurement Officer',
  WAREHOUSE_MANAGER: 'Warehouse Manager',
  EMPLOYEE: 'Employee'
}

// Matches the backend's AI_ACCESS_ROLES — every role except Employee.
export const AI_ACCESS_ROLES = [
  ROLES.ADMIN,
  ROLES.SUPPLY_CHAIN_MANAGER,
  ROLES.PROCUREMENT_OFFICER,
  ROLES.WAREHOUSE_MANAGER
]
