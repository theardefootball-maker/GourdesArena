import { useStore, formatHTG } from '../lib/store'
import { useT } from '../lib/useT'

export default function TopBar({title}:{title:string}) {
  const t=useT(); const {lang,setLang,logout,currentPlayer,session}=useStore()
  return <header className="topbar"><div className="topbar-inner">
    <div className="brand"><span className="brand-mark"/><div><div className="brand-name">GOURDE<em>ARENA</em></div><div className="brand-sub">{title}</div></div></div>
    <div className="topbar-actions">
      {currentPlayer&&<div className="balance-mini"><span className="eyebrow">{t('balance')}</span><span className="money">{formatHTG(currentPlayer.balance)}</span></div>}
      {session.role==='admin'&&<span className="pill pill-result_pending">{t('admin')}</span>}
      <div className="lang-toggle"><button data-testid="button-language-fr" className={lang==='fr'?'active':''} onClick={()=>setLang('fr')}>FR</button><button data-testid="button-language-ht" className={lang==='ht'?'active':''} onClick={()=>setLang('ht')}>HT</button></div>
      <button data-testid="button-logout" className="btn btn-secondary" onClick={logout}>{t('logout')}</button>
    </div>
  </div></header>
}