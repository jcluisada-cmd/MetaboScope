import { NavLink, Outlet } from 'react-router-dom'
import { Disclaimer } from './Disclaimer'
import { OfflineBanner } from './OfflineBanner'

const NAV = [
  { to: '/', label: 'Recherche', icon: '🔍' },
  { to: '/interactions', label: 'Interactions', icon: '⚖️' },
  { to: '/substances', label: 'Substances', icon: '💊' },
]

export function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-navy-900 text-gray-100">
      <header className="bg-navy-800 border-b border-navy-700 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          <span className="text-teal-400 text-xl font-semibold tracking-tight">
            MétaboScope
          </span>
          <span className="hidden sm:inline text-xs text-gray-400 ml-2">
            USCA / ELSA — Pitié-Salpêtrière
          </span>
          <span className="ml-auto text-xs text-gray-500" aria-hidden="true">
            v0.1
          </span>
        </div>
        <OfflineBanner />
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-4 pb-28 sm:pb-8">
        <Outlet />
      </main>

      <Disclaimer />

      <nav
        aria-label="Navigation principale"
        className="fixed bottom-0 inset-x-0 sm:static sm:order-first sm:hidden bg-navy-800 border-t border-navy-700 z-30"
      >
        <ul className="grid grid-cols-3">
          {NAV.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                aria-label={item.label}
                className={({ isActive }) =>
                  [
                    'flex flex-col items-center gap-1 py-3 text-xs focus-ring',
                    isActive ? 'text-teal-400' : 'text-gray-300 hover:text-teal-400',
                  ].join(' ')
                }
              >
                <span aria-hidden="true" className="text-lg leading-none">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Navigation horizontale desktop */}
      <nav
        aria-label="Navigation principale (desktop)"
        className="hidden sm:flex fixed sm:static top-14 inset-x-0 bg-navy-800 border-t border-navy-700 z-20"
      >
        <ul className="max-w-5xl mx-auto w-full px-4 flex gap-1 py-2">
          {NAV.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  [
                    'inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm focus-ring',
                    isActive
                      ? 'bg-teal-600 text-white'
                      : 'text-gray-200 hover:bg-navy-700',
                  ].join(' ')
                }
              >
                <span aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
