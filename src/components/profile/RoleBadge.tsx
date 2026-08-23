import { Shield, User } from 'lucide-react'
import type { ManagerType } from '@/managers/managersApi'
import type { Role } from '@/users/usersApi'

const managerTypeLabels: Record<ManagerType, string> = {
  Food: 'Food Manager',
  Drink: 'Drink Manager',
  FoodAndDrink: 'Food & Drink Manager',
}

function roleLabel(role: Role, managerType: ManagerType | null): string {
  switch (role) {
    case 'SuperAdmin':
      return 'Super Admin'
    case 'RestaurantChainAdmin':
      return 'Chain Admin · All access'
    case 'RestaurantManager':
      return managerType ? managerTypeLabels[managerType] : 'Manager'
  }
}

interface RoleBadgeProps {
  role: Role
  managerType: ManagerType | null
}

export function RoleBadge({ role, managerType }: RoleBadgeProps) {
  const Icon = role === 'RestaurantManager' ? User : Shield

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
      <Icon className="size-3.5" />
      {roleLabel(role, managerType)}
    </span>
  )
}
