import { NavLink } from 'react-router-dom'
import { CreditCard, FileText, LayoutDashboard, LogOut, Shield, Store, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import Mark from './Mark'

type Role = 'super_admin' | 'admin' | 'member'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  roles: Role[]
}

const navItems: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['super_admin', 'admin', 'member'] },
  { to: '/members', label: 'Members', icon: Users, roles: ['super_admin', 'admin'] },
  { to: '/invoices', label: 'Invoices', icon: FileText, roles: ['super_admin', 'admin'] },
  { to: '/stores', label: 'Stores', icon: Store, roles: ['super_admin'] },
  { to: '/admins', label: 'Admins', icon: Shield, roles: ['super_admin'] },
  { to: '/my-invoices', label: 'My invoices', icon: FileText, roles: ['member'] },
  { to: '/members/me/card', label: 'My card', icon: CreditCard, roles: ['member'] },
]

export default function TopNav() {
  const { user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    window.location.href = '/login'
  }

  const items = navItems.filter((item) => user && item.roles.includes(user.role))

  return (
    <header className="no-print border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4 md:px-8">
        <span className="flex items-center gap-2 py-3 text-lg font-semibold text-primary">
          <Mark />
          Members
        </span>

        <nav aria-label="Main" className="order-last basis-full border-t border-border md:order-none md:basis-auto md:border-0">
          <ul className="flex">
            {items.map(({ to, label, icon: Icon }) => (
              <li key={to} className="flex-1">
                <NavLink
                  to={to}
                  end
                  className={({ isActive }) =>
                    `flex min-h-14 flex-col items-center justify-center gap-1 whitespace-nowrap border-b-2 px-1 text-xs transition-colors duration-fast md:min-h-16 md:px-3 md:text-sm ${
                      isActive
                        ? 'border-primary font-semibold text-primary'
                        : 'border-transparent text-text-muted hover:text-text'
                    }`
                  }
                >
                  <Icon size={20} strokeWidth={1.5} className="md:hidden" aria-hidden="true" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <p className="hidden max-w-48 truncate text-sm text-text-muted lg:block">{user?.name}</p>
          <button type="button" onClick={handleLogout} className="btn btn-quiet -mr-3">
            <LogOut size={20} strokeWidth={1.5} aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>
    </header>
  )
}
