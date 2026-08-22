import { useStore, formatHTG } from '../lib/store'
import { useT } from '../lib/useT'
import TopBar from './TopBar'

type View = 'dashboard' | 'wallet' | 'lobby'

export default function PlayerDashboard({ onNavigate }: { onNavigate: (v: View) => void }) {
  const t = useT()
  const { currentPlayer, state } = useStore()
  if (!currentPlayer) return null

  const myMatches = state.matches.filter(
    (m) => m.creatorId === currentPlayer.id || m.opponentId === currentPlayer.id,
  )
  const activeMatches = myMatches.filter((m) => m.status !== 'completed')
  const winRate = currentPlayer.matchesPlayed > 0 ? Math.round((currentPlayer.wins / currentPlayer.matchesPlayed) * 100) : 0

  return (
    <div className="min-h-screen">
      <TopBar title={t('dashboard')} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div>
          <h2 className="font-[Orbitron] text-2xl font-black text-white">{t('welcomeBack')}, {currentPlayer.username}</h2>
          <p className="text-fuchsia-400 text-xs font-bold uppercase tracking-wider mt-1">{t('eFootballMobileOnly')}</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label={t('balance')} value={formatHTG(currentPlayer.balance)} accent="text-amber-300" />
          <StatCard label={t('wins')} value={String(currentPlayer.wins)} accent="text-emerald-400" />
          <StatCard label={t('losses')} value={String(currentPlayer.losses)} accent="text-rose-400" />
          <StatCard label={t('matchesPlayed')} value={`${currentPlayer.matchesPlayed} (${winRate}%)`} accent="text-cyan-300" />
        </div>

        <div>
          <h3 className="font-[Orbitron] text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">{t('quickActions')}</h3>
          <div className="grid sm:grid-cols-3 gap-4">
            <ActionCard title={t('depositFunds')} desc={t('depositTitle')} color="cyan" onClick={() => onNavigate('wallet')} />
            <ActionCard title={t('createMatch')} desc={t('createMatchTitle')} color="fuchsia" onClick={() => onNavigate('lobby')} />
            <ActionCard title={t('viewLobby')} desc={t('publicQueue')} color="amber" onClick={() => onNavigate('lobby')} />
          </div>
        </div>

        <div>
          <h3 className="font-[Orbitron] text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">{t('matchLobby')}</h3>
          {activeMatches.length === 0 ? (
            <div className="card p-6 text-center text-slate-500 text-sm">{t('noActiveMatches')}</div>
          ) : (
            <div className="space-y-2">
              {activeMatches.map((m) => (
                <button
                  key={m.id}
                  onClick={() => onNavigate('lobby')}
                  className="card w-full flex items-center justify-between px-4 py-3 hover:border-cyan-400/40 transition text-left"
                >
                  <div>
                    <p className="font-bold text-white text-sm">{m.roomId}</p>
                    <p className="text-xs text-slate-500">{m.creatorUsername} {m.opponentUsername ? `vs ${m.opponentUsername}` : ''}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-amber-300 font-bold text-sm">{formatHTG(m.stake)}</p>
                    <StatusBadge status={m.status} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const t = useT()
  const map: Record<string, string> = {
    open: 'bg-cyan-400/10 text-cyan-300 border-cyan-400/30',
    locked: 'bg-amber-400/10 text-amber-300 border-amber-400/30',
    result_pending: 'bg-fuchsia-400/10 text-fuchsia-300 border-fuchsia-400/30',
    completed: 'bg-emerald-400/10 text-emerald-300 border-emerald-400/30',
  }
  const label: Record<string, string> = {
    open: t('open'),
    locked: t('locked'),
    result_pending: t('resultSubmitted'),
    completed: t('completed'),
  }
  return (
    <span className={`inline-block text-[10px] font-bold uppercase tracking-wider border rounded-full px-2 py-0.5 ${map[status]}`}>
      {label[status]}
    </span>
  )
}

function StatCard({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="card p-4">
      <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-1">{label}</p>
      <p className={`font-[Orbitron] text-xl font-black ${accent}`}>{value}</p>
    </div>
  )
}

function ActionCard({ title, desc, color, onClick }: { title: string; desc: string; color: 'cyan' | 'fuchsia' | 'amber'; onClick: () => void }) {
  const colors: Record<string, string> = {
    cyan: 'hover:border-cyan-400/50 hover:shadow-cyan-400/10',
    fuchsia: 'hover:border-fuchsia-400/50 hover:shadow-fuchsia-400/10',
    amber: 'hover:border-amber-400/50 hover:shadow-amber-400/10',
  }
  return (
    <button onClick={onClick} className={`card p-5 text-left transition hover:shadow-lg ${colors[color]}`}>
      <p className="font-bold text-white mb-1">{title}</p>
      <p className="text-xs text-slate-500">{desc}</p>
    </button>
  )
}
