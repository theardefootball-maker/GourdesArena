import { useState } from 'react'
import { useStore, formatHTG } from '../lib/store'
import { useT } from '../lib/useT'
import { readFileAsDataUrl } from '../lib/files'
import TopBar from './TopBar'
import { StatusBadge } from './PlayerDashboard'

export default function MatchRoom({ matchId, onBack }: { matchId: string; onBack: () => void }) {
  const t = useT()
  const { state, currentPlayer, sendMessage, submitResultProof } = useStore()
  const [text, setText] = useState('')
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [claim, setClaim] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const match = state.matches.find((m) => m.id === matchId)
  if (!match || !currentPlayer) return null

  const isParticipant = match.creatorId === currentPlayer.id || match.opponentId === currentPlayer.id
  const opponentName = match.creatorId === currentPlayer.id ? match.opponentUsername : match.creatorUsername
  const myProof = match.proofs.find((p) => p.userId === currentPlayer.id)
  const otherProof = match.proofs.find((p) => p.userId !== currentPlayer.id)
  const totalPool = match.stake * 2

  function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    sendMessage(matchId, text)
    setText('')
  }

  async function handleSubmitProof(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)
    if (!proofFile) {
      setError(t('fillFields'))
      return
    }
    const dataUrl = await readFileAsDataUrl(proofFile)
    const winnerId = claim ? currentPlayer!.id : (match.creatorId === currentPlayer!.id ? match.opponentId! : match.creatorId)
    submitResultProof(matchId, proofFile.name, dataUrl, winnerId!)
    setProofFile(null)
    setNotice(t('proofSubmittedMsg'))
  }

  if (!isParticipant) {
    return (
      <div className="min-h-screen">
        <TopBar title={t('matchRoom')} />
        <div className="max-w-3xl mx-auto px-4 py-8">
          <button onClick={onBack} className="text-cyan-400 text-sm font-semibold hover:underline">&larr; {t('backToDashboard')}</button>
          <p className="text-slate-400 mt-6">{t('invalidCreds')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <TopBar title={t('matchRoom')} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <button onClick={onBack} className="text-cyan-400 text-sm font-semibold hover:underline">&larr; {t('backToDashboard')}</button>

        <div className="card p-5 flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="font-[Orbitron] text-xl font-black text-white">{match.roomId}</p>
            <p className="text-xs text-slate-500 mt-1">{match.creatorUsername} vs {match.opponentUsername ?? '—'}</p>
          </div>
          <div className="text-right">
            <p className="text-[11px] uppercase tracking-wider text-slate-500">{t('prizePool')}</p>
            <p className="font-[Orbitron] text-lg font-bold text-amber-300">{formatHTG(totalPool)}</p>
          </div>
          <StatusBadge status={match.status} />
        </div>

        {match.status === 'completed' && (
          <div className="rounded-xl border border-emerald-400/40 bg-emerald-400/5 p-5 text-center">
            <p className="text-emerald-300 font-bold text-lg font-[Orbitron]">{t('matchCompleted')}</p>
            <p className="text-white mt-1">{t('winnerIs')}: <span className="font-bold">{match.winnerId === match.creatorId ? match.creatorUsername : match.opponentUsername}</span></p>
            <p className="text-slate-400 text-sm mt-2">{t('payout')}: {formatHTG(Math.round(totalPool * 0.95 * 100) / 100)}</p>
          </div>
        )}

        {match.status === 'locked' && (
          <div className="rounded-lg border border-amber-400/30 bg-amber-400/5 px-4 py-2.5 text-amber-300 text-sm font-medium">
            {t('fundsLocked')}
          </div>
        )}

        <div className="card p-5">
          <h3 className="font-[Orbitron] text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">{t('chatWith')} {opponentName ?? '—'}</h3>
          <div className="h-64 overflow-y-auto bg-black/30 rounded-lg p-3 space-y-2 mb-3 border border-white/5">
            {match.messages.length === 0 ? (
              <p className="text-slate-600 text-sm text-center mt-10">{t('noMessagesYet')}</p>
            ) : (
              match.messages.map((m) => (
                <div key={m.id} className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${m.senderId === currentPlayer.id ? 'ml-auto bg-cyan-400/15 text-cyan-100' : 'bg-white/5 text-slate-200'}`}>
                  <p className="text-[10px] uppercase tracking-wider opacity-60 mb-0.5">{m.senderId === currentPlayer.id ? t('you') : m.senderUsername}</p>
                  {m.text}
                </div>
              ))
            )}
          </div>
          <form onSubmit={handleSend} className="flex gap-2">
            <input value={text} onChange={(e) => setText(e.target.value)} className="input flex-1" placeholder={t('typeMessage')} />
            <button type="submit" className="btn-primary !px-5">{t('send')}</button>
          </form>
        </div>

        {match.status !== 'completed' && (
          <div className="card p-5">
            <h3 className="font-[Orbitron] text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">{t('submitResult')}</h3>

            {myProof ? (
              <p className="text-emerald-400 text-sm font-medium bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-2">{t('yourProofSubmitted')}</p>
            ) : (
              <form onSubmit={handleSubmitProof} className="space-y-4">
                <label className="block">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">{t('resultProof')}</span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setProofFile(e.target.files?.[0] ?? null)}
                    className="block w-full text-sm text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-cyan-400 file:text-black file:font-bold file:text-xs hover:file:bg-cyan-300"
                  />
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-300">
                  <input type="checkbox" checked={claim} onChange={(e) => setClaim(e.target.checked)} className="w-4 h-4 accent-cyan-400" />
                  {t('claimWinner')}
                </label>
                {error && <p className="text-rose-400 text-sm font-medium bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">{error}</p>}
                {notice && <p className="text-emerald-400 text-sm font-medium bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-2">{notice}</p>}
                <button type="submit" className="btn-primary w-full">{t('submitProof')}</button>
              </form>
            )}

            {otherProof && (
              <p className="text-cyan-300 text-sm font-medium mt-3">{t('opponentProofSubmitted')}</p>
            )}
            {myProof && !otherProof && (
              <p className="text-slate-400 text-sm mt-3">{t('waitingOpponent')}</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
