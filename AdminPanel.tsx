import { useState } from 'react'
import { useStore, formatHTG } from '../lib/store'
import { useT } from '../lib/useT'
import TopBar from './TopBar'
import { StatusBadge } from './PlayerDashboard'

type Tab = 'funding' | 'matches' | 'chat' | 'proofs' | 'payments'

export default function AdminPanel() {
  const t = useT()
  const { state, approveFundingRequest, rejectFundingRequest, confirmWinner, updateChannel } = useStore()
  const [tab, setTab] = useState<Tab>('funding')
  const [viewProofUrl, setViewProofUrl] = useState<string | null>(null)
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null)
  const [channelNumbers, setChannelNumbers] = useState<Record<string, string>>({})
  const [savedChannelId, setSavedChannelId] = useState<string | null>(null)

  const pendingRequests = state.fundingRequests.filter((r) => r.status === 'pending')
  const activeMatches = state.matches.filter((m) => m.status !== 'completed')
  const resultPendingMatches = state.matches.filter((m) => m.status === 'result_pending')

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: 'funding', label: t('adminFundingReqs'), count: pendingRequests.length },
    { id: 'matches', label: t('adminActiveMatches'), count: activeMatches.length },
    { id: 'chat', label: t('adminChatLogs') },
    { id: 'proofs', label: t('adminResultProofs'), count: resultPendingMatches.length },
    { id: 'payments', label: t('adminPaymentNumbers') },
  ]

  return (
    <div className="min-h-screen">
      <TopBar title={t('adminCenter')} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <h2 className="font-[Orbitron] text-2xl font-black text-white">{t('adminCenter')}</h2>
          <div className="card px-4 py-2.5 flex items-center gap-2">
            <span className="text-[11px] uppercase tracking-wider text-slate-500">{t('houseBalance')}</span>
            <span className="font-[Orbitron] font-bold text-amber-300">{formatHTG(state.houseBalance)}</span>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap border-b border-white/10 pb-3">
          {tabs.map((tb) => (
            <button
              key={tb.id}
              onClick={() => setTab(tb.id)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 ${
                tab === tb.id ? 'bg-fuchsia-500 text-black' : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {tb.label}
              {typeof tb.count === 'number' && tb.count > 0 && (
                <span className="bg-black/30 text-[10px] rounded-full px-1.5 py-0.5">{tb.count}</span>
              )}
            </button>
          ))}
        </div>

        {tab === 'funding' && (
          <div className="space-y-2">
            {state.fundingRequests.length === 0 ? (
              <div className="card p-8 text-center text-slate-500 text-sm">{t('noPending')}</div>
            ) : (
              state.fundingRequests.map((r) => (
                <div key={r.id} className="card p-4 flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <p className="font-bold text-white text-sm">{r.username} &middot; {r.channelName}</p>
                    <p className="text-xs text-slate-500">{new Date(r.createdAt).toLocaleString()}</p>
                  </div>
                  <p className="font-[Orbitron] font-bold text-amber-300">{formatHTG(r.amount)}</p>
                  <button onClick={() => setViewProofUrl(r.proofDataUrl)} className="btn-secondary !py-1.5 text-xs">{t('viewProof')}</button>
                  {r.status === 'pending' ? (
                    <div className="flex gap-2">
                      <button onClick={() => approveFundingRequest(r.id)} className="btn-primary !py-1.5 text-xs">{t('approve')}</button>
                      <button onClick={() => rejectFundingRequest(r.id)} className="btn-danger !py-1.5 text-xs">{t('reject')}</button>
                    </div>
                  ) : (
                    <ReqBadge status={r.status} />
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'payments' && (
          <div className="card p-5 space-y-5">
            <div>
              <h3 className="font-[Orbitron] text-lg font-black text-white">{t('adminPaymentNumbers')}</h3>
              <p className="text-sm text-slate-500 mt-1">{t('adminPaymentNumbersHelp')}</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {state.channels.map((channel) => {
                const value = channelNumbers[channel.id] ?? channel.number
                return (
                  <div key={channel.id} className="bg-black/30 border border-white/5 rounded-xl p-4 space-y-3">
                    <label className="block">
                      <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">{channel.name}</span>
                      <input
                        value={value}
                        onChange={(e) => {
                          setSavedChannelId(null)
                          setChannelNumbers((current) => ({ ...current, [channel.id]: e.target.value }))
                        }}
                        className="input"
                        inputMode="tel"
                        aria-label={`${channel.name} ${t('paymentNumber')}`}
                      />
                    </label>
                    <button
                      onClick={() => {
                        updateChannel(channel.id, value)
                        setSavedChannelId(channel.id)
                      }}
                      className="btn-primary !py-1.5 text-xs"
                    >
                      {savedChannelId === channel.id ? t('saved') : t('save')}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {tab === 'matches' && (
          <div className="grid sm:grid-cols-2 gap-4">
            {activeMatches.length === 0 ? (
              <div className="card p-8 text-center text-slate-500 text-sm col-span-2">{t('noActiveMatches')}</div>
            ) : (
              activeMatches.map((m) => (
                <div key={m.id} className="card p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-[Orbitron] font-bold text-white">{m.roomId}</p>
                    <StatusBadge status={m.status} />
                  </div>
                  <p className="text-xs text-slate-500">{m.creatorUsername} vs {m.opponentUsername ?? '—'}</p>
                  <p className="text-amber-300 font-bold">{formatHTG(m.stake * 2)} {t('totalPool')}</p>
                  <button onClick={() => { setSelectedMatchId(m.id); setTab('chat') }} className="btn-secondary w-full text-xs !py-1.5">{t('adminChatLogs')}</button>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'chat' && (
          <div className="grid sm:grid-cols-[220px_1fr] gap-4">
            <div className="space-y-2">
              {state.matches.length === 0 && <p className="text-slate-500 text-sm">{t('noActiveMatches')}</p>}
              {state.matches.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedMatchId(m.id)}
                  className={`w-full text-left card px-3 py-2 text-sm transition ${selectedMatchId === m.id ? 'border-fuchsia-400/60' : ''}`}
                >
                  <p className="font-bold text-white">{m.roomId}</p>
                  <p className="text-xs text-slate-500">{m.messages.length} msgs</p>
                </button>
              ))}
            </div>
            <div className="card p-4">
              {(() => {
                const m = state.matches.find((mm) => mm.id === selectedMatchId)
                if (!m) return <p className="text-slate-500 text-sm">{t('noMessagesYet')}</p>
                return (
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {m.messages.length === 0 ? (
                      <p className="text-slate-500 text-sm">{t('noMessagesYet')}</p>
                    ) : (
                      m.messages.map((msg) => (
                        <div key={msg.id} className="text-sm bg-white/5 rounded-lg px-3 py-2">
                          <span className="font-bold text-cyan-300">{msg.senderUsername}: </span>
                          <span className="text-slate-200">{msg.text}</span>
                          <span className="block text-[10px] text-slate-600 mt-0.5">{new Date(msg.ts).toLocaleString()}</span>
                        </div>
                      ))
                    )}
                  </div>
                )
              })()}
            </div>
          </div>
        )}

        {tab === 'proofs' && (
          <div className="space-y-3">
            {resultPendingMatches.length === 0 ? (
              <div className="card p-8 text-center text-slate-500 text-sm">{t('noPending')}</div>
            ) : (
              resultPendingMatches.map((m) => (
                <div key={m.id} className="card p-5 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <p className="font-[Orbitron] font-bold text-white">{m.roomId}</p>
                    <p className="text-amber-300 font-bold">{formatHTG(m.stake * 2)} {t('totalPool')}</p>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[m.creatorId, m.opponentId].filter(Boolean).map((pid) => {
                      const proof = m.proofs.find((p) => p.userId === pid)
                      const username = pid === m.creatorId ? m.creatorUsername : m.opponentUsername
                      return (
                        <div key={pid} className="bg-black/30 border border-white/5 rounded-lg p-3">
                          <p className="text-sm font-bold text-white mb-1">{username}</p>
                          {proof ? (
                            <>
                              <button onClick={() => setViewProofUrl(proof.proofDataUrl)} className="btn-secondary !py-1 text-xs mb-1.5">{t('viewProof')}</button>
                              <p className="text-xs text-slate-400">{t('claims')}: {proof.claimedWinnerId === m.creatorId ? m.creatorUsername : m.opponentUsername}</p>
                            </>
                          ) : (
                            <p className="text-xs text-slate-600">{t('noProofYet')}</p>
                          )}
                        </div>
                      )
                    })}
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                    <span className="text-xs text-slate-400 mr-2">{t('selectWinner')}:</span>
                    <button onClick={() => confirmWinner(m.id, m.creatorId)} className="btn-primary !py-1.5 text-xs">{m.creatorUsername}</button>
                    {m.opponentId && (
                      <button onClick={() => confirmWinner(m.id, m.opponentId!)} className="btn-primary !py-1.5 text-xs">{m.opponentUsername}</button>
                    )}
                    <span className="ml-auto text-[11px] text-slate-500">
                      {t('payout')}: {formatHTG(Math.round(m.stake * 2 * 0.95 * 100) / 100)} &middot; {t('platformFee')}: {formatHTG(Math.round(m.stake * 2 * 0.05 * 100) / 100)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {viewProofUrl && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6" onClick={() => setViewProofUrl(null)}>
          <div className="max-w-2xl w-full bg-[#0d0d16] border border-white/10 rounded-2xl p-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end mb-2">
              <button onClick={() => setViewProofUrl(null)} className="btn-secondary !py-1 text-xs">{t('close')}</button>
            </div>
            {viewProofUrl.startsWith('data:image') ? (
              <img src={viewProofUrl} alt="proof" className="w-full rounded-lg" />
            ) : (
              <a href={viewProofUrl} download className="text-cyan-400 underline text-sm">{t('viewProof')}</a>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function ReqBadge({ status }: { status: 'approved' | 'rejected' }) {
  const t = useT()
  const map = { approved: 'bg-emerald-400/10 text-emerald-300 border-emerald-400/30', rejected: 'bg-rose-400/10 text-rose-300 border-rose-400/30' }
  return <span className={`text-[10px] font-bold uppercase tracking-wider border rounded-full px-2.5 py-1 ${map[status]}`}>{t(status)}</span>
}
