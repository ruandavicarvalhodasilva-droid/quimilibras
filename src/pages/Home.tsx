import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowRight,
  Atom,
  BookOpenCheck,
  CheckCircle2,
  FlaskConical,
  Hand,
  Keyboard,
  Layers,
  MonitorPlay,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { MolecularBackdrop } from '@/components/layout/MolecularBackdrop'

const modalities = [
  {
    id: 'libras',
    title: 'Reconhecendo Libras',
    badge: 'Língua & Conceito',
    badgeVariant: 'libras' as const,
    icon: Hand,
    accent: 'text-violet-300 bg-violet-500/15 border-violet-400/25',
    description:
      'Observe vídeos ou imagens validadas de sinais em Libras e associe cada sinal ao conceito químico correspondente, com legendas e notas linguísticas.',
    objective: 'Fortalecer o reconhecimento terminológico da Química em Libras.',
    meta: 'Mídia validada + legendas',
    to: '/modos',
  },
  {
    id: 'chemistry',
    title: 'Desafio Químico',
    badge: '7 Eixos Científicos',
    badgeVariant: 'chemistry' as const,
    icon: FlaskConical,
    accent: 'text-blue-300 bg-blue-500/15 border-blue-400/25',
    description:
      'Questões comentadas sobre átomos, elementos, moléculas, substâncias, ligações, transformações químicas e tabela periódica com cronômetro configurável.',
    objective: 'Consolidar fundamentos científicos com feedback imediato e explicações.',
    meta: '4 alternativas + explicação',
    to: '/modos',
  },
  {
    id: 'inclusive',
    title: 'Conexão Inclusiva',
    badge: 'Associação Multimodal',
    badgeVariant: 'inclusive' as const,
    icon: Layers,
    accent: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/25',
    description:
      'Atividades de correspondência que conectam conceitos químicos, fórmulas, representações moleculares e registros de sinais em Libras.',
    objective: 'Integrar representação visual científica e comunicação inclusiva.',
    meta: 'Pares interativos acessíveis',
    to: '/modos',
  },
]

const projectPillars = [
  {
    icon: BookOpenCheck,
    title: 'Rigor Científico',
    description:
      'Banco de questões estruturado sobre os pilares da Química Geral, revisado para clareza conceitual e sem simplificações incorretas.',
  },
  {
    icon: ShieldCheck,
    title: 'Respeito à Libras',
    description:
      'Nenhum sinal é inventado ou improvisado. O sistema distingue claramente mídias validadas de espaços reservados para curadoria por intérpretes.',
  },
  {
    icon: MonitorPlay,
    title: 'Pronto para o Google Meet',
    description:
      'Modo Apresentação dedicado em 1920×1080 com tipografia ampliada, revelação controlada de respostas e navegação completa por teclado.',
  },
  {
    icon: Keyboard,
    title: 'Acessibilidade & Leveza',
    description:
      'Alto contraste, foco visível, alternativas visuais às informações sonoras e arquitetura otimizada para rodar com fluidez em notebooks de entrada.',
  },
]

