import { useState } from 'react'
import { StoreProvider, useStore } from './lib/store'
import LoginScreen from './components/LoginScreen'
import PlayerDashboard from './components/PlayerDashboard'
import WalletPanel from './components/WalletPanel'
import MatchLobby from './components/MatchLobby'
import MatchRoom from './components/MatchRoom'
import AdminPanel from './components/AdminPanel'

type View = 'dashboard' | 'wallet' | 'lobby' | { match: string }

function AppShell() {
  const { session } = useStore()
  const [view, setView] = useState<View>('dashboard')

  if (session.role === 'guest') return <LoginScreen />
  if (session.role === 'admin') return <AdminPanel />

  if (typeof view === 'object') {
    return <MatchRoom matchId={view.match} onBack={() => setView('lobby')} />
  }
  if (view === 'wallet') return <WalletPanel onBack={() => setView('dashboard')} />
  if (view === 'lobby') return <MatchLobby onBack={() => setView('dashboard')} onOpenMatch={(id) => setView({ match: id })} />
  return <PlayerDashboard onNavigate={(v) => setView(v)} />
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  )
}
