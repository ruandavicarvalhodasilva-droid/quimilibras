import { Link } from 'react-router-dom'
import { CloudOff, Layers, MonitorPlay } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

interface SupabaseUnavailableNoticeProps {
  contextTitle?: string
}

export function SupabaseUnavailableNotice({
  contextTitle = 'Modo Multiplayer Online Indisponível no Momento',
}: SupabaseUnavailableNoticeProps) {
  return (
    <Card className="mx-auto max-w-2xl p-6 sm:p-8">
      <div className="flex flex-col items-start gap-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/12 text-amber-300">
            <CloudOff className="h-5 w-5" aria-hidden="true" />
          </span>
          <Badge variant="warning">Servidor online não configurado</Badge>
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-50 sm:text-2xl">
            {contextTitle}
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            As salas online com PIN e sincronização em tempo real ainda não estão conectadas
            a um servidor ativo neste ambiente. Para manter a integridade da experiência,
            nenhuma sala simulada é criada sem conexão real.
          </p>
          <p className="text-sm leading-relaxed text-slate-400">
            Você pode continuar utilizando normalmente todas as modalidades individuais e o
            Modo Apresentação local para Google Meet.
          </p>
        </div>

        <div className="mt-2 flex flex-wrap gap-3">
          <Link to="/apresentacao">
            <Button variant="presentation" size="md">
              <MonitorPlay className="h-4 w-4" aria-hidden="true" />
              Modo Apresentação Local
            </Button>
          </Link>
          <Link to="/modos">
            <Button variant="secondary" size="md">
              <Layers className="h-4 w-4" aria-hidden="true" />
              Central de Desafios
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  )
}