export default function Home() {
  const { hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      target?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [hash])

  return (
    <div className="relative">
      <MolecularBackdrop />

      {/* HERO */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-24 lg:pt-18">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="space-y-6 lg:col-span-7"
          >
            <Badge variant="inclusive" className="px-3.5 py-1.5 text-xs">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Plataforma Educacional Interativa • Química + Libras
            </Badge>

            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-50 sm:text-5xl lg:text-[3.35rem]">
              Conectando a linguagem científica da{' '}
              <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-violet-400 bg-clip-text text-transparent">
                Química
              </span>{' '}
              à comunicação em{' '}
              <span className="text-cyan-300">Libras</span>.
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              O <strong className="font-semibold text-slate-100">QUIMILIBRAS</strong> é uma
              experiência interativa criada para aproximar o ensino de Química da Língua
              Brasileira de Sinais — unindo desafios gamificados, respeito linguístico e
              um modo exclusivo para apresentações universitárias pelo Google Meet.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link to="/modos">
                <Button variant="primary" size="xl">
                  Iniciar Experiência
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Button>
              </Link>

              <a href="#conhecer-projeto">
                <Button variant="secondary" size="xl">
                  Conhecer o Projeto
                </Button>
              </a>

              <Link to="/apresentacao">
                <Button variant="presentation" size="lg">
                  <MonitorPlay className="h-4 w-4" aria-hidden="true" />
                  Modo Apresentação
                </Button>
              </Link>
            </div>

            {/* Indicadores rápidos */}
            <dl className="grid max-w-xl grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Modalidades
                </dt>
                <dd className="mt-1 font-[var(--font-mono)] text-xl font-semibold text-slate-100">
                  03 trilhas
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Eixos Químicos
                </dt>
                <dd className="mt-1 font-[var(--font-mono)] text-xl font-semibold text-cyan-300">
                  07 temas
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Apresentação
                </dt>
                <dd className="mt-1 font-[var(--font-mono)] text-xl font-semibold text-violet-300">
                  1080p Meet
                </dd>
              </div>
            </dl>
          </motion.div>

          {/* Painel Visual Científico + Libras */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: 'easeOut' }}
            className="lg:col-span-5"
          >
            <Card className="relative overflow-hidden p-6 sm:p-7">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-400/15 text-cyan-300">
                    <Atom className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                      Ponte Conceitual
                    </p>
                    <p className="text-sm font-semibold text-slate-100">
                      Molécula de Água — H₂O
                    </p>
                  </div>
                </div>
                <Badge variant="chemistry">Covalente Polar</Badge>
              </div>

              {/* Ilustração vetorial científica leve */}
              <div className="my-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col items-center justify-center rounded-xl border border-white/10 bg-[#071124]/80 p-4">
                  <svg
                    viewBox="0 0 180 124"
                    className="h-28 w-full max-w-[180px]"
                    role="img"
                    aria-label="Representação molecular da água H2O com ângulo de 104,5 graus entre os átomos de hidrogênio e oxigênio"
                  >
                    {/* Ligações covalentes */}
                    <line
                      x1="90"
                      y1="44"
                      x2="44"
                      y2="86"
                      stroke="#38BDF8"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <line
                      x1="90"
                      y1="44"
                      x2="136"
                      y2="86"
                      stroke="#38BDF8"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    {/* Arco de ângulo */}
                    <path
                      d="M 73 60 A 22 22 0 0 0 107 60"
                      fill="none"
                      stroke="#A78BFA"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    <text
                      x="90"
                      y="82"
                      textAnchor="middle"
                      fill="#CBD5E1"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      104,5°
                    </text>
                    {/* Oxigênio */}
                    <circle cx="90" cy="40" r="21" fill="#2563EB" stroke="#93C5FD" strokeWidth="2" />
                    <text
                      x="90"
                      y="45"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="15"
                      fontWeight="700"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      O
                    </text>
                    {/* Hidrogênios */}
                    <circle cx="40" cy="90" r="14" fill="#0E7490" stroke="#67E8F9" strokeWidth="2" />
                    <text
                      x="40"
                      y="95"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="12"
                      fontWeight="700"
                    >
                      H
                    </text>
                    <circle cx="140" cy="90" r="14" fill="#0E7490" stroke="#67E8F9" strokeWidth="2" />
                    <text
                      x="140"
                      y="95"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="12"
                      fontWeight="700"
                    >
                      H
                    </text>
                  </svg>
                  <span className="mt-2 font-[var(--font-mono)] text-xs text-slate-400">
                    Geometria angular
                  </span>
                </div>

                {/* Slot transparente de Libras */}
                <div className="flex flex-col justify-between rounded-xl border border-violet-400/25 bg-violet-950/20 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-200">
                      <Hand className="h-3.5 w-3.5" aria-hidden="true" />
                      Sinal em Libras
                    </span>
                    <Badge variant="warning" className="px-2 py-0.5 text-[10px]">
                      Curadoria
                    </Badge>
                  </div>
                  <p className="my-3 text-xs leading-relaxed text-slate-300">
                    Espaço preparado para vídeo ou imagem validada do sinal de{' '}
                    <strong className="text-slate-100">Água / Molécula</strong> por
                    intérprete ou glossário oficial.
                  </p>
                  <div className="rounded-lg border border-white/10 bg-[#071124]/70 px-2.5 py-1.5 text-[11px] text-slate-400">
                    Legenda CC ativa • Sem sinais improvisados
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-emerald-400/20 bg-emerald-500/8 px-4 py-3 text-xs text-emerald-200">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  Interatividade real: pontuação, cronômetro e revisão científica.
                </span>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* MULTIPLAYER ONLINE */}
      <section
        aria-labelledby="titulo-multiplayer"
        className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8"
      >
        <div className="surface-card rounded-3xl border-cyan-400/20 p-6 sm:p-8 lg:p-10">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="inclusive">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  Multiplayer Online
                </Badge>
                <Badge variant="libras">PIN + QR Code • Sem cadastro</Badge>
              </div>
              <h2
                id="titulo-multiplayer"
                className="text-2xl font-bold text-slate-50 sm:text-3xl"
              >
                Crie uma sala ao vivo ou entre pelo código PIN
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Gere uma sala online em segundos com PIN exclusivo e QR Code para que
                participantes entrem pelo celular ou computador — sem exigir conta ou
                cadastro.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
              <Link to="/multiplayer/criar" className="w-full sm:w-auto">
                <Button variant="primary" size="xl" className="w-full">
                  <QrCode className="h-5 w-5" aria-hidden="true" />
                  Criar Sala
                </Button>
              </Link>
              <Link to="/entrar" className="w-full sm:w-auto">
                <Button variant="violet" size="xl" className="w-full">
                  Entrar em Sala
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* MODALIDADES */}
      <section
        aria-labelledby="titulo-modalidades"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-2">
            <Badge variant="default">Experiências Interativas</Badge>
            <h2
              id="titulo-modalidades"
              className="text-2xl font-bold text-slate-50 sm:text-3xl"
            >
              Três modalidades para aprender, associar e incluir
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Cada trilha possui objetivo pedagógico definido, níveis configuráveis e
              feedback imediato para estudo individual ou condução em sala.
            </p>
          </div>
          <Link to="/modos">
            <Button variant="outline">
              Abrir Central de Desafios
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {modalities.map((mode) => {
            const Icon = mode.icon
            return (
              <Card key={mode.id} interactive className="flex flex-col justify-between">
                <div>
                  <CardHeader className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${mode.accent}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <Badge variant={mode.badgeVariant}>{mode.badge}</Badge>
                    </div>
                    <CardTitle className="text-xl">{mode.title}</CardTitle>
                    <CardDescription>{mode.description}</CardDescription>
                  </CardHeader>

                  <CardContent>
                    <div className="rounded-xl border border-white/8 bg-[#071124]/60 p-3.5 text-xs text-slate-300">
                      <span className="font-semibold text-slate-200">Objetivo: </span>
                      {mode.objective}
                    </div>
                  </CardContent>
                </div>

                <CardFooter className="border-t border-white/8 pt-4">
                  <span className="font-[var(--font-mono)] text-xs text-slate-400">
                    {mode.meta}
                  </span>
                  <Link
                    to={mode.to}
                    className="inline-flex items-center gap-1 text-sm font-medium text-cyan-300 transition-colors hover:text-cyan-200"
                  >
                    Explorar
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      </section>

      {/* CONHECER O PROJETO */}
      <section
        id="conhecer-projeto"
        aria-labelledby="titulo-projeto"
        className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="surface-card rounded-3xl p-6 sm:p-10 lg:p-12">
          <div className="max-w-3xl space-y-3">
            <Badge variant="libras">Sobre o QUIMILIBRAS</Badge>
            <h2 id="titulo-projeto" className="text-2xl font-bold text-slate-50 sm:text-3xl">
              Proposta acadêmica, compromisso linguístico e inclusão real
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              O ensino de Ciências frequentemente cria barreiras terminológicas para
              estudantes surdos. O QUIMILIBRAS foi concebido como uma plataforma aberta e
              modular que articula conceitos fundamentais da Química com espaços
              estruturados para a Língua Brasileira de Sinais, respeitando suas
              particularidades linguísticas e preparando o terreno para mediação coletiva
              em aulas e seminários universitários.
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {projectPillars.map((pillar) => {
              const Icon = pillar.icon
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-white/10 bg-[#071124]/65 p-5"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-cyan-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-slate-100">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {pillar.description}
                  </p>
                </div>
              )
            })}
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-cyan-400/20 bg-cyan-400/6 p-5 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-cyan-200">
                Vai apresentar em uma reunião universitária pelo Google Meet?
              </p>
              <p className="text-sm text-slate-300">
                Use o Modo Apresentação com tela limpa, texto ampliado e controles exclusivos
                por teclado para conduzir a participação pelo chat.
              </p>
            </div>
            <Link to="/apresentacao" className="shrink-0">
              <Button variant="presentation" size="lg">
                <MonitorPlay className="h-4 w-4" aria-hidden="true" />
                Abrir Modo Apresentação
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
