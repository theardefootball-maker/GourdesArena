import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Lang } from './i18n'

export const ADMIN_ID = 'Theard'
export const ADMIN_PASSCODE = 'Theard509'
export interface PlayerAccount { id:string; username:string; password:string; balance:number; wins:number; losses:number; matchesPlayed:number; createdAt:number }
export interface PaymentChannel { id:string; name:string; number:string }
export interface FundingRequest { id:string; userId:string; username:string; channelName:string; amount:number; proofName:string; proofDataUrl:string; status:'pending'|'approved'|'rejected'; createdAt:number }
export interface WithdrawalRequest { id:string; userId:string; username:string; methodName:string; receivingNumber:string; amount:number; status:'pending'|'approved'|'rejected'; createdAt:number }
export interface ChatMessage { id:string; senderId:string; senderUsername:string; text:string; ts:number }
export interface ResultProof { userId:string; username:string; proofName:string; proofDataUrl:string; claimedWinnerId:string; submittedAt:number }
export type MatchStatus = 'open'|'locked'|'result_pending'|'completed'
export interface Match { id:string; roomId:string; creatorId:string; creatorUsername:string; opponentId:string|null; opponentUsername:string|null; stake:number; status:MatchStatus; messages:ChatMessage[]; proofs:ResultProof[]; winnerId:string|null; createdAt:number }
interface PersistedState { players:PlayerAccount[]; channels:PaymentChannel[]; fundingRequests:FundingRequest[]; withdrawalRequests:WithdrawalRequest[]; matches:Match[]; houseBalance:number; lang:Lang }
const STORAGE_KEY = 'gourdearena_state_v1'
const defaultState = ():PersistedState => ({ players:[], channels:[{id:'ch_moncash',name:'MonCash',number:'509 55276094'},{id:'ch_natcash',name:'Natcash',number:'509 55276094'}], fundingRequests:[], withdrawalRequests:[], matches:[], houseBalance:0, lang:'fr' })
function loadState():PersistedState { if(typeof window==='undefined') return defaultState(); try { const raw=window.localStorage.getItem(STORAGE_KEY); return raw ? {...defaultState(),...JSON.parse(raw)} : defaultState() } catch { return defaultState() } }
const uid = (prefix:string) => `${prefix}_${Math.random().toString(36).slice(2,10)}${Math.random().toString(36).slice(2,6)}`
export type Session = { role:'guest' }|{ role:'admin' }|{ role:'player'; userId:string }
interface StoreValue {
  state:PersistedState; session:Session; setSession:(s:Session)=>void; lang:Lang; setLang:(l:Lang)=>void;
  signup:(u:string,p:string)=>{ok:boolean;error?:string}; login:(u:string,p:string)=>{ok:boolean;error?:string}; adminLogin:(u:string,p:string)=>{ok:boolean;error?:string}; logout:()=>void; currentPlayer:PlayerAccount|null;
  submitFundingRequest:(c:string,a:number,n:string,d:string)=>void; approveFundingRequest:(id:string)=>void; rejectFundingRequest:(id:string)=>void; submitWithdrawalRequest:(method:string,number:string,amount:number)=>{ok:boolean;error?:string}; approveWithdrawalRequest:(id:string)=>void; rejectWithdrawalRequest:(id:string)=>void; addChannel:(n:string,num:string)=>void; updateChannel:(id:string,num:string)=>void;
  createMatch:(room:string,stake:number)=>{ok:boolean;error?:string}; acceptMatch:(id:string)=>{ok:boolean;error?:string}; sendMessage:(id:string,text:string)=>void; submitResultProof:(id:string,n:string,d:string,w:string)=>void; confirmWinner:(id:string,w:string)=>void
}
const StoreContext = createContext<StoreValue|null>(null)
export function StoreProvider({children}:{children:ReactNode}) {
  const [state,setState] = useState<PersistedState>(loadState)
  const [session,setSession] = useState<Session>({role:'guest'})
  const [remoteReady,setRemoteReady] = useState(false)
  useEffect(() => {
    let active = true
    fetch('/api/gourdearena/state')
      .then(async (response) => response.ok ? response.json() : null)
      .then((remoteState) => {
        if (!active) return
        if (remoteState && typeof remoteState === 'object') {
          setState(s => ({ ...s, ...remoteState }))
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(remoteState))
        }
        setRemoteReady(true)
      })
      .catch(() => { if (active) setRemoteReady(true) })
    return () => { active = false }
  }, [])
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY,JSON.stringify(state))
    if (!remoteReady) return
    const timer = window.setTimeout(() => {
      fetch('/api/gourdearena/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state),
      }).catch(() => undefined)
    }, 250)
    return () => window.clearTimeout(timer)
  },[state, remoteReady])
  useEffect(() => {
    if (!remoteReady) return
    const timer = window.setInterval(() => {
      fetch('/api/gourdearena/state')
        .then(async (response) => response.ok ? response.json() : null)
        .then((remoteState) => {
          if (remoteState && typeof remoteState === 'object') {
            setState(current => JSON.stringify(current) === JSON.stringify(remoteState) ? current : { ...current, ...remoteState })
          }
        })
        .catch(() => undefined)
    }, 3000)
    return () => window.clearInterval(timer)
  }, [remoteReady])
  const setLang=(l:Lang)=>setState(s=>({...s,lang:l}))
  const currentPlayer=useMemo(()=>session.role==='player' ? state.players.find(p=>p.id===session.userId)??null : null,[session,state.players])
  const signup:StoreValue['signup']=(username,password)=>{ const u=username.trim(); if(!u||!password)return{ok:false,error:'fillFields'}; if(u.toLowerCase()===ADMIN_ID.toLowerCase()||state.players.some(p=>p.username.toLowerCase()===u.toLowerCase()))return{ok:false,error:'userExists'}; const player={id:uid('u'),username:u,password,balance:0,wins:0,losses:0,matchesPlayed:0,createdAt:Date.now()}; setState(s=>({...s,players:[...s.players,player]})); setSession({role:'player',userId:player.id}); return{ok:true} }
  const login:StoreValue['login']=(username,password)=>{ const u=username.trim(); if(!u||!password)return{ok:false,error:'fillFields'}; const p=state.players.find(x=>x.username.toLowerCase()===u.toLowerCase()&&x.password===password); if(!p)return{ok:false,error:'invalidCreds'}; setSession({role:'player',userId:p.id}); return{ok:true} }
  const adminLogin:StoreValue['adminLogin']=(id,pass)=>{ if(id.trim()===ADMIN_ID&&pass===ADMIN_PASSCODE){setSession({role:'admin'});return{ok:true}} return{ok:false,error:'invalidCreds'} }
  const logout=()=>setSession({role:'guest'})
  const submitFundingRequest:StoreValue['submitFundingRequest']=(channelName,amount,proofName,proofDataUrl)=>{if(!currentPlayer)return;const req={id:uid('fr'),userId:currentPlayer.id,username:currentPlayer.username,channelName,amount,proofName,proofDataUrl,status:'pending' as const,createdAt:Date.now()};setState(s=>({...s,fundingRequests:[req,...s.fundingRequests]}))}
  const approveFundingRequest:StoreValue['approveFundingRequest']=(id)=>setState(s=>{const req=s.fundingRequests.find(r=>r.id===id);if(!req||req.status!=='pending')return s;return {...s,players:s.players.map(p=>p.id===req.userId?{...p,balance:p.balance+req.amount}:p),fundingRequests:s.fundingRequests.map(r=>r.id===id?{...r,status:'approved' as const}:r)}})
  const rejectFundingRequest:StoreValue['rejectFundingRequest']=(id)=>setState(s=>({...s,fundingRequests:s.fundingRequests.map(r=>r.id===id?{...r,status:'rejected' as const}:r)}))
  const submitWithdrawalRequest:StoreValue['submitWithdrawalRequest']=(methodName,receivingNumber,amount)=>{
    if(!currentPlayer)return{ok:false,error:'invalidCreds'}
    const number=receivingNumber.trim()
    if(!methodName.trim()||!number||!amount||amount<=0)return{ok:false,error:'fillFields'}
    if(currentPlayer.balance<amount)return{ok:false,error:'insufficientFunds'}
    const request:WithdrawalRequest={id:uid('wr'),userId:currentPlayer.id,username:currentPlayer.username,methodName:methodName.trim(),receivingNumber:number,amount,status:'pending',createdAt:Date.now()}
    setState(s=>({...s,players:s.players.map(p=>p.id===currentPlayer.id?{...p,balance:Math.round((p.balance-amount)*100)/100}:p),withdrawalRequests:[request,...s.withdrawalRequests]}))
    return{ok:true}
  }
  const approveWithdrawalRequest:StoreValue['approveWithdrawalRequest']=(id)=>setState(s=>({...s,withdrawalRequests:s.withdrawalRequests.map(r=>r.id===id&&r.status==='pending'?{...r,status:'approved' as const}:r)}))
  const rejectWithdrawalRequest:StoreValue['rejectWithdrawalRequest']=(id)=>setState(s=>{
    const request=s.withdrawalRequests.find(r=>r.id===id)
    if(!request||request.status!=='pending')return s
    return {...s,players:s.players.map(p=>p.id===request.userId?{...p,balance:Math.round((p.balance+request.amount)*100)/100}:p),withdrawalRequests:s.withdrawalRequests.map(r=>r.id===id?{...r,status:'rejected' as const}:r)}
  })
  const addChannel:StoreValue['addChannel']=(name,number)=>setState(s=>({...s,channels:[...s.channels,{id:uid('ch'),name,number}]}))
  const updateChannel:StoreValue['updateChannel']=(id,number)=>{const n=number.trim();if(n)setState(s=>({...s,channels:s.channels.map(c=>c.id===id?{...c,number:n}:c)}))}
  const createMatch:StoreValue['createMatch']=(roomId,stake)=>{if(!currentPlayer)return{ok:false,error:'invalidCreds'};const room=roomId.trim();if(!room)return{ok:false,error:'roomIdRequired'};if(!stake||stake<=0)return{ok:false,error:'stakeRequired'};if(currentPlayer.balance<stake)return{ok:false,error:'insufficientFunds'};const match={id:uid('m'),roomId:room,creatorId:currentPlayer.id,creatorUsername:currentPlayer.username,opponentId:null,opponentUsername:null,stake,status:'open' as const,messages:[],proofs:[],winnerId:null,createdAt:Date.now()};setState(s=>({...s,players:s.players.map(p=>p.id===currentPlayer.id?{...p,balance:p.balance-stake}:p),matches:[match,...s.matches]}));return{ok:true}}
  const acceptMatch:StoreValue['acceptMatch']=(matchId)=>{if(!currentPlayer)return{ok:false,error:'invalidCreds'};const m=state.matches.find(x=>x.id===matchId);if(!m||m.status!=='open'||m.creatorId===currentPlayer.id)return{ok:false,error:m?.creatorId===currentPlayer.id?'cannotAcceptOwn':'invalidCreds'};if(currentPlayer.balance<m.stake)return{ok:false,error:'insufficientFunds'};setState(s=>({...s,players:s.players.map(p=>p.id===currentPlayer.id?{...p,balance:p.balance-m.stake}:p),matches:s.matches.map(x=>x.id===matchId?{...x,status:'locked' as const,opponentId:currentPlayer.id,opponentUsername:currentPlayer.username}:x)}));return{ok:true}}
  const sendMessage:StoreValue['sendMessage']=(matchId,text)=>{if(!currentPlayer||!text.trim())return;const msg={id:uid('msg'),senderId:currentPlayer.id,senderUsername:currentPlayer.username,text:text.trim(),ts:Date.now()};setState(s=>({...s,matches:s.matches.map(m=>m.id===matchId?{...m,messages:[...m.messages,msg]}:m)}))}
  const submitResultProof:StoreValue['submitResultProof']=(matchId,proofName,proofDataUrl,claimedWinnerId)=>{if(!currentPlayer)return;const proof={userId:currentPlayer.id,username:currentPlayer.username,proofName,proofDataUrl,claimedWinnerId,submittedAt:Date.now()};setState(s=>({...s,matches:s.matches.map(m=>m.id!==matchId?m:{...m,proofs:[...m.proofs.filter(p=>p.userId!==currentPlayer.id),proof],status:'result_pending' as const})}))}
  const confirmWinner:StoreValue['confirmWinner']=(matchId,winnerId)=>setState(s=>{const m=s.matches.find(x=>x.id===matchId);if(!m||m.status==='completed')return s;const pool=m.stake*2,fee=Math.round(pool*.05*100)/100,payout=Math.round((pool-fee)*100)/100,loserId=winnerId===m.creatorId?m.opponentId:m.creatorId;return {...s,players:s.players.map(p=>p.id===winnerId?{...p,balance:p.balance+payout,wins:p.wins+1,matchesPlayed:p.matchesPlayed+1}:p.id===loserId?{...p,losses:p.losses+1,matchesPlayed:p.matchesPlayed+1}:p),matches:s.matches.map(x=>x.id===matchId?{...x,status:'completed' as const,winnerId}:x),houseBalance:s.houseBalance+fee}})
  return <StoreContext.Provider value={{state,session,setSession,lang:state.lang,setLang,signup,login,adminLogin,logout,currentPlayer,submitFundingRequest,approveFundingRequest,rejectFundingRequest,submitWithdrawalRequest,approveWithdrawalRequest,rejectWithdrawalRequest,addChannel,updateChannel,createMatch,acceptMatch,sendMessage,submitResultProof,confirmWinner}}>{children}</StoreContext.Provider>
}
export function useStore(){const ctx=useContext(StoreContext);if(!ctx)throw new Error('useStore must be used within StoreProvider');return ctx}
export function formatHTG(amount:number){return `${amount.toLocaleString('fr-HT',{minimumFractionDigits:2,maximumFractionDigits:2})} HTG`}