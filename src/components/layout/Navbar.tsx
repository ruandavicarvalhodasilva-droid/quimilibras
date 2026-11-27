import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, MonitorPlay, X } from 'lucide-react'
import { QuimilibrasLogo } from './QuimilibrasLogo'
import { Button } from '@/components/ui/button'
import { cn } from '@/utils/cn'

const navItems = [
  { to: '/', label: 'Início', end: true },
  { to: '/modos', label: 'Central de Desafios', end: false },
  { to: '/#conhecer-projeto', label: 'Conhecer o Projeto', isHash: true },
]

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#071124]/85 backdrop-blur-md">
      <a href="#conteudo-principal" className="skip-link">
        Ir para o conteúdo principal
      </a>

      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          aria-label="QUIMILIBRAS — Página inicial"
          className="rounded-lg focus-visible:outline-2"
        >
          <QuimilibrasLogo size="md" />
        </Link>

        {/* Navegação Desktop */}
        <nav aria-label="Navegação principal" className="hidden items-center gap-1 md:flex">
          {navItems.map((item) =>
            item.isHash ? (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-white/6 hover:text-white"
              >
                {item.label}
              </Link>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-white/8 text-cyan-200'
                      : 'text-slate-300 hover:bg-white/6 hover:text-white',
                  )
                }
              >
                {item.label}
              </NavLink>
            ),
          )}
        </nav>

        {/* Ações Desktop */}
        <div className="hidden items-center gap-3 md:flex">
          <Link to="/apresentacao">
            <Button variant="presentation" size="sm">
              <MonitorPlay className="h-4 w-4" aria-hidden="true" />
              Modo Apresentação
            </Button>
          </Link>
          <Link to="/modos">
            <Button variant="primary" size="sm">
              Iniciar Experiência
            </Button>
          </Link>
        </div>

        {/* Botão Menu Mobile */}
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-white/5 text-slate-200 md:hidden"
          aria-label={mobileOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Menu Mobile */}
      {mobileOpen && (
        <nav
          aria-label="Navegação mobile"
          className="border-t border-white/10 bg-[#0B1730] px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-2">
            {navItems.map((item) =>
              item.isHash ? (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/6"
                >
                  {item.label}
                </Link>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'rounded-lg px-3 py-2.5 text-sm font-medium',
                      isActive ? 'bg-white/10 text-cyan-200' : 'text-slate-200 hover:bg-white/6',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ),
            )}
            <div className="mt-2 grid grid-cols-1 gap-2 border-t border-white/10 pt-3">
              <Link to="/apresentacao" onClick={() => setMobileOpen(false)}>
                <Button variant="presentation" className="w-full">
                  <MonitorPlay className="h-4 w-4" aria-hidden="true" />
                  Modo Apresentação
                </Button>
              </Link>
              <Link to="/modos" onClick={() => setMobileOpen(false)}>
                <Button variant="primary" className="w-full">
                  Iniciar Experiência
                </Button>
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  )
}
