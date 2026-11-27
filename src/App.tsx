import { lazy, Suspense } from 'react'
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

export function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-[100dvh] flex-col bg-[#071124] text-[#F1F5F9]">
        <Navbar />
        <main id="conteudo-principal" className="flex-1">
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
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}

export default App
