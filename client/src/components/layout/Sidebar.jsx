import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { NAV_SECTIONS } from './navConfig'
import NavIcon from './NavIcon'

export default function Sidebar() {
  const { user } = useAuth()

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-navy text-white md:flex">
      <div className="flex items-center gap-2 px-5 py-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-signal font-display text-sm font-bold text-white">
          SM
        </div>
        <div>
          <p className="font-display text-sm font-semibold leading-tight">SupplyMind AI</p>
          <p className="text-[11px] text-white/50">Nova Manufacturing</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {NAV_SECTIONS.map((section) => {
          const items = section.items.filter(
            (item) => !item.roles || (user && item.roles.includes(user.role))
          )
          if (items.length === 0) return null

          return (
            <div key={section.label} className="mb-5">
              <p className="mb-1.5 px-2.5 text-[11px] font-medium uppercase tracking-wide text-white/40">
                {section.label}
              </p>
              <div className="flex flex-col gap-0.5">
                {items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `relative flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors ${
                        isActive
                          ? 'bg-white/10 text-white font-medium before:absolute before:-left-3 before:top-1/2 before:h-5 before:w-1 before:-translate-y-1/2 before:rounded-r before:bg-signal'
                          : 'text-white/70 hover:bg-white/5 hover:text-white'
                      }`
                    }
                  >
                    <NavIcon name={item.icon} />
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          )
        })}
      </nav>
    </aside>
  )
}
