import type { MolecularVisualId } from '@/types/game'

const VISUAL_ARIA_LABELS: Record<MolecularVisualId, string> = {
  atom: 'Ilustração científica de um átomo com núcleo central e órbitas eletrônicas',
  water: 'Ilustração molecular da água H2O com geometria angular',
  o2: 'Ilustração molecular do gás oxigênio O2 com ligação dupla',
  co2: 'Ilustração molecular linear do dióxido de carbono CO2',
  nacl: 'Ilustração do retículo cristalino iônico do cloreto de sódio NaCl',
  methane: 'Ilustração molecular do metano CH4 com carbono central e quatro hidrogênios',
  'element-h': 'Cartão simbólico do elemento químico Hidrogênio, número atômico 1',
  periodic: 'Ilustração esquemática da organização da Tabela Periódica',
  reaction: 'Ilustração esquemática de reagentes transformando-se em produtos em uma reação química',
  metallic: 'Ilustração de cátions metálicos cercados por elétrons deslocalizados',
  'acid-base': 'Ilustração da escala de pH variando de 0 ácido, 7 neutro até 14 básico',
  substance: 'Ilustração científica de substância composta por diferentes elementos químicos',
}

interface MolecularVisualProps {
  visualId: MolecularVisualId
  className?: string
}

