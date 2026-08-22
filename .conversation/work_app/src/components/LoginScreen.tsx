import { useState } from 'react'
import { useStore, ADMIN_ID } from '../lib/store'
import { useT } from '../lib/useT'

export default function LoginScreen() {
  const t = useT()
  const { login, signup, adminLogin, lang, setLang } = useStore()
  const [mode, setMode] = useState<'login' | 'signup' | 'admin'>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [adminIdInput, setAdminIdInput] = useState('')
  const [adminPass, setAdminPass] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (mode === 'admin') {
      const res = adminLogin(adminIdInput, adminPass)
      if (!res.ok) setError(res.error ?? 'invalidCreds')
      return
    }
    const fn = mode === 'login' ? login : signup
    const res = fn(username, password)
    if (!res.ok) setError(res.error ?? 'invalidCreds')
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-[#07070c]">
      <div className="pointer-events-none absolute inset-0 opacity-40" style={{
        backgroundImage:
          'radial-gradient(circle at 15% 20%, rgba(0,240,255,0.15), transparent 40%), radial-gradient(circle at 85% 75%, rgba(168,85,247,0.18), transparent 45%)',
      }} />
      <div className="pointer-events-none absolute inset-0 opacity-[0.05]" style={{
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }} />

      <div className="absolute top-5 right-5 z-10 flex items-center gap-2 text-xs font-semibold tracking-wide">
        <span className="text-slate-500 uppercase">{t('langLabel')}</span>
        <button
          onClick={() => setLang('fr')}
          className={`px-3 py-1 rounded-full border transition ${lang === 'fr' ? 'bg-cyan-400 text-black border-cyan-400' : 'border-slate-700 text-slate-400 hover:border-cyan-400/60'}`}
        >FR</button>
        <button
          onClick={() => setLang('ht')}
          className={`px-3 py-1 rounded-full border transition ${lang === 'ht' ? 'bg-cyan-400 text-black border-cyan-400' : 'border-slate-700 text-slate-400 hover:border-cyan-400/60'}`}
        >HT</button>
      </div>

      <div className="relative z-10 w-full max-w-md mx-4">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="w-3 h-3 rotate-45 bg-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.9)]" />
            <h1 className="font-[Orbitron] text-4xl font-black tracking-tight text-white">
              GOURDE<span className="text-cyan-400">ARENA</span>
            </h1>
          </div>
          <p className="text-slate-400 text-sm tracking-widest uppercase">{t('tagline')}</p>
          <p className="mt-2 inline-block text-[11px] font-bold tracking-wider uppercase text-fuchsia-400 border border-fuchsia-400/40 rounded-full px-3 py-1 bg-fuchsia-400/5">
            {t('eFootballMobileOnly')}
          </p>
        </div>

        <div className="bg-[#0d0d16]/90 backdrop-blur border border-white/10 rounded-2xl p-7 shadow-[0_0_60px_rgba(0,0,0,0.6)]">
          <div className="flex mb-6 rounded-xl bg-black/40 p-1 border border-white/5">
            <button
              onClick={() => { setMode('login'); setError(null) }}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition ${mode === 'login' ? 'bg-cyan-400 text-black' : 'text-slate-400 hover:text-white'}`}
            >{t('login')}</button>
            <button
              onClick={() => { setMode('signup'); setError(null) }}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition ${mode === 'signup' ? 'bg-cyan-400 text-black' : 'text-slate-400 hover:text-white'}`}
            >{t('signup')}</button>
            <button
              onClick={() => { setMode('admin'); setError(null) }}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition ${mode === 'admin' ? 'bg-fuchsia-500 text-black' : 'text-slate-400 hover:text-white'}`}
            >{t('admin')}</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'admin' ? (
              <>
                <Field label={t('adminId')}>
                  <input
                    value={adminIdInput}
                    onChange={(e) => setAdminIdInput(e.target.value)}
                    placeholder={ADMIN_ID}
                    className="input"
                    autoComplete="off"
                  />
                </Field>
                <Field label={t('adminPasscode')}>
                  <input
                    type="password"
                    value={adminPass}
                    onChange={(e) => setAdminPass(e.target.value)}
                    className="input"
                    autoComplete="off"
                  />
                </Field>
              </>
            ) : (
              <>
                <Field label={t('username')}>
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={t('usernamePlaceholder')}
                    className="input"
                  />
                </Field>
                <Field label={t('password')}>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('passwordPlaceholder')}
                    className="input"
                  />
                </Field>
              </>
            )}

            {error && (
              <p className="text-rose-400 text-sm font-medium bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
                {t(error as any)}
              </p>
            )}

            <button
              type="submit"
              className={`w-full py-3 rounded-xl font-black tracking-wide uppercase transition shadow-lg ${
                mode === 'admin'
                  ? 'bg-fuchsia-500 hover:bg-fuchsia-400 text-black shadow-fuchsia-500/30'
                  : 'bg-cyan-400 hover:bg-cyan-300 text-black shadow-cyan-400/30'
              }`}
            >
              {mode === 'login' ? t('loginBtn') : mode === 'signup' ? t('signupBtn') : t('loginAsAdmin')}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">{label}</span>
      {children}
    </label>
  )
}
