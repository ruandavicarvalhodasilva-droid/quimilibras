import { Component, lazy, Suspense, type ErrorInfo, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import Home from '@/pages/Home'

const Modes = lazy(() => import('@/pages/Modes'))
const LibrasGame = lazy(() => import('@/pages/LibrasGame'))
const ChemistryGame = lazy(() => import('@/pages/ChemistryGame'))
const InclusiveGame = lazy(() => import('@/pages/InclusiveGame'))
const Results = lazy(() => import('@/pages/Results'))
const PresentationMode = lazy(() => import('@/pages/PresentationMode'))
const CreateRoom = lazy(() => import('@/pages/CreateRoom'))
const JoinRoom = lazy(() => import('@/pages/JoinRoom'))
const HostLobby = lazy(() => import('@/pages/HostLobby'))
const ParticipantLobby = lazy(() => import('@/pages/ParticipantLobby'))
const AvatarPrototype = lazy(() => import('@/pages/AvatarPrototype'))
const SignQuizGame = lazy(() => import('@/pages/SignQuizGame'))

function RouteFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[50vh] items-center justify-center px-4 text-sm text-slate-400"
    >
      Carregando ambiente...
    </div>
  )
}

class RouteErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,
      message: error?.message || 'Ocorreu um erro inesperado ao carregar esta página.',
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[QUIMILIBRAS RouteErrorBoundary]', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="mx-auto flex min-h-[60dvh] max-w-xl flex-col items-center justify-center px-4 py-12 text-center"
        >
          <div className="w-full rounded-2xl border border-rose-400/30 bg-[#0B1730]/95 p-6 shadow-xl">
            <h1 className="text-lg font-bold text-rose-200">
              Não foi possível exibir esta tela
            </h1>
            <p className="mt-2 text-xs text-slate-300">{this.state.message}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-500 cursor-pointer"
              >
                Recarregar sala
              </button>
              <a
                href="/"
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
              >
                Voltar para o início
              </a>
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-[100dvh] flex-col bg-[#071124] text-[#F1F5F9]">
        <Navbar />
        <main id="conteudo-principal" className="flex-1">
          <RouteErrorBoundary>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/modos" element={<Modes />} />
                <Route path="/jogar/libras" element={<LibrasGame />} />
                <Route path="/jogar/qual-sinal" element={<SignQuizGame />} />
                <Route path="/jogar/quimica" element={<ChemistryGame />} />
                <Route path="/jogar/inclusiva" element={<InclusiveGame />} />
                <Route path="/resultados" element={<Results />} />
                <Route path="/apresentacao" element={<PresentationMode />} />
                <Route path="/multiplayer/criar" element={<CreateRoom />} />
                <Route path="/entrar" element={<JoinRoom />} />
                <Route path="/sala/:roomId/host" element={<HostLobby />} />
                <Route path="/sala/:roomId/participante" element={<ParticipantLobby />} />
                <Route path="/avatar-3d" element={<AvatarPrototype />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </RouteErrorBoundary>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}

export default App
