import { useEffect, useState, useCallback } from 'react'
import WalletPanel from './components/WalletPanel'
import CommitmentForm from './components/CommitmentForm'
import CommitmentList from './components/CommitmentList'
import TxResult from './components/TxResult'
import {
  connectWallet, disconnectWallet, fetchXlmBalance,
  fundWithFriendbot, sendStake,
} from './lib/stellar'

let commitmentId = 0

export default function App() {
  // --- STATE ---
  const [publicKey, setPublicKey] = useState(null)
  const [connecting, setConnecting] = useState(false)
  const [connectError, setConnectError] = useState('')
  const [balance, setBalance] = useState('0')
  const [balanceLoading, setBalanceLoading] = useState(false)
  const [funding, setFunding] = useState(false)
  const [commitment, setCommitment] = useState('')
  const [stakeAmount, setStakeAmount] = useState('')
  const [sending, setSending] = useState(false)
  const [txResult, setTxResult] = useState(null)
  const [commitments, setCommitments] = useState([])

  // --- BALANCE REFRESH ---
  const refreshBalance = useCallback(async (key) => {
    if (!key) return
    setBalanceLoading(true)
    try {
      const bal = await fetchXlmBalance(key)
      setBalance(bal)
    } catch (err) {
      console.error('Balance fetch failed:', err)
    } finally {
      setBalanceLoading(false)
    }
  }, [])

  useEffect(() => {
    if (publicKey) refreshBalance(publicKey)
  }, [publicKey, refreshBalance])

  // --- WALLET HANDLERS ---
  const handleConnect = async () => {
    setConnecting(true); setConnectError('')
    try {
      const address = await connectWallet()
      setPublicKey(address)
    } catch (err) {
      setConnectError(err.message || 'Failed to connect wallet.')
    } finally { setConnecting(false) }
  }

  const handleDisconnect = () => {
    disconnectWallet()
    setPublicKey(null); setBalance('0'); setTxResult(null)
    setCommitment(''); setStakeAmount(''); setCommitments([])
  }

  const handleFund = async () => {
    setFunding(true); setConnectError('')
    try {
      await fundWithFriendbot(publicKey)
      await refreshBalance(publicKey)
    } catch (err) {
      setConnectError(err.message || 'Friendbot funding failed.')
    } finally { setFunding(false) }
  }

  // --- STAKE HANDLER ---
  const handleStake = async () => {
    const parsedAmount = parseFloat(stakeAmount)
    if (!commitment.trim() || !parsedAmount || parsedAmount <= 0) return
    if (parsedAmount > Number(balance)) return

    setTxResult({ status: 'pending' }); setSending(true)
    try {
      const { hash } = await sendStake(publicKey, parsedAmount)
      setTxResult({ status: 'success', hash })

      setCommitments((prev) => [
        ...prev,
        { id: ++commitmentId, commitment: commitment.trim(), amount: parsedAmount, done: false },
      ])
      setCommitment(''); setStakeAmount('')
      await refreshBalance(publicKey)
    } catch (err) {
      const message =
        err?.response?.data?.extras?.result_codes?.operations?.join(', ') ||
        err.message || 'Unknown error while sending transaction.'
      setTxResult({ status: 'error', message })
    } finally { setSending(false) }
  }

  // --- MARK DONE ---
  const handleMarkDone = (id) => {
    setCommitments((prev) => prev.map((c) => c.id === id ? { ...c, done: true } : c))
  }

  // --- RENDER ---
  return (
    <div className="mx-auto min-h-screen max-w-2xl px-4 py-10">
      {/* Header */}
      <header className="mb-8 text-center">
        <h1 className="font-mono text-3xl font-bold tracking-tight text-white">
          Ship<span className="text-flare-400">Or</span>Slip
        </h1>
        <p className="mt-2 text-sm text-mist">
          Stake XLM against your dev commitments. Ship it or slip it.
        </p>
      </header>

      {/* Wallet Panel */}
      <WalletPanel
        publicKey={publicKey}
        balance={balance}
        balanceLoading={balanceLoading}
        onConnect={handleConnect}
        onDisconnect={handleDisconnect}
        onFund={handleFund}
        funding={funding}
        connecting={connecting}
      />

      {/* Connection error */}
      {connectError && (
        <div className="mt-3 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3">
          <p className="break-words text-sm text-red-400">{connectError}</p>
        </div>
      )}

      {/* Main content — only when connected */}
      {publicKey && (
        <div className="mt-6 space-y-4">
          <CommitmentForm
            commitment={commitment}
            setCommitment={setCommitment}
            stakeAmount={stakeAmount}
            setStakeAmount={setStakeAmount}
            balance={balance}
            sending={sending}
            onSubmit={handleStake}
          />

          <TxResult result={txResult} />

          <CommitmentList
            commitments={commitments}
            onMarkDone={handleMarkDone}
          />
        </div>
      )}

      {/* Footer */}
      <footer className="mt-12 text-center text-xs text-mist/40">
        ShipOrSlip — Stellar Journey to Mastery (Level 1 / White Belt)
      </footer>
    </div>
  )
}
