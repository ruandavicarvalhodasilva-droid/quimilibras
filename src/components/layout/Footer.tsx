import { Link } from 'react-router-dom'
import { QuimilibrasLogo } from './QuimilibrasLogo'

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#060E1E]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-md space-y-3">
            <QuimilibrasLogo size="sm" showTagline />
            <p className="text-sm leading-relaxed text-slate-400">
              Plataforma educacional interativa voltada à integração entre o ensino de
              Química e a Língua Brasileira de Sinais (Libras), projetada para atividades
              individuais e apresentações acadêmicas coletivas.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm">
            <div className="space-y-2.5">
              <p className="font-semibold text-slate-200">Ambientes</p>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link to="/" className="transition-colors hover:text-cyan-300">
                    Início
                  </Link>
                </li>
                <li>
                  <Link to="/modos" className="transition-colors hover:text-cyan-300">
                    Central de Desafios
                  </Link>
                </li>
                <li>
                  <Link to="/apresentacao" className="transition-colors hover:text-cyan-300">
                    Modo Apresentação
                  </Link>
                </li>
                <li>
                  <Link to="/avatar-3d" className="transition-colors hover:text-cyan-300">
                    Protótipo Avatar 3D
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-semibold text-slate-200">Compromisso</p>
              <ul className="space-y-2 text-slate-400">
                <li>Conteúdo científico revisado</li>
                <li>Sinais em Libras sob curadoria</li>
                <li>Acessibilidade em evolução</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-white/8 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            QUIMILIBRAS — Projeto educacional interativo. Sinais em Libras não são
            inventados; mídias aguardam validação por profissionais e glossários oficiais.
          </p>
          <p className="shrink-0">
            Acessibilidade em evolução contínua — validação recomendada com usuários surdos e leitores de tela.
          </p>
        </div>
      </div>
    </footer>
  )
}
