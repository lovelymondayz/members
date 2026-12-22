import { NavLink } from 'react-router-dom'
import { CreditCard, FileText, LayoutDashboard, LogOut, Shield, Store, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useAuthStore } from '../store/authStore'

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

  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-8">
        <span className="text-lg font-semibold text-text">Members</span>
        <div className="flex items-center gap-4">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium text-text">{user?.name}</p>
            <p className="text-xs capitalize text-text-muted">{user?.role?.replace('_', ' ')}</p>
          </div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-full border border-border-strong px-4 py-2 text-sm font-medium text-text transition-colors duration-fast hover:bg-surface-alt"
          >
            <LogOut size={16} strokeWidth={1.5} aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>
      <nav aria-label="Main" className="mx-auto max-w-6xl overflow-x-auto px-4 md:px-8">
        <ul className="flex gap-1">
          {navItems
            .filter((item) => user && item.roles.includes(user.role))
            .map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === '/dashboard'}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium transition-colors duration-fast ${
                      isActive
                        ? 'border-primary text-primary'
                        : 'border-transparent text-text-muted hover:text-text'
                    }`
                  }
                >
                  <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                  {label}
                </NavLink>
              </li>
            ))}
        </ul>
      </nav>
    </header>
  )
}
