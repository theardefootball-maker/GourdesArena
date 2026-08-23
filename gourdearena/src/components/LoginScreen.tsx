import { useState } from 'react'
import { ADMIN_ID, useStore } from '../lib/store'
import { useT } from '../lib/useT'

export default function LoginScreen(){
  const t=useT(); const {login,signup,adminLogin,lang,setLang}=useStore(); const [mode,setMode]=useState<'login'|'signup'|'admin'>('login'); const [username,setUsername]=useState(''); const [password,setPassword]=useState(''); const [adminId,setAdminId]=useState(''); const [adminPass,setAdminPass]=useState(''); const [error,setError]=useState<string|null>(null)
  function submit(e:React.FormEvent){e.preventDefault();setError(null);const result=mode==='admin'?adminLogin(adminId,adminPass):(mode==='login'?login(username,password):signup(username,password));if(!result.ok)setError(result.error??'invalidCreds')}
  return <main className="login-shell">
    <section className="login-art"><div><div className="art-kicker">Port-au-Prince / 01</div><div className="art-copy"><h1>JOUER.<br/><span>GAGNER.</span><br/>RECOMMENCER.</h1><p>{t('tagline')}. Des duels 1v1, un portefeuille local et une décision claire après chaque match.</p></div></div><div className="art-rule">{t('eFootballMobileOnly')}</div></section>
    <section className="login-panel"><div className="card login-card">
      <div className="login-top"><div className="eyebrow">{t('welcomeBack')}</div><h2 className="heading" style={{fontSize:'2.35rem',marginTop:'.35rem'}}>Gourde<span>Arena</span></h2><p className="subheading">{t('tagline')}</p></div>
      <div className="lang-toggle" style={{width:'fit-content',marginBottom:'1rem'}}><button data-testid="button-login-fr" className={lang==='fr'?'active':''} onClick={()=>setLang('fr')}>FR</button><button data-testid="button-login-ht" className={lang==='ht'?'active':''} onClick={()=>setLang('ht')}>HT</button></div>
      <div className="mode-tabs"><button data-testid="button-mode-login" className={mode==='login'?'active':''} onClick={()=>{setMode('login');setError(null)}}>{t('login')}</button><button data-testid="button-mode-signup" className={mode==='signup'?'active':''} onClick={()=>{setMode('signup');setError(null)}}>{t('signup')}</button><button data-testid="button-mode-admin" className={mode==='admin'?'admin-active':''} onClick={()=>{setMode('admin');setError(null)}}>{t('admin')}</button></div>
      <form onSubmit={submit} className="stack">
        {mode==='admin'?<><Field label={t('adminId')}><input data-testid="input-admin-id" className="input" value={adminId} onChange={e=>setAdminId(e.target.value)} placeholder={ADMIN_ID} autoComplete="off"/></Field><Field label={t('adminPasscode')}><input data-testid="input-admin-passcode" type="password" className="input" value={adminPass} onChange={e=>setAdminPass(e.target.value)} autoComplete="off"/></Field></>:<><Field label={t('username')}><input data-testid="input-username" className="input" value={username} onChange={e=>setUsername(e.target.value)} placeholder={t('usernamePlaceholder')}/></Field><Field label={t('password')}><input data-testid="input-password" type="password" className="input" value={password} onChange={e=>setPassword(e.target.value)} placeholder={t('passwordPlaceholder')}/></Field></>}
        {error&&<div data-testid="status-auth-error" className="notice notice-error">{t(error as never)}</div>}
        <button data-testid="button-submit-auth" type="submit" className={`btn ${mode==='admin'?'btn-danger':'btn-primary'}`} style={{width:'100%',padding:'.85rem'}}>{mode==='login'?t('loginBtn'):mode==='signup'?t('signupBtn'):t('loginAsAdmin')}</button>
      </form>
      <p className="eyebrow" style={{marginTop:'1.2rem',textAlign:'center'}}>Local session · {lang.toUpperCase()}</p>
    </div></section>
  </main>
}
function Field({label,children}:{label:string;children:React.ReactNode}){return <label><span className="label">{label}</span>{children}</label>}