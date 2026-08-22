import { useStore, formatHTG } from '../lib/store'
import { useT } from '../lib/useT'

export default function TopBar({ title, subtitle }: { title: string; subtitle?: string }) {
  const t = useT()
  const { lang, setLang, logout, currentPlayer, session } = useStore()

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#07070c]/85 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-2.5 h-2.5 rotate-45 bg-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.9)]" />
          <div>
            <h1 className="font-[Orbitron] text-lg font-black tracking-tight text-white leading-none">
              GOURDE<span className="text-cyan-400">ARENA</span>
            </h1>
            {(title || subtitle) && (
              <p className="text-[11px] text-slate-500 uppercase tracking-wider mt-0.5">{subtitle ?? title}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {currentPlayer && (
            <div className="hidden sm:flex flex-col items-end leading-tight">
              <span className="text-[10px] uppercase tracking-wider text-slate-500">{t('balance')}</span>
              <span className="font-[Orbitron] text-sm font-bold text-amber-300">{formatHTG(currentPlayer.balance)}</span>
            </div>
          )}
          {session.role === 'admin' && (
            <span className="hidden sm:inline-block text-[11px] font-bold uppercase tracking-wider text-fuchsia-400 border border-fuchsia-400/40 rounded-full px-3 py-1 bg-fuchsia-400/5">
              {t('adminCenter')}
            </span>
          )}
          <div className="flex items-center rounded-full border border-slate-700 overflow-hidden text-xs font-semibold">
            <button onClick={() => setLang('fr')} className={`px-2.5 py-1 transition ${lang === 'fr' ? 'bg-cyan-400 text-black' : 'text-slate-400 hover:text-white'}`}>FR</button>
            <button onClick={() => setLang('ht')} className={`px-2.5 py-1 transition ${lang === 'ht' ? 'bg-cyan-400 text-black' : 'text-slate-400 hover:text-white'}`}>HT</button>
          </div>
          <button onClick={logout} className="btn-secondary !px-3 !py-1.5 text-xs">{t('logout')}</button>
        </div>
      </div>
    </header>
  )
}
