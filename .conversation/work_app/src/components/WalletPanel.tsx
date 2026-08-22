import { useState } from 'react'
import { useStore, formatHTG } from '../lib/store'
import { useT } from '../lib/useT'
import { readFileAsDataUrl } from '../lib/files'
import TopBar from './TopBar'

export default function WalletPanel({ onBack }: { onBack: () => void }) {
  const t = useT()
  const { state, currentPlayer, submitFundingRequest } = useStore()
  const [channelId, setChannelId] = useState(state.channels[0]?.id ?? '')
  const [amount, setAmount] = useState('')
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [copied, setCopied] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const channel = state.channels.find((c) => c.id === channelId) ?? state.channels[0]

  async function copyNumber() {
    if (!channel) return
    try {
      await navigator.clipboard.writeText(channel.number)
    } catch {
      // clipboard unavailable, ignore
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)
    const amt = parseFloat(amount)
    if (!channel || !amt || amt <= 0) {
      setError(t('fillFields'))
      return
    }
    if (!proofFile) {
      setError(t('fillFields'))
      return
    }
    const dataUrl = await readFileAsDataUrl(proofFile)
    submitFundingRequest(channel.name, amt, proofFile.name, dataUrl)
    setAmount('')
    setProofFile(null)
    setNotice(t('topUpLogged'))
    const input = document.getElementById('proof-input') as HTMLInputElement | null
    if (input) input.value = ''
  }

  if (!currentPlayer) return null
  const myRequests = state.fundingRequests.filter((r) => r.userId === currentPlayer.id)

  return (
    <div className="min-h-screen">
      <TopBar title={t('wallet')} />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <button onClick={onBack} className="text-cyan-400 text-sm font-semibold hover:underline">&larr; {t('backToDashboard')}</button>

        <div className="card p-6">
          <h2 className="font-[Orbitron] text-xl font-black text-white mb-1">{t('depositTitle')}</h2>
          <p className="text-slate-500 text-sm mb-6">{t('tagline')}</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">{t('channel')}</span>
              <div className="flex flex-wrap gap-2">
                {state.channels.map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => setChannelId(c.id)}
                    className={`px-4 py-2 rounded-lg text-sm font-bold border transition ${
                      channelId === c.id ? 'bg-cyan-400 text-black border-cyan-400' : 'border-white/10 text-slate-300 hover:border-cyan-400/50'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {channel && (
              <div className="flex items-center justify-between bg-black/40 border border-white/10 rounded-xl px-4 py-3.5">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-500">{t('sendTo')} ({channel.name})</p>
                  <p className="font-[Orbitron] text-lg font-bold text-white tracking-wide">{channel.number}</p>
                </div>
                <button type="button" onClick={copyNumber} className="btn-secondary !py-2 text-xs">
                  {copied ? t('copied') : t('copy')}
                </button>
              </div>
            )}

            <label className="block">
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">{t('amountHtg')}</span>
              <input
                type="number"
                min="1"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="input"
                placeholder="0.00"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">{t('paymentProof')}</span>
              <input
                id="proof-input"
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setProofFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-cyan-400 file:text-black file:font-bold file:text-xs hover:file:bg-cyan-300"
              />
            </label>

            {error && <p className="text-rose-400 text-sm font-medium bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">{error}</p>}
            {notice && <p className="text-emerald-400 text-sm font-medium bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-2">{notice}</p>}

            <button type="submit" className="btn-primary w-full">{t('submitRequest')}</button>
          </form>
        </div>

        <div>
          <h3 className="font-[Orbitron] text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">{t('myRequests')}</h3>
          {myRequests.length === 0 ? (
            <div className="card p-6 text-center text-slate-500 text-sm">{t('noRequests')}</div>
          ) : (
            <div className="space-y-2">
              {myRequests.map((r) => (
                <div key={r.id} className="card px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-white text-sm">{r.channelName} &middot; {formatHTG(r.amount)}</p>
                    <p className="text-xs text-slate-500">{new Date(r.createdAt).toLocaleString()}</p>
                  </div>
                  <ReqStatusBadge status={r.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ReqStatusBadge({ status }: { status: 'pending' | 'approved' | 'rejected' }) {
  const t = useT()
  const map = {
    pending: 'bg-amber-400/10 text-amber-300 border-amber-400/30',
    approved: 'bg-emerald-400/10 text-emerald-300 border-emerald-400/30',
    rejected: 'bg-rose-400/10 text-rose-300 border-rose-400/30',
  }
  const label = { pending: t('pending'), approved: t('approved'), rejected: t('rejected') }
  return <span className={`text-[10px] font-bold uppercase tracking-wider border rounded-full px-2.5 py-1 ${map[status]}`}>{label[status]}</span>
}