export function MolecularVisual({ visualId, className = 'h-14 w-14' }: MolecularVisualProps) {
  const ariaLabel = VISUAL_ARIA_LABELS[visualId]

  switch (visualId) {
    case 'atom':
      return (
        <svg viewBox="0 0 64 64" fill="none" role="img" aria-label={ariaLabel} className={className}>
          <ellipse cx="32" cy="32" rx="24" ry="10" stroke="#22D3EE" strokeWidth="1.8" transform="rotate(30 32 32)" />
          <ellipse cx="32" cy="32" rx="24" ry="10" stroke="#3B82F6" strokeWidth="1.8" transform="rotate(-30 32 32)" />
          <ellipse cx="32" cy="32" rx="24" ry="10" stroke="#A78BFA" strokeWidth="1.8" transform="rotate(90 32 32)" />
          <circle cx="32" cy="32" r="6" fill="#2563EB" stroke="#93C5FD" strokeWidth="1.5" />
          <circle cx="52" cy="21" r="2.5" fill="#22D3EE" />
          <circle cx="12" cy="43" r="2.5" fill="#A78BFA" />
        </svg>
      )
    case 'water':
      return (
        <svg viewBox="0 0 64 64" fill="none" role="img" aria-label={ariaLabel} className={className}>
          <line x1="32" y1="22" x2="15" y2="44" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
          <line x1="32" y1="22" x2="49" y2="44" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="20" r="10" fill="#2563EB" stroke="#93C5FD" strokeWidth="1.5" />
          <text x="32" y="24" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">O</text>
          <circle cx="14" cy="45" r="7" fill="#0891B2" stroke="#67E8F9" strokeWidth="1.5" />
          <text x="14" y="48" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="700">H</text>
          <circle cx="50" cy="45" r="7" fill="#0891B2" stroke="#67E8F9" strokeWidth="1.5" />
          <text x="50" y="48" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="700">H</text>
        </svg>
      )
    case 'o2':
      return (
        <svg viewBox="0 0 64 64" fill="none" role="img" aria-label={ariaLabel} className={className}>
          <line x1="22" y1="29" x2="42" y2="29" stroke="#22D3EE" strokeWidth="2.5" />
          <line x1="22" y1="35" x2="42" y2="35" stroke="#22D3EE" strokeWidth="2.5" />
          <circle cx="18" cy="32" r="10" fill="#2563EB" stroke="#93C5FD" strokeWidth="1.5" />
          <circle cx="46" cy="32" r="10" fill="#2563EB" stroke="#93C5FD" strokeWidth="1.5" />
          <text x="18" y="36" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">O</text>
          <text x="46" y="36" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">O</text>
        </svg>
      )
    case 'co2':
      return (
        <svg viewBox="0 0 64 64" fill="none" role="img" aria-label={ariaLabel} className={className}>
          <line x1="15" y1="29" x2="49" y2="29" stroke="#38BDF8" strokeWidth="2" />
          <line x1="15" y1="35" x2="49" y2="35" stroke="#38BDF8" strokeWidth="2" />
          <circle cx="12" cy="32" r="8" fill="#2563EB" stroke="#93C5FD" strokeWidth="1.5" />
          <circle cx="32" cy="32" r="9" fill="#334155" stroke="#CBD5E1" strokeWidth="1.5" />
          <circle cx="52" cy="32" r="8" fill="#2563EB" stroke="#93C5FD" strokeWidth="1.5" />
          <text x="12" y="35" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="700">O</text>
          <text x="32" y="35" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">C</text>
          <text x="52" y="35" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="700">O</text>
        </svg>
      )
    case 'nacl':
      return (
        <svg viewBox="0 0 64 64" fill="none" role="img" aria-label={ariaLabel} className={className}>
          <rect x="14" y="14" width="36" height="36" rx="4" stroke="#475569" strokeDasharray="3 3" />
          <circle cx="20" cy="20" r="8" fill="#7C3AED" stroke="#C4B5FD" strokeWidth="1.5" />
          <circle cx="44" cy="20" r="9" fill="#0891B2" stroke="#67E8F9" strokeWidth="1.5" />
          <circle cx="20" cy="44" r="9" fill="#0891B2" stroke="#67E8F9" strokeWidth="1.5" />
          <circle cx="44" cy="44" r="8" fill="#7C3AED" stroke="#C4B5FD" strokeWidth="1.5" />
          <text x="20" y="23" textAnchor="middle" fill="#fff" fontSize="7" fontWeight="700">Na+</text>
          <text x="44" y="23" textAnchor="middle" fill="#fff" fontSize="7" fontWeight="700">Cl-</text>
          <text x="20" y="47" textAnchor="middle" fill="#fff" fontSize="7" fontWeight="700">Cl-</text>
          <text x="44" y="47" textAnchor="middle" fill="#fff" fontSize="7" fontWeight="700">Na+</text>
        </svg>
      )
    case 'methane':
      return (
        <svg viewBox="0 0 64 64" fill="none" role="img" aria-label={ariaLabel} className={className}>
          <line x1="32" y1="12" x2="32" y2="52" stroke="#38BDF8" strokeWidth="2.5" />
          <line x1="12" y1="32" x2="52" y2="32" stroke="#38BDF8" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="9" fill="#334155" stroke="#CBD5E1" strokeWidth="1.5" />
          <circle cx="32" cy="12" r="6" fill="#0891B2" stroke="#67E8F9" strokeWidth="1.5" />
          <circle cx="32" cy="52" r="6" fill="#0891B2" stroke="#67E8F9" strokeWidth="1.5" />
          <circle cx="12" cy="32" r="6" fill="#0891B2" stroke="#67E8F9" strokeWidth="1.5" />
          <circle cx="52" cy="32" r="6" fill="#0891B2" stroke="#67E8F9" strokeWidth="1.5" />
          <text x="32" y="35" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">C</text>
        </svg>
      )
    case 'element-h':
      return (
        <svg viewBox="0 0 64 64" fill="none" role="img" aria-label={ariaLabel} className={className}>
          <rect x="8" y="8" width="48" height="48" rx="10" fill="#0F1F3D" stroke="#22D3EE" strokeWidth="2" />
          <text x="16" y="21" fill="#22D3EE" fontSize="10" fontFamily="JetBrains Mono, monospace">1</text>
          <text x="32" y="42" textAnchor="middle" fill="#F8FAFC" fontSize="22" fontWeight="800">H</text>
        </svg>
      )
    case 'periodic':
      return (
        <svg viewBox="0 0 64 64" fill="none" role="img" aria-label={ariaLabel} className={className}>
          <rect x="8" y="14" width="9" height="9" rx="2" fill="#3B82F6" />
          <rect x="47" y="14" width="9" height="9" rx="2" fill="#7C3AED" />
          <rect x="8" y="26" width="9" height="9" rx="2" fill="#3B82F6" />
          <rect x="20" y="26" width="9" height="9" rx="2" fill="#06B6D4" />
          <rect x="34" y="26" width="9" height="9" rx="2" fill="#06B6D4" />
          <rect x="47" y="26" width="9" height="9" rx="2" fill="#7C3AED" />
          <rect x="8" y="38" width="48" height="10" rx="2.5" fill="#1E3A5F" stroke="#38BDF8" strokeWidth="1.2" />
        </svg>
      )
    case 'reaction':
      return (
        <svg viewBox="0 0 64 64" fill="none" role="img" aria-label={ariaLabel} className={className}>
          <circle cx="15" cy="24" r="6" fill="#3B82F6" />
          <circle cx="15" cy="40" r="6" fill="#22D3EE" />
          <path d="M26 32H40M36 27L41 32L36 37" stroke="#A78BFA" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="50" cy="27" r="6" fill="#3B82F6" />
          <circle cx="50" cy="38" r="6" fill="#22D3EE" />
        </svg>
      )
    case 'metallic':
      return (
        <svg viewBox="0 0 64 64" fill="none" role="img" aria-label={ariaLabel} className={className}>
          <rect x="8" y="12" width="48" height="40" rx="8" fill="#0F1F3D" stroke="#64748B" strokeWidth="1.5" />
          <circle cx="20" cy="24" r="5" fill="#3B82F6" />
          <circle cx="36" cy="24" r="5" fill="#3B82F6" />
          <circle cx="48" cy="32" r="5" fill="#3B82F6" />
          <circle cx="26" cy="40" r="5" fill="#3B82F6" />
          <circle cx="42" cy="42" r="5" fill="#3B82F6" />
          <circle cx="14" cy="36" r="2" fill="#22D3EE" />
          <circle cx="30" cy="18" r="2" fill="#22D3EE" />
          <circle cx="44" cy="18" r="2" fill="#22D3EE" />
          <circle cx="34" cy="34" r="2" fill="#22D3EE" />
        </svg>
      )
    case 'acid-base':
      return (
        <svg viewBox="0 0 64 64" fill="none" role="img" aria-label={ariaLabel} className={className}>
          <defs>
            <linearGradient id="ph-bar" x1="8" y1="32" x2="56" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F43F5E" />
              <stop offset="50%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
          </defs>
          <rect x="8" y="24" width="48" height="14" rx="7" fill="url(#ph-bar)" />
          <line x1="32" y1="18" x2="32" y2="44" stroke="#F8FAFC" strokeWidth="2" />
          <text x="12" y="52" fill="#FDA4AF" fontSize="9" fontFamily="JetBrains Mono, monospace">0</text>
          <text x="30" y="52" fill="#A7F3D0" fontSize="9" fontFamily="JetBrains Mono, monospace">7</text>
          <text x="46" y="52" fill="#93C5FD" fontSize="9" fontFamily="JetBrains Mono, monospace">14</text>
        </svg>
      )
    case 'substance':
    default:
      return (
        <svg viewBox="0 0 64 64" fill="none" role="img" aria-label={ariaLabel} className={className}>
          <circle cx="22" cy="24" r="7" fill="#3B82F6" />
          <circle cx="35" cy="24" r="7" fill="#22D3EE" />
          <circle cx="29" cy="40" r="7" fill="#7C3AED" />
          <line x1="22" y1="24" x2="35" y2="24" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="22" y1="24" x2="29" y2="40" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="35" y1="24" x2="29" y2="40" stroke="#CBD5E1" strokeWidth="2" />
        </svg>
      )
  }
}
