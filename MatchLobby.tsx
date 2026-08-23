import { useState } from 'react'
import { useStore, formatHTG } from '../lib/store'
import { useT } from '../lib/useT'
import TopBar from './TopBar'
import { StatusBadge } from './PlayerDashboard'

export default function MatchLobby({ onBack, onOpenMatch }: { onBack: () => void; onOpenMatch: (id: string) => void }) {
  const t = useT()
  const { state, currentPlayer, createMatch, acceptMatch } = useStore()
  const [roomId, setRoomId] = useState('')
  const [stake, setStake] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  if (!currentPlayer) return null

  function generateRoomId() {
    setRoomId(`EFB-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`)
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)
    const res = createMatch(roomId, parseFloat(stake))
    if (!res.ok) {
      setError(t(res.error as any))
      return
    }
    setRoomId('')
    setStake('')
    setNotice(t('matchCreatedMsg'))
  }

  function handleAccept(matchId: string) {
    setError(null)
    const res = acceptMatch(matchId)
    if (!res.ok) {
      setError(t(res.error as any))
      return
    }
    onOpenMatch(matchId)
  }

  const openMatches = state.matches.filter((m) => m.status === 'open')

  return (
    <div className="min-h-screen">
      <TopBar title={t('matchLobby')} />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <button onClick={onBack} className="text-cyan-400 text-sm font-semibold hover:underline">&larr; {t('backToDashboard')}</button>

        <div className="rounded-xl border border-fuchsia-400/30 bg-fuchsia-400/5 px-4 py-3 text-fuchsia-300 text-sm font-semibold text-center">
          {t('mobileOnlyNotice')}
        </div>

        <div className="card p-6">
          <h2 className="font-[Orbitron] text-xl font-black text-white mb-4">{t('createMatchTitle')}</h2>
          <form onSubmit={handleCreate} className="grid sm:grid-cols-[1fr_1fr_auto] gap-4 items-end">
            <label className="block">
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">{t('roomId')}</span>
              <div className="flex gap-2">
                <input value={roomId} onChange={(e) => setRoomId(e.target.value)} className="input" placeholder="EFB-XXXX-000" />
                <button type="button" onClick={generateRoomId} className="btn-secondary !px-3 text-xs whitespace-nowrap">{t('generateRoomId')}</button>
              </div>
            </label>
            <label className="block">
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">{t('stakeHtg')}</span>
              <input type="number" min="1" step="0.01" value={stake} onChange={(e) => setStake(e.target.value)} className="input" placeholder="0.00" />
            </label>
            <button type="submit" className="btn-primary whitespace-nowrap">{t('createChallenge')}</button>
          </form>
          {error && <p className="text-rose-400 text-sm font-medium mt-4 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">{error}</p>}
          {notice && <p className="text-emerald-400 text-sm font-medium mt-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-2">{notice}</p>}
        </div>

        <div>
          <h3 className="font-[Orbitron] text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">{t('publicQueue')}</h3>
          {openMatches.length === 0 ? (
            <div className="card p-8 text-center text-slate-500 text-sm">{t('noOpenMatches')}</div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {openMatches.map((m) => (
                <div key={m.id} className="card p-4 flex flex-col gap-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-[Orbitron] font-bold text-white">{m.roomId}</p>
                      <p className="text-xs text-slate-500">{t('createdBy')}: {m.creatorUsername}</p>
                    </div>
                    <StatusBadge status={m.status} />
                  </div>
                  <p className="text-amber-300 font-bold text-lg">{formatHTG(m.stake)}</p>
                  <button
                    onClick={() => handleAccept(m.id)}
                    disabled={m.creatorId === currentPlayer.id}
                    className="btn-primary w-full text-sm"
                  >
                    {t('acceptMatch')}
                  </button>
                  {m.creatorId === currentPlayer.id && <p className="text-[11px] text-slate-500 text-center">{t('cannotAcceptOwn')}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        <MyMatches onOpenMatch={onOpenMatch} />
      </div>
    </div>
  )
}

function MyMatches({ onOpenMatch }: { onOpenMatch: (id: string) => void }) {
  const t = useT()
  const { state, currentPlayer } = useStore()
  if (!currentPlayer) return null
  const mine = state.matches.filter(
    (m) => (m.creatorId === currentPlayer.id || m.opponentId === currentPlayer.id) && m.status !== 'open',
  )
  if (mine.length === 0) return null
  return (
    <div>
      <h3 className="font-[Orbitron] text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">{t('matchRoom')}</h3>
      <div className="space-y-2">
        {mine.map((m) => (
          <button key={m.id} onClick={() => onOpenMatch(m.id)} className="card w-full flex items-center justify-between px-4 py-3 hover:border-cyan-400/40 transition text-left">
            <div>
              <p className="font-bold text-white text-sm">{m.roomId}</p>
              <p className="text-xs text-slate-500">{m.creatorUsername} vs {m.opponentUsername ?? '—'}</p>
            </div>
            <div className="text-right">
              <p className="text-amber-300 font-bold text-sm">{formatHTG(m.stake * 2)}</p>
              <StatusBadge status={m.status} />
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
