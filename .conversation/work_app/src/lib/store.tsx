import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Lang } from './i18n'

export const ADMIN_ID = 'Theard'
export const ADMIN_PASSCODE = 'Theard509'

export interface PlayerAccount {
  id: string
  username: string
  password: string
  balance: number
  wins: number
  losses: number
  matchesPlayed: number
  createdAt: number
}

export interface PaymentChannel {
  id: string
  name: string
  number: string
}

export interface FundingRequest {
  id: string
  userId: string
  username: string
  channelName: string
  amount: number
  proofName: string
  proofDataUrl: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: number
}

export interface ChatMessage {
  id: string
  senderId: string
  senderUsername: string
  text: string
  ts: number
}

export interface ResultProof {
  userId: string
  username: string
  proofName: string
  proofDataUrl: string
  claimedWinnerId: string
  submittedAt: number
}

export type MatchStatus = 'open' | 'locked' | 'result_pending' | 'completed'

export interface Match {
  id: string
  roomId: string
  creatorId: string
  creatorUsername: string
  opponentId: string | null
  opponentUsername: string | null
  stake: number
  status: MatchStatus
  messages: ChatMessage[]
  proofs: ResultProof[]
  winnerId: string | null
  createdAt: number
}

interface PersistedState {
  players: PlayerAccount[]
  channels: PaymentChannel[]
  fundingRequests: FundingRequest[]
  matches: Match[]
  houseBalance: number
  lang: Lang
}

const STORAGE_KEY = 'gourdearena_state_v1'

function defaultState(): PersistedState {
  return {
    players: [],
    channels: [
      { id: 'ch_moncash', name: 'MonCash', number: '509 55276094' },
      { id: 'ch_natcash', name: 'Natcash', number: '509 55276094' },
    ],
    fundingRequests: [],
    matches: [],
    houseBalance: 0,
    lang: 'fr',
  }
}

