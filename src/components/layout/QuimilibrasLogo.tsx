import { cn } from '@/utils/cn'

interface QuimilibrasLogoProps {
  size?: 'sm' | 'md' | 'lg'
  showTagline?: boolean
  className?: string
}

export function QuimilibrasLogo({
  size = 'md',
  showTagline = false,
  className,
}: QuimilibrasLogoProps) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10'
  const textSize =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl'

  return (
    <div className={cn('inline-flex items-center gap-3 select-none', className)}>
      <svg
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className={cn(iconSize, 'shrink-0')}
      >
        <defs>
          <linearGradient id="ql-hex" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="52%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
          <linearGradient id="ql-core" x1="16" y1="16" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <rect
          x="2"
          y="2"
          width="44"
          height="44"
          rx="12"
          fill="#0B1730"
          stroke="rgba(148,163,184,0.22)"
          strokeWidth="1.5"
        />
        {/* Estrutura molecular hexagonal */}
        <polygon
          points="24,8 37.8,16 37.8,32 24,40 10.2,32 10.2,16"
          stroke="url(#ql-hex)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Ligações internas representando ponte Química + Libras */}
        <line x1="24" y1="8" x2="24" y2="18.5" stroke="#3B82F6" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="37.8" y1="32" x2="28.8" y2="26.8" stroke="#22D3EE" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="10.2" y1="32" x2="19.2" y2="26.8" stroke="#A78BFA" strokeWidth="1.8" strokeLinecap="round" />
        {/* Núcleo central */}
        <circle cx="24" cy="24" r="5.5" fill="url(#ql-core)" />
        <circle cx="24" cy="24" r="2.2" fill="#071124" />
        {/* Nós atômicos */}
        <circle cx="24" cy="8" r="2.6" fill="#3B82F6" />
        <circle cx="37.8" cy="32" r="2.6" fill="#22D3EE" />
        <circle cx="10.2" cy="32" r="2.6" fill="#A78BFA" />
      </svg>

      <div className="flex flex-col leading-none">
        <span className={cn('font-extrabold tracking-tight font-[var(--font-display)]', textSize)}>
          <span className="text-slate-50">QUIMI</span>
          <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
            LIBRAS
          </span>
        </span>
        {showTagline && (
          <span className="mt-1 text-[11px] font-medium uppercase tracking-[0.16em] text-slate-400">
            Química • Libras • Inclusão
          </span>
        )}
      </div>
    </div>
  )
}