function loadState(): PersistedState {
  if (typeof window === 'undefined') return defaultState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw)
    return { ...defaultState(), ...parsed }
  } catch {
    return defaultState()
  }
}

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 6)}`
}

export type Session =
  | { role: 'guest' }
  | { role: 'admin' }
  | { role: 'player'; userId: string }

interface StoreValue {
  state: PersistedState
  session: Session
  setSession: (s: Session) => void
  lang: Lang
  setLang: (l: Lang) => void
  signup: (username: string, password: string) => { ok: boolean; error?: string }
  login: (username: string, password: string) => { ok: boolean; error?: string }
  adminLogin: (id: string, passcode: string) => { ok: boolean; error?: string }
  logout: () => void
  currentPlayer: PlayerAccount | null
  submitFundingRequest: (channelName: string, amount: number, proofName: string, proofDataUrl: string) => void
  approveFundingRequest: (id: string) => void
  rejectFundingRequest: (id: string) => void
  addChannel: (name: string, number: string) => void
  updateChannel: (id: string, number: string) => void
  createMatch: (roomId: string, stake: number) => { ok: boolean; error?: string }
  acceptMatch: (matchId: string) => { ok: boolean; error?: string }
  sendMessage: (matchId: string, text: string) => void
  submitResultProof: (matchId: string, proofName: string, proofDataUrl: string, claimedWinnerId: string) => void
  confirmWinner: (matchId: string, winnerId: string) => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadState)
  const [session, setSession] = useState<Session>({ role: 'guest' })

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const setLang = (l: Lang) => setState((s) => ({ ...s, lang: l }))

  const currentPlayer = useMemo(() => {
    if (session.role !== 'player') return null
    return state.players.find((p) => p.id === session.userId) ?? null
  }, [session, state.players])

  const signup: StoreValue['signup'] = (username, password) => {
    const uname = username.trim()
    if (!uname || !password) return { ok: false, error: 'fillFields' }
    if (uname.toLowerCase() === ADMIN_ID.toLowerCase()) {
      return { ok: false, error: 'userExists' }
    }
    if (state.players.some((p) => p.username.toLowerCase() === uname.toLowerCase())) {
      return { ok: false, error: 'userExists' }
    }
    const player: PlayerAccount = {
      id: uid('u'),
      username: uname,
      password,
      balance: 0,
      wins: 0,
      losses: 0,
      matchesPlayed: 0,
      createdAt: Date.now(),
    }
    setState((s) => ({ ...s, players: [...s.players, player] }))
    setSession({ role: 'player', userId: player.id })
    return { ok: true }
  }

  const login: StoreValue['login'] = (username, password) => {
    const uname = username.trim()
    if (!uname || !password) return { ok: false, error: 'fillFields' }
    const found = state.players.find(
      (p) => p.username.toLowerCase() === uname.toLowerCase() && p.password === password,
    )
    if (!found) return { ok: false, error: 'invalidCreds' }
    setSession({ role: 'player', userId: found.id })
    return { ok: true }
  }

  const adminLogin: StoreValue['adminLogin'] = (id, passcode) => {
    if (id.trim() === ADMIN_ID && passcode === ADMIN_PASSCODE) {
      setSession({ role: 'admin' })
      return { ok: true }
    }
    return { ok: false, error: 'invalidCreds' }
  }

  const logout = () => setSession({ role: 'guest' })

  const submitFundingRequest: StoreValue['submitFundingRequest'] = (channelName, amount, proofName, proofDataUrl) => {
    if (!currentPlayer) return
    const req: FundingRequest = {
      id: uid('fr'),
      userId: currentPlayer.id,
      username: currentPlayer.username,
      channelName,
      amount,
      proofName,
      proofDataUrl,
      status: 'pending',
      createdAt: Date.now(),
    }
    setState((s) => ({ ...s, fundingRequests: [req, ...s.fundingRequests] }))
  }

  const approveFundingRequest: StoreValue['approveFundingRequest'] = (id) => {
    setState((s) => {
      const req = s.fundingRequests.find((r) => r.id === id)
      if (!req || req.status !== 'pending') return s
      const players = s.players.map((p) =>
        p.id === req.userId ? { ...p, balance: p.balance + req.amount } : p,
      )
      const fundingRequests = s.fundingRequests.map((r) =>
        r.id === id ? { ...r, status: 'approved' as const } : r,
      )
      return { ...s, players, fundingRequests }
    })
  }

  const rejectFundingRequest: StoreValue['rejectFundingRequest'] = (id) => {
    setState((s) => ({
      ...s,
      fundingRequests: s.fundingRequests.map((r) => (r.id === id ? { ...r, status: 'rejected' as const } : r)),
    }))
  }

  const addChannel: StoreValue['addChannel'] = (name, number) => {
    setState((s) => ({ ...s, channels: [...s.channels, { id: uid('ch'), name, number }] }))
  }

  const updateChannel: StoreValue['updateChannel'] = (id, number) => {
    const normalizedNumber = number.trim()
    if (!normalizedNumber) return
    setState((s) => ({
      ...s,
      channels: s.channels.map((channel) =>
        channel.id === id ? { ...channel, number: normalizedNumber } : channel,
      ),
    }))
  }

  const createMatch: StoreValue['createMatch'] = (roomId, stake) => {
    if (!currentPlayer) return { ok: false, error: 'invalidCreds' }
    const room = roomId.trim()
    if (!room) return { ok: false, error: 'roomIdRequired' }
    if (!stake || stake <= 0) return { ok: false, error: 'stakeRequired' }
    if (currentPlayer.balance < stake) return { ok: false, error: 'insufficientFunds' }
    const match: Match = {
      id: uid('m'),
      roomId: room,
      creatorId: currentPlayer.id,
      creatorUsername: currentPlayer.username,
      opponentId: null,
      opponentUsername: null,
      stake,
      status: 'open',
      messages: [],
      proofs: [],
      winnerId: null,
      createdAt: Date.now(),
    }
    setState((s) => ({
      ...s,
      players: s.players.map((p) => (p.id === currentPlayer.id ? { ...p, balance: p.balance - stake } : p)),
      matches: [match, ...s.matches],
    }))
    return { ok: true }
  }

  const acceptMatch: StoreValue['acceptMatch'] = (matchId) => {
    if (!currentPlayer) return { ok: false, error: 'invalidCreds' }
    const match = state.matches.find((m) => m.id === matchId)
    if (!match || match.status !== 'open') return { ok: false, error: 'invalidCreds' }
    if (match.creatorId === currentPlayer.id) return { ok: false, error: 'cannotAcceptOwn' }
    if (currentPlayer.balance < match.stake) return { ok: false, error: 'insufficientFunds' }
    setState((s) => ({
      ...s,
      players: s.players.map((p) => (p.id === currentPlayer.id ? { ...p, balance: p.balance - match.stake } : p)),
      matches: s.matches.map((m) =>
        m.id === matchId
          ? { ...m, status: 'locked' as const, opponentId: currentPlayer.id, opponentUsername: currentPlayer.username }
          : m,
      ),
    }))
    return { ok: true }
  }

  const sendMessage: StoreValue['sendMessage'] = (matchId, text) => {
    if (!currentPlayer || !text.trim()) return
    const msg: ChatMessage = {
      id: uid('msg'),
      senderId: currentPlayer.id,
      senderUsername: currentPlayer.username,
      text: text.trim(),
      ts: Date.now(),
    }
    setState((s) => ({
      ...s,
      matches: s.matches.map((m) => (m.id === matchId ? { ...m, messages: [...m.messages, msg] } : m)),
    }))
  }

  const submitResultProof: StoreValue['submitResultProof'] = (matchId, proofName, proofDataUrl, claimedWinnerId) => {
    if (!currentPlayer) return
    const proof: ResultProof = {
      userId: currentPlayer.id,
      username: currentPlayer.username,
      proofName,
      proofDataUrl,
      claimedWinnerId,
      submittedAt: Date.now(),
    }
    setState((s) => ({
      ...s,
      matches: s.matches.map((m) => {
        if (m.id !== matchId) return m
        const proofs = [...m.proofs.filter((p) => p.userId !== currentPlayer.id), proof]
        return { ...m, proofs, status: 'result_pending' as const }
      }),
    }))
  }

  const confirmWinner: StoreValue['confirmWinner'] = (matchId, winnerId) => {
    setState((s) => {
      const match = s.matches.find((m) => m.id === matchId)
      if (!match || match.status === 'completed') return s
      const totalPool = match.stake * 2
      const fee = Math.round(totalPool * 0.05 * 100) / 100
      const payout = Math.round((totalPool - fee) * 100) / 100
      const loserId = winnerId === match.creatorId ? match.opponentId : match.creatorId
      const players = s.players.map((p) => {
        if (p.id === winnerId) return { ...p, balance: p.balance + payout, wins: p.wins + 1, matchesPlayed: p.matchesPlayed + 1 }
        if (p.id === loserId) return { ...p, losses: p.losses + 1, matchesPlayed: p.matchesPlayed + 1 }
        return p
      })
      const matches = s.matches.map((m) =>
        m.id === matchId ? { ...m, status: 'completed' as const, winnerId } : m,
      )
      return { ...s, players, matches, houseBalance: s.houseBalance + fee }
    })
  }

  const value: StoreValue = {
    state,
    session,
    setSession,
    lang: state.lang,
    setLang,
    signup,
    login,
    adminLogin,
    logout,
    currentPlayer,
    submitFundingRequest,
    approveFundingRequest,
    rejectFundingRequest,
    addChannel,
    updateChannel,
    createMatch,
    acceptMatch,
    sendMessage,
    submitResultProof,
    confirmWinner,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}

export function formatHTG(amount: number) {
  return `${amount.toLocaleString('fr-HT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} HTG`
}
